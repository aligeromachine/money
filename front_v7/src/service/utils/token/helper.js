/**
 * Достаёт токены из ответа или бросает Error.
 * Никогда не возвращает undefined.
 */
export function extractTokens(response) {
    if (!response || !response.token) {
        throw new Error(response?.message || 'Сервер не вернул токен');
    }
    return response.token; // { access, refresh }
}

/**
 * Достаёт человекочитаемое сообщение из ошибки (axios / fetch / Error).
 */
export function extractErrorMessage(err) {
    return err?.response?.data?.message || err?.message || 'Неизвестная ошибка';
}
