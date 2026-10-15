#!/usr/bin/env python3
"""
Pulls real, currently-tracked botnet C2 infrastructure from abuse.ch's Feodo
Tracker and writes a small, sanitized JSON file that the site's homepage map
reads (data/threat-feed.json). This runs server-side on a schedule (see
.github/workflows/update-threat-feed.yml) — never in the visitor's browser —
so no secret ever reaches the client.

Why this exists: a genuinely real, global "attack map" needs a real data
source. Feodo Tracker is abuse.ch's free, public blocklist of active botnet
command-and-control servers (Dridex, Emotet, TrickBot, QakBot, etc.). As of
mid-2025, abuse.ch requires a free "Auth-Key" (sign up at https://auth.abuse.ch/
with an existing GitHub/Google/X/LinkedIn account, no cost) for all of its
feeds, so this script reads that key from an environment variable rather than
hardcoding it — set it as a GitHub Actions secret named ABUSECH_AUTH_KEY.

Attribution: data courtesy of abuse.ch (https://feodotracker.abuse.ch/),
used under their public/non-commercial terms of use.
"""

import json
import os
import sys
import urllib.request
import urllib.error
from datetime import datetime, timezone

FEED_URL = "https://feodotracker.abuse.ch/downloads/ipblocklist.json"
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "threat-feed.json")
MAX_RECORDS = 60

# Approximate capital-city coordinates per ISO 3166-1 alpha-2 country code.
# Precision here is "which part of the map to light up," not surveying —
# plenty for a decorative country-level marker.
COUNTRY_COORDS = {
    "US": (38.9, -77.0), "CA": (45.4, -75.7), "MX": (19.4, -99.1),
    "BR": (-15.8, -47.9), "AR": (-34.6, -58.4), "CL": (-33.4, -70.6),
    "CO": (4.7, -74.1), "PE": (-12.0, -77.0), "VE": (10.5, -66.9),
    "GB": (51.5, -0.1), "IE": (53.3, -6.3), "FR": (48.9, 2.3),
    "DE": (52.5, 13.4), "NL": (52.4, 4.9), "BE": (50.8, 4.4),
    "LU": (49.6, 6.1), "CH": (46.9, 7.4), "AT": (48.2, 16.4),
    "ES": (40.4, -3.7), "PT": (38.7, -9.1), "IT": (41.9, 12.5),
    "SE": (59.3, 18.1), "NO": (59.9, 10.8), "DK": (55.7, 12.6),
    "FI": (60.2, 24.9), "IS": (64.1, -21.9), "PL": (52.2, 21.0),
    "CZ": (50.1, 14.4), "SK": (48.1, 17.1), "HU": (47.5, 19.0),
    "RO": (44.4, 26.1), "BG": (42.7, 23.3), "GR": (37.98, 23.7),
    "UA": (50.4, 30.5), "RU": (55.8, 37.6), "BY": (53.9, 27.6),
    "LT": (54.7, 25.3), "LV": (56.9, 24.1), "EE": (59.4, 24.7),
    "MD": (47.0, 28.9), "TR": (39.9, 32.9), "IL": (31.8, 35.2),
    "SA": (24.7, 46.7), "AE": (24.5, 54.4), "QA": (25.3, 51.5),
    "EG": (30.0, 31.2), "MA": (34.0, -6.8), "NG": (9.1, 7.4),
    "KE": (-1.3, 36.8), "ZA": (-25.7, 28.2), "GH": (5.6, -0.2),
    "IN": (28.6, 77.2), "PK": (33.7, 73.1), "BD": (23.8, 90.4),
    "CN": (39.9, 116.4), "HK": (22.3, 114.2), "TW": (25.0, 121.6),
    "JP": (35.7, 139.7), "KR": (37.6, 127.0), "VN": (21.0, 105.8),
    "TH": (13.8, 100.5), "ID": (-6.2, 106.8), "MY": (3.1, 101.7),
    "SG": (1.35, 103.8), "PH": (14.6, 121.0), "AU": (-35.3, 149.1),
    "NZ": (-41.3, 174.8), "KZ": (51.2, 71.4), "UZ": (41.3, 69.2),
    "GE": (41.7, 44.8), "AM": (40.2, 44.5), "AZ": (40.4, 49.9),
    "IR": (35.7, 51.4), "IQ": (33.3, 44.4), "SY": (33.5, 36.3),
    "JO": (31.95, 35.9), "LB": (33.9, 35.5),
    "SC": (-4.6, 55.5), "MU": (-20.2, 57.5),
    "PA": (8.98, -79.5), "CR": (9.9, -84.1), "DO": (18.5, -69.9),
    "CU": (23.1, -82.4), "JM": (18.0, -76.8), "BS": (25.05, -77.35),
    "BZ": (17.25, -88.75), "GT": (14.6, -90.5), "HN": (14.1, -87.2),
    "SV": (13.7, -89.2), "NI": (12.1, -86.3), "UY": (-34.9, -56.2),
    "PY": (-25.3, -57.6), "BO": (-16.5, -68.1), "EC": (-0.2, -78.5),
    "HR": (45.8, 16.0), "SI": (46.1, 14.5), "RS": (44.8, 20.5),
    "BA": (43.9, 18.4), "MK": (42.0, 21.4), "AL": (41.3, 19.8),
    "ME": (42.4, 19.3), "XK": (42.7, 21.2),
    "CY": (35.2, 33.4), "MT": (35.9, 14.5),
}

# Prettify malware family codes into display names where useful.
MALWARE_LABELS = {
    "heodo": "Emotet",
    "dridex": "Dridex",
    "trickbot": "TrickBot",
    "qakbot": "QakBot",
    "bazarloader": "BazarLoader",
    "cobaltstrike": "Cobalt Strike",
}


def mask_ip(ip):
    """Zero out the last two octets so we show 'this is a real tracked host'
    without publishing a fully clickable/scannable address from our site."""
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.xx.xx"
    return "xx.xx.xx.xx"


def fetch_feed(auth_key):
    req = urllib.request.Request(FEED_URL, headers={"Auth-Key": auth_key, "User-Agent": "cybercrime-economy-village-fetch/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def normalize(records):
    seen_ips = set()
    out = []
    for r in records:
        ip = r.get("ip_address") or r.get("ip") or ""
        if not ip or ip in seen_ips:
            continue
        seen_ips.add(ip)

        country = (r.get("country") or r.get("country_code") or "").upper()
        coords = COUNTRY_COORDS.get(country)
        if not coords:
            continue  # skip anything we can't place on the map

        malware_raw = (r.get("malware") or "unknown").lower()
        malware = MALWARE_LABELS.get(malware_raw, r.get("malware") or "Unknown")

        out.append({
            "ip": mask_ip(ip),
            "country": country,
            "lat": coords[0],
            "lon": coords[1],
            "malware": malware,
            "first_seen": r.get("first_seen") or r.get("first_seen_utc") or "",
        })

    out.sort(key=lambda x: x["first_seen"], reverse=True)
    return out[:MAX_RECORDS]


def write_output(records, note=None):
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": "abuse.ch Feodo Tracker (https://feodotracker.abuse.ch/)",
        "note": note,
        "records": records,
    }
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    print(f"Wrote {len(records)} record(s) to {OUTPUT_PATH}")


def main():
    auth_key = os.environ.get("ABUSECH_AUTH_KEY", "").strip()
    if not auth_key:
        print("ABUSECH_AUTH_KEY is not set — writing an empty feed with an explanatory note.", file=sys.stderr)
        write_output([], note="No ABUSECH_AUTH_KEY secret configured yet. See README for setup steps.")
        return

    try:
        raw = fetch_feed(auth_key)
    except urllib.error.HTTPError as e:
        print(f"HTTP error fetching feed: {e.code} {e.reason}", file=sys.stderr)
        write_output([], note=f"Last fetch failed (HTTP {e.code}). Will retry on next scheduled run.")
        return
    except Exception as e:  # noqa: BLE001 - keep the pipeline resilient
        print(f"Error fetching feed: {e}", file=sys.stderr)
        write_output([], note="Last fetch failed. Will retry on next scheduled run.")
        return

    records = normalize(raw if isinstance(raw, list) else raw.get("data", []))
    write_output(records)


if __name__ == "__main__":
    main()
