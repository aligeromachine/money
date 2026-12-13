import { API_URL, UPLOAD_URL } from './const';
import { getAccessToken, getRefreshToken, setTokenResponse, delToken } from './storage';

const createHeaders = method => {
    return {
        method: method,
        headers: {
            'Content-Type': 'application/json;charset=utf-8',
            Authorization: `Bearer ${getAccessToken(true)}`,
        },
    };
};

const createSimpleHeaders = method => {
    return {
        method: method,
        headers: {
            Authorization: `Bearer ${getAccessToken(true)}`,
        },
    };
};

/** Обновление access по refresh-токену: один POST /auth/refresh/ на всплеск
    параллельных 401 (single-flight), у login/refresh своих повторов нет.
    Итог: 'ok' — access обновлён; 'rejected' — сервер отклонил refresh (401
    или 200 без token: невалидный/просроченный refresh); 'network' —
    сеть/рестарт сервиса, токены не трогаем: поллинги повторят позже. */
let refreshPromise = null;

const refreshTokens = () => {
    const refresh = getRefreshToken();
    if (!refresh) return Promise.resolve('rejected');

    refreshPromise ??= (async () => {
        try {
            const response = await fetch(`${API_URL}/auth/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json;charset=utf-8' },
                body: JSON.stringify({ refresh }),
            });
            if (response.status === 401) return 'rejected';
            if (!response.ok) return 'network';
            const data = await response.json();
            if (!data.token?.access) return 'rejected';
            setTokenResponse(data.token);
            return 'ok';
        } catch {
            return 'network';
        } finally {
            refreshPromise = null;
        }
    })();
    return refreshPromise;
};

/** Тело ответа как JSON, иначе null: у error-ответов бывает пустое тело. */
const safeJson = async response => {
    try {
        return await response.json();
    } catch {
        return null;
    }
};

/** Запрос с обработкой просроченного access: refresh → повтор исходного
    запроса; если токен так и не принят — очистка и переход на страницу
    входа. makeInit строит параметры заново: после refresh нужен новый
    Bearer. У money бэкенд на истёкший access отвечает 200 и телом
    {message: 'Token expired'} (authentication/middleware.py), на прочие
    проблемы авторизации — 401/409; контракт один для обоих фронтов, поэтому
    обе ветки ведут к refresh. /auth/* исключены: у login/refresh/logout
    своих обновлений не бывает. */
const send = async (endpoint, makeInit) => {
    let response = await fetch(`${API_URL}${endpoint}`, makeInit());
    let data = await safeJson(response);

    const isAuth = endpoint => endpoint.startsWith('/auth/');
    const expired = response.status === 401 || data?.message === 'Token expired';

    if (!isAuth(endpoint) && expired) {
        const outcome = await refreshTokens();
        if (outcome === 'ok') {
            response = await fetch(`${API_URL}${endpoint}`, makeInit());
            data = await safeJson(response);
            if (response.status === 401 || data?.message === 'Token expired') {
                delToken();
                window.location.assign('/login');
            }
        } else if (outcome === 'rejected') {
            delToken();
            window.location.assign('/login');
        }
    }

    return { response, data };
};

/** fetch + проверка статуса + разбор JSON — общий хвост запросов. */
const request = async (endpoint, makeInit) => {
    const { response, data } = await send(endpoint, makeInit);
    if (!response.ok) {
        throw new Error(data?.message ?? response.statusText);
    }
    return data;
};

export const apiClient = {
    get: async endpoint => request(endpoint, () => createHeaders('GET')),
    post: async (endpoint, data) =>
        request(endpoint, () => ({
            ...createHeaders('POST'),
            body: JSON.stringify(data),
        })),
    chunks: async data =>
        request(UPLOAD_URL, () => ({
            ...createSimpleHeaders('POST'),
            body: data,
            // Не устанавливаем Content-Type - браузер сам установит с правильным boundary
        })),
    // Добавьте другие методы по необходимости
};

/** Совместимость со старыми сервисами: refresh/retry уже внутри apiClient,
    повторная проверка message в вызывающем коде стала лишней. */
export const postRequestCheck = apiClient.post;
