export const safeJsonParse = jsonString => {
    try {
        return JSON.parse(jsonString);
    } catch (error) {
        return null;
    }
};

export const isObject = value => {
    return value !== null && typeof value === 'object';
};

export const printObj = value => {
    if (isObject(value)) {
        const rv = Object.entries(value)
            .map(([k, v]) => `${k}: ${v}`)
            .join('\n');
        console.log(rv);
    }
};

export const isEmpty = obj => {
    if (!obj) {
        return true;
    }
    return Object.keys(obj).length === 0;
};

export const verifiedDict = () => {
    const queryString = Object.entries(newErrors)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&');
    return queryString;
};

export const create_params = (command, offset, limit, search = '') => {
    return {
        command,
        offset,
        limit,
        search,
    };
};

// ── Часовой пояс: сервер живёт в Москве (наивные datetime = UTC+3) ──
// Москва с 2014 года живёт без перевода часов — смещение фиксированное.
const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;

// Утилиты для работы с датами в Redux
export const dateUtils = {
    /** Date (любой пояс браузера) → наивная строка московского времени
        "YYYY-MM-DDTHH:MM:SS" — контракт API: Z/смещения не шлём, бэкенд
        хранит значение как есть. */
    toMoscow: date => {
        if (!date) return null;
        if (!(date instanceof Date)) return null;
        return new Date(date.getTime() + MSK_OFFSET_MS).toISOString().slice(0, 19);
    },

    /** Наивная строка бэкенда (ISO "YYYY-MM-DDTHH:MM:SS[.ffffff]" или
        "DD-MM-YYYY HH:MM:SS") — это московское время → Date-момент.
        Читается через UTC минус 3 часа: и в московском, и в любом другом
        браузере пикер покажет корректный момент. */
    fromMoscow: value => {
        if (!value) return null;
        if (value instanceof Date) return value;

        const iso = String(value).match(/(\d{4})-(\d{2})-(\d{2})(?:T| )(\d{2}):(\d{2}):(\d{2})/);
        const alt = String(value).match(/(\d{2})-(\d{2})-(\d{4})(?:T| )(\d{2}):(\d{2}):(\d{2})/);
        const m = iso || alt;
        if (!m) return null;

        const [, a1, a2, a3, hh = '0', mm = '0', ss = '0'] = m;
        const [year, month, day] = iso ? [a1, a2, a3] : [a3, a2, a1];
        return new Date(Date.UTC(+year, +month - 1, +day, +hh, +mm, +ss) - MSK_OFFSET_MS);
    },

    // Преобразование Date в строку для хранения в Redux
    toReduxFormat: date => {
        if (!date) return null;
        if (date instanceof Date) {
            return dateUtils.toMoscow(date);
        }
        if (typeof date === 'string') {
            return date;
        }
        return null;
    },

    // Преобразование строки обратно в Date для использования в компонентах
    fromReduxFormat: dateString => {
        if (!dateString) return null;
        return dateUtils.fromMoscow(dateString);
    },

    // Проверка, является ли значение сериализуемым для Redux
    isSerializable: value => {
        const type = typeof value;
        if (value === null || type === 'string' || type === 'number' || type === 'boolean') {
            return true;
        }
        if (type === 'object') {
            if (value instanceof Date) return false;
            if (Array.isArray(value)) {
                return value.every(item => dateUtils.isSerializable(item));
            }
            return Object.values(value).every(item => dateUtils.isSerializable(item));
        }
        return false;
    },
};

// Форматы для отображения
export const dateFormats = {
    display: 'dd-MM-yyyy HH:mm:ss',
    iso: "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
    dateOnly: 'yyyy-MM-dd',
    timeOnly: 'HH:mm:ss',
};
