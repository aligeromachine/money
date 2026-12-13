# justfile проекта money
# Справка: just --list

set shell := ["bash", "-cu"]

compose     := "docker-compose"
compose_file := justfile_directory() / "back/compose.yml"
app         := "money_app"  # контейнер приложения (image: back-money_app)
run         := "uv run --no-sync"

# По умолчанию — список рецептов
@default:
    @just --list

# ---------------------------------------------------------------------------
# uv: окружение и зависимости
# ---------------------------------------------------------------------------

# Создать/обновить .venv и установить зависимости (нужна сеть)
@sync:
    uv sync

# Пересобрать uv.lock после правок зависимостей (нужна сеть)
@lock:
    uv lock

# Добавить пакет: just add "pkg==x.y" (обновляет pyproject и uv.lock, нужна сеть)
@add *args:
    uv add {{args}}

# Перегенерировать back/money_app/requirements для Docker-образа (вручную, после just lock)
@requirements:
    uv export --no-dev --no-hashes --format requirements-txt -o back/money_app/requirements

# ---------------------------------------------------------------------------
# Деплой на сервер (back/apt.py + back/sh/upt.py)
# ---------------------------------------------------------------------------

# Обновление стенда на сервере: front + код + конфиги + рестарт compose.
# Сборка фронта — обязательный шаг перед упаковкой (just прервёт, если упадёт).
# Какой фронт собирать: just update (v6 по умолчанию) | just update front=7
@update front='6':
    just web{{front}}-build
    python3 back/apt.py

# ---------------------------------------------------------------------------
# docker-compose: запуск и остановка стенда
# ---------------------------------------------------------------------------

# Поднять весь стенд (pg, pgadmin, redis, nginx, app, celery, beat, flower)
@up *args:
    {{compose}} -f {{compose_file}} up -d {{args}}

# Остановить и удалить контейнеры
@down:
    {{compose}} -f {{compose_file}} down

# Перезапустить контейнеры
@restart:
    {{compose}} -f {{compose_file}} restart

# Логи сервисов: just logs  |  just logs money_app
@logs *args:
    {{compose}} -f {{compose_file}} logs --tail=200 -f {{args}}

# Статус контейнеров
@ps:
    {{compose}} -f {{compose_file}} ps

# bash внутри контейнера приложения
@bash:
    docker exec -it {{app}} bash

# Произвольная команда в контейнере: just exec python --version
@exec *args:
    docker exec -it {{app}} {{args}}

# Прокси к docker-compose: just compose config
@compose *args:
    {{compose}} -f {{compose_file}} {{args}}

# ---------------------------------------------------------------------------
# Разработка: тесты, линтер, форматер, типизация
# ---------------------------------------------------------------------------

# Ruff: линт
@lint:
    {{run}} ruff check .
    {{run}} ruff format --check .

# Ruff: автоисправление и форматирование
@fmt:
    {{run}} ruff check --fix .
    {{run}} ruff format .

# ty: проверка типов
@types:
    {{run}} ty check

# Тесты на одноразовом postgres: just test  |  just test -q  |  just test -k catalog
# Контейнер money_test_pg (порт 55432) поднимается, creds берутся из back/env/postgres.env,
# pytest-django создаёт test_БД, накатывает миграции (включая схему content) и гасит контейнер.
pg_port := "55432"

@test *args='':
    #!/usr/bin/env bash
    set -euo pipefail
    set -a; source {{justfile_directory()}}/back/env/postgres.env; set +a
    export POSTGRES_HOST="localhost" POSTGRES_PORT="{{pg_port}}"
    docker rm -f money_test_pg >/dev/null 2>&1 || true
    docker run --rm -d --name money_test_pg -p {{pg_port}}:5432 \
        -e POSTGRES_USER -e POSTGRES_PASSWORD -e POSTGRES_DB postgres:17 >/dev/null
    trap 'docker rm -f money_test_pg >/dev/null 2>&1' EXIT
    for _ in $(seq 1 60); do
        docker exec money_test_pg pg_isready -U "$POSTGRES_USER" >/dev/null 2>&1 && break
        sleep 1
    done
    {{run}} pytest back/tests --cov=api --cov=libs --cov=machine --cov=authentication --cov=money \
        --cov-report=term-missing:skip-covered {{args}}

# Всё сразу: линт + типы + тесты
@check: lint types test

# Мягкая очистка: окружение и артефакты, лок-файл и кеш uv сохраняются
clean:
    rm -rf .venv .pytest_cache .ruff_cache dist
    find . -type d -name __pycache__ -prune -exec rm -rf {} +

# Жёсткий сброс: ещё и лок-файл, и глобальный кеш uv
nuke: clean
    rm -f uv.lock
    uv cache clean

# ---------------------------------------------------------------------------
# Фронтенд v6 (React + Vite в front_v6/, React Router v7):
# сборка идёт сразу в back/data/static.
# ---------------------------------------------------------------------------

# установить зависимости front_v6 (нужна сеть)
@web6-install:
    cd front_v6 && npm install

# добавить пакет в front_v6: just web6-add pkg
@web6-add *args:
    cd front_v6 && npm install {{args}}

# запуск dev-сервера front_v6 (vite, порт 3000)
@web6-start:
    cd front_v6 && npm run start

# линт front_v6
@web6-lint:
    cd front_v6 && npm run lint

# Сборка SPA v6: vite build → back/data/static (отдаётся Django/nginx)
@web6-build:
    cd front_v6 && npm run build

# ---------------------------------------------------------------------------
# Фронтенд v7 (React + Vite в front_v7/, React Router v7):
# сборка идёт в ту же back/data/static — v6 и v7 не собираются одновременно.
# ---------------------------------------------------------------------------

# установить зависимости front_v7 (нужна сеть)
@web7-install:
    cd front_v7 && npm install

# добавить пакет в front_v7: just web7-add pkg
@web7-add *args:
    cd front_v7 && npm install {{args}}

# запуск dev-сервера front_v7 (vite, порт 3000)
@web7-start:
    cd front_v7 && npm run start

# линт front_v7
@web7-lint:
    cd front_v7 && npm run lint

# Сборка SPA v7: vite build → back/data/static (отдаётся Django/nginx)
@web7-build:
    cd front_v7 && npm run build
