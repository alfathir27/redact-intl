"""Poland — PESEL, 11 digits.

Weights 1,3,7,9,1,3,7,9,1,3 on the first ten digits, check = (10 - sum % 10) % 10.
Digits 3-4 carry a century offset: +0 1900s, +20 2000s, +40 2100s, +60 2200s, +80 1800s.
"""

from __future__ import annotations

import re

PATTERNS = [re.compile(r"(?<!\d)\d{11}(?!\d)")]
WEIGHTS = (1, 3, 7, 9, 1, 3, 7, 9, 1, 3)


def _century(raw_month):
    if 81 <= raw_month <= 92:
        return 1800, 80
    if 1 <= raw_month <= 12:
        return 1900, 0
    if 21 <= raw_month <= 32:
        return 2000, 20
    if 41 <= raw_month <= 52:
        return 2100, 40
    if 61 <= raw_month <= 72:
        return 2200, 60
    return None


def validate(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) != 11:
        return {"valid": False, "reason": "must be 11 digits"}
    digits = [int(char) for char in n]
    total = sum(weight * digit for weight, digit in zip(WEIGHTS, digits))
    if (10 - total % 10) % 10 != digits[10]:
        return {"valid": False, "reason": "checksum mismatch"}
    raw_month = digits[2] * 10 + digits[3]
    shift = _century(raw_month)
    if shift is None:
        return {"valid": False, "reason": "month offset not recognised"}
    base, offset = shift
    year = base + digits[0] * 10 + digits[1]
    month = raw_month - offset
    day = digits[4] * 10 + digits[5]
    if not 1 <= day <= 31:
        return {"valid": False, "reason": "day outside 01-31"}
    if not 1 <= month <= 12:
        return {"valid": False, "reason": "month outside 01-12"}
    return {
        "valid": True,
        "meta": {
            "sex": "F" if digits[9] % 2 == 0 else "M",
            "born": "%04d-%02d-%02d" % (year, month, day),
        },
    }


def mask(value):
    n = str(value)
    if len(n) < 11:
        return n
    return "%s%s%s" % (n[:2], "*" * 6, n[-3:])
