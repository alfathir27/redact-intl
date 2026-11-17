"""Detection core: country rules are pluggable, universal rules are built in."""

from __future__ import annotations

import re
from typing import Any, Dict, Iterable, List, Optional

from .countries import CODES, REGISTRY

UNIVERSAL = [
    ("email", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")),
    (
        "phone",
        re.compile(
            r"(?<![\d+])\+?\d{1,3}[ -]?\(?\d{1,4}\)?(?:[ -]?\d{2,4}){2,4}(?!\d)"
        ),
    ),
]

STYLES = ("partial", "full", "hash")


def digits(value: str) -> str:
    return re.sub(r"\D", "", str(value))


def _fnv1a(text: str) -> int:
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def _hash(value: str, kind: str) -> str:
    return "<%s:%x>" % (kind, _fnv1a(value))


def find(
    text: str,
    countries: Optional[Iterable[str]] = None,
    kinds: Optional[Iterable[str]] = None,
) -> List[Dict[str, Any]]:
    """Return every identifier found in ``text``.

    Earlier match wins, a country rule beats a generic one at the same offset,
    the longer match wins inside the same priority, and nested matches are dropped.
    """
    if not isinstance(text, str):
        raise TypeError("text must be a string")
    active = [c.lower() for c in countries] if countries else list(CODES)
    wanted = set(kinds) if kinds else None
    candidates: List[Dict[str, Any]] = []

    def push(kind: str, pattern: "re.Pattern[str]", validator, priority: int = 1, order: int = 0) -> None:
        if wanted is not None and kind not in wanted:
            return
        for m in pattern.finditer(text):
            if not m.group(0):
                continue
            hit = {
                "kind": kind,
                "value": m.group(0),
                "start": m.start(),
                "end": m.end(),
                "priority": priority,
                "order": order,
            }
            if validator is not None:
                hit.update(validator(m.group(0)))
            candidates.append(hit)

    for kind, pattern in UNIVERSAL:
        push(kind, pattern, None, 1)

    for index, code in enumerate(active):
        country = REGISTRY.get(code)
        if country is None:
            raise ValueError("unknown country code: %s" % code)
        for pattern in country.PATTERNS:
            push(country.CODE, pattern, country.validate, 0, index)

    candidates.sort(key=lambda c: (c["start"], c["priority"], -c["end"], c["order"]))

    found: List[Dict[str, Any]] = []
    boundary = -1
    for candidate in candidates:
        if candidate["start"] < boundary:
            continue
        boundary = candidate["end"]
        found.append(candidate)
    return found


def _replace(hit: Dict[str, Any], style: str) -> str:
    if style == "full":
        return "[%s]" % hit["kind"]
    if style == "hash":
        return _hash(hit["value"], hit["kind"])
    country = REGISTRY.get(hit["kind"])
    if country is not None:
        return country.mask(hit["value"])
    if hit["kind"] == "email":
        user, domain = hit["value"].split("@", 1)
        return "%s%s@%s" % (user[:2], "*" * max(1, len(user) - 2), domain)
    d = digits(hit["value"])
    return "%s%s%s" % (d[:3], "*" * max(0, len(d) - 5), d[-2:])


def mask(
    text: str,
    style: str = "partial",
    countries: Optional[Iterable[str]] = None,
    kinds: Optional[Iterable[str]] = None,
) -> str:
    """Redact every identifier in ``text`` using one of: partial, full, hash."""
    if style not in STYLES:
        raise ValueError("unknown style: %s" % style)
    out: List[str] = []
    position = 0
    for hit in find(text, countries=countries, kinds=kinds):
        out.append(text[position:hit["start"]])
        out.append(_replace(hit, style))
        position = hit["end"]
    out.append(text[position:])
    return "".join(out)


def mask_object(value: Any, style: str = "partial", countries=None, kinds=None) -> Any:
    """Redact string values inside dicts/lists recursively; cycles become ``[cycle]``."""
    seen: set = set()

    def walk(node: Any) -> Any:
        if isinstance(node, str):
            return mask(node, style=style, countries=countries, kinds=kinds)
        if isinstance(node, (list, tuple)):
            return [walk(item) for item in node]
        if isinstance(node, dict):
            marker = id(node)
            if marker in seen:
                return "[cycle]"
            seen.add(marker)
            return {key: walk(item) for key, item in node.items()}
        return node

    return walk(value)


def countries() -> List[Dict[str, str]]:
    """Supported countries, e.g. ``[{"code": "br", "name": "Brazil"}]``."""
    return [{"code": country.CODE, "name": country.NAME} for country in REGISTRY.values()]
