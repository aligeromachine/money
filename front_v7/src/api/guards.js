// src/auth/guards.js

import { redirect } from 'react-router';
import { authApi } from 'service/utils/token/fasade';
import { protectedThunk } from 'service/utils/token/thunk';
import { tokenStorage } from 'libs/storage';

/**
 * Защищённая зона: пускает только залогиненных.
 * Если сессия валидна в store — ничего не делает.
 * Если есть refresh-токен — пробует восстановить.
 * Иначе — редирект на /login с запоминанием from.
 */

export async function requireAuth({ request }) {
    const hasAnyToken = tokenStorage.hasSession() || tokenStorage.getRefresh();

    if (!hasAnyToken) {
        throw redirect('/login');
    }

    if (!authApi.isAuthenticated()) {
        const result = await authApi.restore();
        if (protectedThunk.rejected.match(result)) throw redirect('/login');
    }
    return null;
}

/**
 * Публичная зона: не пускает залогиненных на /login.
 */
export function requireGuest() {
    if (authApi.isAuthenticated()) {
        throw redirect('/');
    }
    return null;
}