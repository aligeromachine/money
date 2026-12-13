#!/usr/bin/env python3
"""Серверная часть обновления (по образцу mvk sh/upt.py).

Распаковывает money.tar в payload/, подменяет pyproject.toml (источник
VERSION), back/docker-compose.yml, static и содержимое money_app/src,
затем перезапускает docker-compose. Запускается на сервере из каталога
проекта: python3 upt.py
"""

import os
import subprocess
import sys


def CALL(cmd: str, prn: bool = False) -> None:
    if prn:
        print(cmd)
    try:
        subprocess.call(cmd, stdin=None, stdout=None, stderr=None, shell=True)
    except Exception as ex:
        print(ex)


if __name__ == "__main__":
    pth = os.path.dirname(os.path.abspath(__file__))

    # остатки прежнего payload не должны подмешиваться к новому архиву
    CALL(cmd=f"rm -rf {pth}/payload")
    CALL(cmd=f"mkdir {pth}/payload")
    CALL(cmd=f"tar xf {pth}/money.tar -C {pth}/payload")
    CALL(cmd=f"ls -la {pth}/payload")

    CALL(cmd=f"rm -rf {pth}/money.tar")

    payload_src = f"{pth}/payload/back/money_app/src"
    if not os.path.isdir(payload_src) or not os.path.isfile(f"{pth}/payload/pyproject.toml"):
        print("payload not exist")
        sys.exit(1)

    src_static = f"{pth}/payload/back/data/static"
    dst_static = f"{pth}/back/data/static"

    src_core = f"{pth}/payload/back/money_app/src"
    dst_core = f"{pth}/back/money_app/src"

    # конфиги верхнего уровня: pyproject.toml (VERSION, маунт в контейнеры)
    # и compose.yml (сам стенд уезжает вместе с кодом)
    CALL(cmd=f"mv {pth}/payload/pyproject.toml {pth}/pyproject.toml")
    CALL(cmd=f"mv {pth}/payload/back/compose.yml {pth}/back/compose.yml")

    data_to_update = {
        src_static: dst_static,
        src_core: dst_core,
    }

    for src, dst in data_to_update.items():
        for it in os.listdir(src):
            CALL(cmd=f"rm -rf {dst}/{it}/")
            CALL(cmd=f"mv {src}/{it} {dst}/")

    CALL(cmd=f"rm -rf {pth}/payload")

    CALL(cmd=f"docker-compose -f {pth}/back/compose.yml down ")
    CALL(cmd=f"docker-compose -f {pth}/back/compose.yml up -d ")

    print("payload OK")
