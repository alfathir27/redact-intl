"""Command line interface: redact-intl [--style partial|full|hash] [-c code] [-k kind] [file]"""

from __future__ import annotations

import argparse
import json
import sys

from .core import countries as list_countries
from .core import find, mask


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="redact-intl",
        description="Redact national identifiers, emails and phone numbers from text or stdin.",
    )
    parser.add_argument("file", nargs="?", help="file to read (default: stdin)")
    parser.add_argument("-s", "--style", default="partial", choices=("partial", "full", "hash"), help="redaction style")
    parser.add_argument("-c", "--countries", help="comma separated country codes, e.g. id,br")
    parser.add_argument("-k", "--kinds", help="comma separated kinds, e.g. email,phone")
    parser.add_argument("-l", "--list", action="store_true", help="list supported countries and exit")
    parser.add_argument("-j", "--json", action="store_true", help="emit findings as JSON instead of text")
    return parser


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    if args.list:
        for country in list_countries():
            print("%s\t%s" % (country["code"], country["name"]))
        return 0

    if args.file:
        with open(args.file, "r", encoding="utf-8") as handle:
            text = handle.read()
    else:
        text = sys.stdin.read()

    codes = args.countries.split(",") if args.countries else None
    kinds = args.kinds.split(",") if args.kinds else None

    if args.json:
        print(json.dumps(find(text, countries=codes, kinds=kinds), ensure_ascii=False, indent=2))
    else:
        sys.stdout.write(mask(text, style=args.style, countries=codes, kinds=kinds))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
