"""Мелкие утилиты libs: строки, хеши, sql-детектор, файлы, декораторы."""

import hashlib

from libs.crypto.base import MD5Hasher, SHA256Hasher
from libs.decore.calc_time import calculate_float_time, calculate_running_time
from libs.decore.f import check_range, dropwhile
from libs.django.fpath import (
    clear_file,
    file_folder_to_list_name,
    gather_chink,
    rmtree,
)
from libs.sql.detector import SQLInjectionDetector
from libs.str.base import (
    CreateGuid,
    escape_chars,
    escape_sql,
    get_len_from_salt,
    getDigit,
    isDigit,
    last_digits,
    random_string,
    smart_fix_single_quotes,
    trim_ctx,
)


# ─── str/base ────────────────────────────────────────────────────────
def test_last_digits_and_digits() -> None:
    assert last_digits("card 4111 22") == "22"
    assert last_digits("no digits") == 0
    assert getDigit("a1b2c3") == "123"
    assert isDigit("123") is True
    assert isDigit("12a3") is False
    assert isDigit("") is False


def test_escape_helpers() -> None:
    # regex заменяет только символы вне [\w\-_. ]: "/" → "_", пробел остаётся
    assert escape_chars("a b/c") == "a b_c"
    assert escape_chars("a-b.c_d") == "a-b.c_d"
    assert escape_sql("O'Brien") == "O''Brien"
    assert trim_ctx(" a \n\n b ") == "a\n\nb"  # пустые строки сохраняются, пробелы по краям строк срезаются
    assert smart_fix_single_quotes("{'a': 1}") == '{"a": 1}'


def test_random_and_guid() -> None:
    raw = random_string(8)
    assert len(raw) == 8 and raw.isalpha() and raw.islower()
    assert len(CreateGuid().split("-")) == 5
    assert get_len_from_salt("name$abc$") == 3
    assert get_len_from_salt("name$$") == 0
    assert get_len_from_salt("no-salt") == 0


# ─── crypto ──────────────────────────────────────────────────────────
def test_hashers() -> None:
    for hasher in (SHA256Hasher(), MD5Hasher()):
        hasher.update_str("abc")
        hasher.update_bytes(b"def")
        first = hasher.get_hash()
        assert first == hasher.get_hash()  # один и тот же объект
        expected = hashlib.sha256(b"abcdef") if isinstance(hasher, SHA256Hasher) else hashlib.md5(b"abcdef")
        assert first == expected.hexdigest()


# ─── sql/detector ────────────────────────────────────────────────────
def test_sql_injection_detector() -> None:
    assert SQLInjectionDetector.check_sql_injection("SELECT * FROM t WHERE a") is True
    assert SQLInjectionDetector.check_sql_injection("1 OR 1=1") is True
    assert SQLInjectionDetector.check_sql_injection("b'; DROP TABLE x; --") is True
    assert SQLInjectionDetector.check_sql_injection("просто title магазина") is False
    assert SQLInjectionDetector.check_sql_injection(123) is False  # не строка


def test_sanitize_params() -> None:
    # строка без признаков инъекции возвращается как есть
    assert SQLInjectionDetector.sanitize_params("my-note") == "my-note"
    # у подозрительной строки вырезаются кавычки, ;, \ и -
    assert SQLInjectionDetector.sanitize_params("1' OR '1'='1") == "1 OR 1=1"
    assert SQLInjectionDetector.sanitize_params(None) is None
    assert SQLInjectionDetector.sanitize_params("") is None


# ─── fpath (всё на tmp_path) ─────────────────────────────────────────
def test_fpath_helpers(tmp_path) -> None:
    target = tmp_path / "f.txt"
    target.write_text("hello")
    clear_file(target)
    assert target.read_text() == ""
    clear_file(tmp_path / "missing.txt")  # нет файла — тихо

    sub = tmp_path / "sub"
    sub.mkdir()
    (sub / "a.txt").write_text("a")
    (tmp_path / "b.txt").write_text("b")
    names = sorted(it.name for it in file_folder_to_list_name(tmp_path))
    assert names == ["a.txt", "b.txt", "f.txt"]  # рекурсивно, f.txt очищен, но не удалён
    assert file_folder_to_list_name(tmp_path / "no-such") == []

    rmtree(sub)
    assert not sub.exists()


def test_gather_chink(tmp_path) -> None:
    (tmp_path / "hash_0").write_text("ab")
    (tmp_path / "hash_1").write_text("cd")
    (tmp_path / "other").write_text("x")
    raw = gather_chink(tmp_path, "hash")
    assert raw == "abcd"  # куски склеены по номеру и удалены
    assert not list(tmp_path.glob("hash_*"))
    assert gather_chink(tmp_path / "no-such", "hash") == ""


# ─── decore/f ────────────────────────────────────────────────────────
def test_dropwhile() -> None:
    src = dict(a=1, b=2, c=3)
    assert dropwhile(src, "b") == dict(b=2, c=3)
    assert dropwhile(src, "a") == src
    assert dropwhile(src, "") == src
    assert dropwhile(src, "zzz") == src


def test_check_range() -> None:
    assert check_range(5, (1, 10)) is True
    assert check_range(1, (1, 10)) is True  # inclusive
    assert check_range(1, (1, 10), mode="strict") is False
    assert check_range(1, (1, 10), mode="left") is True
    assert check_range(10, (1, 10), mode="right") is True
    assert check_range(10, (10, 1)) is True  # границы сортируются
    try:
        check_range(5, (1, 10), mode="bad")
        raise AssertionError("должен быть ValueError")
    except ValueError:
        pass


# ─── decore/calc_time ────────────────────────────────────────────────
def test_calculate_running_time_injects_name() -> None:
    @calculate_running_time
    def job(name: str, value: int) -> tuple:
        return name, value

    name, value = job(42)
    assert len(name) == 5  # случайное имя — первый позиционный аргумент
    assert value == 42


def test_calculate_float_time() -> None:
    @calculate_float_time
    def job() -> None:
        pass

    assert job() >= 0.0
