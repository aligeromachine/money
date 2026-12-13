#!/usr/bin/env python3
import subprocess
import sys
import tomllib
from dataclasses import dataclass
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parent / "env" / "deploy.env"


@dataclass(frozen=True)
class DeployEnv:
    """Настройки стенда: хост, пользователь, каталог проекта на сервере."""

    host: str
    user: str
    project_dir: str


def CALL(cmd: str, prn: bool = False) -> None:
    if prn:
        print(cmd)
    try:
        subprocess.call(cmd, stdin=None, stdout=None, stderr=None, shell=True)
    except Exception as ex:
        print(ex)


def deploy_env() -> DeployEnv:
    """HOST, USER, PROJECT_DIR из deploy.env (простые KEY=VALUE пары)."""
    if not ENV_FILE.is_file():
        sys.exit(f"нет {ENV_FILE} — создайте файл с настройками стенда")
    settings: dict[str, str] = {}
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        settings[key.strip()] = value.strip().strip("'\"")
    missing = {"HOST", "USER", "PROJECT_DIR"} - settings.keys()
    if missing:
        sys.exit(f"в {ENV_FILE} нет: {', '.join(sorted(missing))}")
    return DeployEnv(settings["HOST"], settings["USER"], settings["PROJECT_DIR"])


if __name__ == "__main__":
    if not Path("pyproject.toml").is_file():
        sys.exit("запускайте из корня проекта: python3 back/apt.py")

    env = deploy_env()

    with open("pyproject.toml", "rb") as f:
        version = tomllib.load(f)["project"]["version"]
    print(f"деплой версии {version} на {env.user}@{env.host}:{env.project_dir}")

    CALL(f"scp back/sh/upt.py {env.user}@{env.host}:{env.project_dir}", prn=True)

    # src и static без тяжёлых артефактов (__pycache__, *.pyc);
    # pyproject.toml: VERSION читает [project].version, compose монтирует
    # файл в контейнеры (/home/pyproject.toml); compose.yml едет
    # в архиве, чтобы изменения стенда уезжали вместе с кодом
    CALL("tar -cf money.tar --exclude=__pycache__ --exclude='*.pyc' pyproject.toml back/compose.yml back/data/static back/money_app/src")
    CALL(f"scp money.tar {env.user}@{env.host}:{env.project_dir}", prn=True)

    CALL(f"ssh {env.user}@{env.host} 'python3 {env.project_dir}/upt.py'", prn=True)
    CALL(f"ssh {env.user}@{env.host} 'rm -f {env.project_dir}/upt.py'", prn=True)

    CALL("rm -f money.tar", prn=True)
