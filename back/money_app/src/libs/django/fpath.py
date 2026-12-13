import logging
from pathlib import Path

logger = logging.getLogger(__name__)


def clear_file(pth: Path) -> None:
    if not pth.exists():
        return
    with pth.open("w") as _:
        pass


def rmtree(path: Path):
    if path.is_dir() and not path.is_symlink():
        for child in path.iterdir():
            rmtree(child)
        path.rmdir()
    else:
        path.unlink()


def gather_chink(pth: Path, hash_sum: str) -> str:
    read_files = ""

    if not pth or not pth.exists():
        return read_files

    ls = [it for it in pth.iterdir() if it.name.startswith(hash_sum)]
    ls = sorted(ls, key=lambda x: int(x.name[len(hash_sum) + 1 :]))

    for it in ls:
        with it.open() as f:
            read_files += f.read()

    for it in ls:
        it.unlink()

    return read_files


def file_folder_to_list_name(pth: str | Path) -> list[Path]:
    """Все файлы из директории и поддиректорий (рекурсивно)."""
    files: list[Path] = []
    p = Path(pth)

    if not p.is_dir():
        return files

    for it in p.iterdir():
        if it.is_file():
            files.append(it)
        elif it.is_dir():
            files.extend(file_folder_to_list_name(it))
    return files


def read_file_seek_content(fname: Path, start_pos: int) -> tuple[str | None, bool, int]:
    """Читает файл с позиции start_pos до конца.

    Возвращает кортеж (content, theend, last_pos):
      content  — прочитанный текст (None, если читать нечего);
      theend   — True, если достигнут конец файла;
      last_pos — позиция в файле после чтения.
    """
    content: str | None = None
    theend = False
    last_pos = start_pos

    if not fname.exists():
        return content, True, 0

    try:
        with fname.open(encoding="utf-8") as f:
            f.seek(start_pos)
            raw = f.read()
            last_pos = f.tell()
            theend = not raw  # read() вернул '' — значит EOF
            content = raw.strip()
    except OSError:
        return None, theend, last_pos

    return content, theend, last_pos
