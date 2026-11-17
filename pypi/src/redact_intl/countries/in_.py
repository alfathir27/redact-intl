"""India — Aadhaar, 12 digits, Verhoeff check digit. Usually grouped 4-4-4."""

from __future__ import annotations

import re

PATTERNS = [re.compile(r"(?<!\d)\d{4}\s?\d{4}\s?\d{4}(?!\d)")]

_D = (
    (0, 1, 2, 3, 4, 5, 6, 7, 8, 9),
    (1, 2, 3, 4, 0, 6, 7, 8, 9, 5),
    (2, 3, 4, 0, 1, 7, 8, 9, 5, 6),
    (3, 4, 0, 1, 2, 8, 9, 5, 6, 7),
    (4, 0, 1, 2, 3, 9, 5, 6, 7, 8),
    (5, 9, 8, 7, 6, 0, 4, 3, 2, 1),
    (6, 5, 9, 8, 7, 1, 0, 4, 3, 2),
    (7, 6, 5, 9, 8, 2, 1, 0, 4, 3),
    (8, 7, 6, 5, 9, 3, 2, 1, 0, 4),
    (9, 8, 7, 6, 5, 4, 3, 2, 1, 0),
)
_P = (
    (0, 1, 2, 3, 4, 5, 6, 7, 8, 9),
    (1, 5, 7, 6, 2, 8, 3, 0, 9, 4),
    (5, 8, 0, 3, 7, 9, 6, 1, 4, 2),
    (8, 9, 1, 6, 0, 4, 3, 5, 2, 7),
    (9, 4, 5, 3, 1, 2, 6, 8, 7, 0),
    (4, 2, 8, 6, 5, 7, 3, 9, 0, 1),
    (2, 7, 9, 3, 8, 0, 6, 4, 1, 5),
    (7, 0, 4, 6, 9, 1, 3, 2, 5, 8),
)


def _verhoeff(number: str) -> bool:
    check = 0
    for position, char in enumerate(reversed(number)):
        check = _D[check][_P[position % 8][int(char)]]
    return check == 0


def validate(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) != 12:
        return {"valid": False, "reason": "must be 12 digits"}
    if n[0] in "01":
        return {"valid": False, "reason": "first digit must be 2-9"}
    if re.fullmatch(r"(\d)\1{11}", n):
        return {"valid": False, "reason": "all digits identical"}
    if not _verhoeff(n):
        return {"valid": False, "reason": "Verhoeff checksum mismatch"}
    return {"valid": True, "meta": {}}


def mask(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) < 12:
        return n
    return "XXXX XXXX %s" % n[-4:]
