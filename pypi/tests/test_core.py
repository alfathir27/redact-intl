import json
import subprocess
import sys

import pytest

import redact_intl as r

NIK = "3171054401230001"
CPF = "529.982.247-25"
PESEL = "44051401359"


def test_countries_lists_four_rules():
    codes = [c["code"] for c in r.countries()]
    assert codes == ["br", "id", "in", "pl"]


def test_find_nik_reports_valid_structure():
    hits = r.find("NIK %s terlampir" % NIK, countries=["id"])
    assert len(hits) == 1
    assert hits[0]["kind"] == "id"
    assert hits[0]["valid"] is True
    assert hits[0]["meta"]["sex"] == "F"  # birth day 44 = day 4, female


def test_invalid_nik_province_is_flagged():
    hits = r.find("NIK 9971054401230001")
    assert hits and hits[0]["valid"] is False
    assert "province" in hits[0]["reason"]


def test_nik_with_zero_serial_is_invalid():
    hits = r.find("NIK 3171054401230000")
    assert hits and hits[0]["valid"] is False


def test_cpf_checksum_accepted():
    hits = r.find("CPF %s" % CPF, countries=["br"])
    assert hits and hits[0]["kind"] == "br"
    assert hits[0]["valid"] is True


def test_cpf_wrong_check_digit_rejected():
    hits = r.find("CPF 529.982.247-26", countries=["br"])
    assert hits and hits[0]["valid"] is False
    assert hits[0]["reason"] == "checksum mismatch"


def test_repeated_digits_cpf_rejected():
    hits = r.find("CPF 111.111.111-11")
    assert hits and hits[0]["valid"] is False


def test_pesel_valid_and_decodes_birth_date():
    hits = r.find("PESEL %s" % PESEL, countries=["pl"])
    assert len(hits) == 1
    assert hits[0]["meta"]["born"] == "1944-05-14"


def test_aadhaar_verhoeff_accepted():
    valid = _aadhaar_with_check_digit("23456789012")
    hits = r.find("Aadhaar %s" % valid)
    assert hits and hits[0]["kind"] == "in"
    assert hits[0]["valid"] is True


def test_aadhaar_bad_check_digit_rejected():
    valid = _aadhaar_with_check_digit("23456789012")
    broken = valid[:-1] + str((int(valid[-1]) + 1) % 10)
    hits = r.find("Aadhaar %s" % broken)
    assert hits and hits[0]["valid"] is False


def test_email_partial_mask_keeps_two_chars_and_domain():
    assert r.mask("kirim ke budi.santoso@example.co.id") == "kirim ke bu**********@example.co.id"


def test_phone_detected():
    kinds = [h["kind"] for h in r.find("hubungi +62 812 3456 7890")]
    assert "phone" in kinds


def test_full_style_replaces_with_kind():
    assert r.mask("NIK %s" % NIK, style="full") == "NIK [id]"


def test_hash_style_is_deterministic_and_bracketed():
    first = r.mask("NIK %s" % NIK, style="hash")
    second = r.mask("NIK %s" % NIK, style="hash")
    assert first == second
    assert first.startswith("NIK <id:") and first.endswith(">")


def test_unknown_style_raises():
    with pytest.raises(ValueError):
        r.mask("x", style="blur")


def test_unknown_country_raises():
    with pytest.raises(ValueError):
        r.find("x", countries=["zz"])


def test_country_filter_limits_detection():
    assert r.find("CPF %s" % CPF, countries=["pl"]) == []


def test_kind_filter_limits_detection():
    assert r.find("NIK %s mail@example.com" % NIK, kinds=["email"])[0]["kind"] == "email"


def test_mask_object_walks_nested_structures():
    payload = {"user": {"nik": NIK}, "tags": ["CPF %s" % CPF]}
    out = r.mask_object(payload)
    assert out["user"]["nik"] == "3171********0001"
    assert out["tags"] == ["CPF 529.***.***-25"]


def test_mask_object_survives_cycles():
    node = {"nik": NIK}
    node["self"] = node
    assert r.mask_object(node)["self"] == "[cycle]"


def test_digits_helper_strips_separators():
    assert r.digits("529.982.247-25") == "52998224725"


def test_cli_text_mode_redacts_file(tmp_path):
    target = tmp_path / "in.txt"
    target.write_text("NIK %s" % NIK, encoding="utf-8")
    out = subprocess.run(
        [sys.executable, "-m", "redact_intl.cli", str(target)],
        capture_output=True,
        text=True,
        check=True,
    )
    assert out.stdout == "NIK 3171********0001"


def test_cli_json_mode_emits_findings(tmp_path):
    target = tmp_path / "in.txt"
    target.write_text("NIK %s" % NIK, encoding="utf-8")
    out = subprocess.run(
        [sys.executable, "-m", "redact_intl.cli", "--json", str(target)],
        capture_output=True,
        text=True,
        check=True,
    )
    assert json.loads(out.stdout)[0]["kind"] == "id"


def test_cli_lists_countries():
    out = subprocess.run(
        [sys.executable, "-m", "redact_intl.cli", "--list"],
        capture_output=True,
        text=True,
        check=True,
    )
    assert "Indonesia" in out.stdout


def _aadhaar_with_check_digit(head: str) -> str:
    """Append the Verhoeff digit that makes the 12-digit Aadhaar valid."""
    from redact_intl.countries import in_ as in_rule

    for candidate in range(10):
        if in_rule._verhoeff(head + str(candidate)):
            return head + str(candidate)
    raise AssertionError("no check digit found")
