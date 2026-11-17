"""Brazil — CPF, 11 digits, modulo-11 double check digit. Usually written 000.000.000-00."""

from __future__ import annotations

import re

PATTERNS = [re.compile(r"(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)")]


def _check_digit(head, weights):
    total = sum(int(char) * weights[i] for i, char in enumerate(head))
    rest = total % 11
    return 0 if rest < 2 else 11 - rest


def validate(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) != 11:
        return {"valid": False, "reason": "must be 11 digits"}
    if re.fullmatch(r"(\d)\1{10}", n):
        return {"valid": False, "reason": "all digits identical"}
    cpf = [int(char) for char in n]
    first = _check_digit(cpf[:9], [10, 9, 8, 7, 6, 5, 4, 3, 2])
    second = _check_digit(cpf[:10], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
    if cpf[9] != first or cpf[10] != second:
        return {"valid": False, "reason": "checksum mismatch"}
    return {"valid": True, "meta": {"region": "fiscal-%d" % cpf[8]}}


def mask(value):
    n = re.sub(r"\D", "", str(value))
    if len(n) < 11:
        return n
    return "%s.***.***-%s" % (n[:3], n[-2:])
