"""redact-intl — strip national identifiers, emails and phone numbers before data leaves."""

from __future__ import annotations

from .core import STYLES, countries, digits, find, mask, mask_object

__all__ = ["find", "mask", "mask_object", "countries", "digits", "STYLES", "Country", "__version__"]

from .countries import Country  # noqa: E402
from .countries import CODES, REGISTRY  # noqa: E402,F401

__version__ = "0.1.0"
