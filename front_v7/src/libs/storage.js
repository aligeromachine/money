// @ts-nocheck
export const tokenKey = {
    access: 'accessToken',
    refresh: 'refreshToken',
};

export const tokenBase = {
    get: k => localStorage.getItem(k),
    set: (k, t) => {
        if (t === null || t === undefined) return;
        localStorage.setItem(k, t);
    },
    clear: k => localStorage.removeItem(k),
};

export const tokenStorage = {
    ...tokenBase,

    // access token
    getAccess: () => tokenBase.get(tokenKey.access),
    setAccess: t => tokenBase.set(tokenKey.access, t),
    clearAccess: () => tokenBase.clear(tokenKey.access),

    // refresh token
    getRefresh: () => tokenBase.get(tokenKey.refresh),
    setRefresh: t => tokenBase.set(tokenKey.refresh, t),
    clearRefresh: () => tokenBase.clear(tokenKey.refresh),

    // clear both
    clearAll: () => {
        tokenBase.clear(tokenKey.access);
        tokenBase.clear(tokenKey.refresh);
    },

    // Удобный геттер — «есть ли вообще сессия»
    hasSession: () => Boolean(tokenBase.get(tokenKey.access)),
};
