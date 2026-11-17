"""Country rule contract.

Drop a new module in this package, register it in ``REGISTRY`` and the rule is live.
A rule module exposes four attributes:

``CODE``      two-letter lowercase code, also used as the ``kind`` of a hit
``NAME``      human readable country name
``PATTERNS``  list of compiled patterns matching candidate identifiers
``validate``  ``str -> dict``; returns ``{"valid": bool, "reason": str?, "meta": dict?}``
``mask``      ``str -> str``; returns the partially redacted form

Keep ``validate`` honest: a checksum or structural check is what separates a real
identifier from any string of digits. See ``id.py`` for a full example.
"""

from __future__ import annotations

from typing import Dict, List, Pattern

from . import br, id as id_rule, in_ as in_rule, pl


class Country:
    CODE: str = "xx"
    NAME: str = "Nowhere"
    PATTERNS: List[Pattern[str]] = []

    @staticmethod
    def validate(value: str) -> Dict[str, object]:
        return {"valid": False, "reason": "not implemented"}

    @staticmethod
    def mask(value: str) -> str:
        return value


def _wrap(module, code, name, patterns, validate, mask):
    return type(
        "Country_%s" % code,
        (Country,),
        {"CODE": code, "NAME": name, "PATTERNS": patterns, "validate": staticmethod(validate), "mask": staticmethod(mask)},
    )


REGISTRY = {
    "br": _wrap(br, "br", "Brazil", br.PATTERNS, br.validate, br.mask),
    "id": _wrap(id_rule, "id", "Indonesia", id_rule.PATTERNS, id_rule.validate, id_rule.mask),
    "in": _wrap(in_rule, "in", "India", in_rule.PATTERNS, in_rule.validate, in_rule.mask),
    "pl": _wrap(pl, "pl", "Poland", pl.PATTERNS, pl.validate, pl.mask),
}

# order matters when two country rules genuinely overlap (11-digit CPF and PESEL)
CODES = ["br", "id", "in", "pl"]
