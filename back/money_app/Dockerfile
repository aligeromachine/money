FROM python:latest

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1
ENV PYTHONPATH=/home

RUN apt update -y \
    && apt upgrade -y \
    && apt install -y \
    netcat-traditional \
    git \
    build-essential \
    # Очистка кэша apt для уменьшения размера образа
    && rm -rf /var/lib/apt/lists/*

WORKDIR /home/src

COPY requirements /home
COPY entrypoint.sh /home

RUN pip install --no-cache-dir -r /home/requirements

RUN chmod +x /home/entrypoint.sh
ENTRYPOINT ["/home/entrypoint.sh"]