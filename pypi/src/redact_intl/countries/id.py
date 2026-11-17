"""Indonesia — NIK (Nomor Induk Kependudukan), 16 digits.

Structure: 2 province + 2 regency + 2 district + 2 birth day (+40 for female) + 2 month
+ 2 year + 4 serial. There is no checksum; validity is structural.
"""

from __future__ import annotations

import re

PATTERNS = [re.compile(r"(?<![\d.])(\d{16})(?![\d.])")]

PROVINCES = frozenset(
    {
        "11", "12", "13", "14", "15", "16", "17", "18", "19", "21",
        "31", "32", "33", "34", "35", "36",
        "51", "52", "53",
        "61", "62", "63", "64", "65",
        "71", "72", "73", "74", "75", "76",
        "81", "82",
        "91", "92", "93", "94",
    }
)


def validate(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) != 16:
        return {"valid": False, "reason": "must be 16 digits"}
    province = n[:2]
    if province not in PROVINCES:
        return {"valid": False, "reason": "unknown province code %s" % province}
    day = int(n[6:8])
    female = day > 40
    if female:
        day -= 40
    if not 1 <= day <= 31:
        return {"valid": False, "reason": "birth day outside 01-31"}
    month = int(n[8:10])
    if not 1 <= month <= 12:
        return {"valid": False, "reason": "month outside 01-12"}
    if int(n[12:16]) == 0:
        return {"valid": False, "reason": "serial 0000"}
    return {"valid": True, "meta": {"sex": "F" if female else "M", "province": province}}


def mask(value):
    n = str(value)
    if len(n) < 16:
        return n
    return "%s%s%s" % (n[:4], "*" * 8, n[12:])
