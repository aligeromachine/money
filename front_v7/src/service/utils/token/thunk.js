// src/store/slices/authSlice.js (часть 1 — импорты и thunks)

import { createAsyncThunk } from '@reduxjs/toolkit';
import { URL } from '../../const';
import { extractTokens, extractErrorMessage } from './helper';
import { apiClient } from 'libs/requests';
import { tokenStorage } from 'libs/storage';

// === LOGIN ===
export const loginThunk = createAsyncThunk('stateToken/login', async (credentials, { rejectWithValue }) => {
    try {
        const response = await apiClient.post(URL.auth.login, credentials);
        return extractTokens(response);
    } catch (err) {
        return rejectWithValue(extractErrorMessage(err));
    }
});

async function refreshTokens() {
    const refresh = tokenStorage.getRefresh();
    if (!refresh) throw new Error('Нет refresh-токена');

    const response = await apiClient.post(URL.auth.refresh, { refresh });
    return extractTokens(response);
}
// === REFRESH (внутренний, не экспортируем наружу) ===
export const refreshThunk = createAsyncThunk('stateToken/refresh', async (_, { rejectWithValue }) => {
    try {
        return await refreshTokens();
    } catch (err) {
        return rejectWithValue(extractErrorMessage(err));
    }
});

// === PROTECTED (проверка/восстановление сессии) ===
export const protectedThunk = createAsyncThunk('stateToken/protected', async (_, { rejectWithValue }) => {
    try {
        console.log(1);
        const access = tokenStorage.getAccess();
        const response = await apiClient.post(URL.auth.protected, { access });
        console.log(response);

        // Токен протух — пробуем обновить
        if (response?.message === 'Token expired') {
            return await refreshTokens();
        }
        return extractTokens(response);
    } catch (err) {
        return rejectWithValue(extractErrorMessage(err));
    }
});

// === LOGOUT ===
export const logoutThunk = createAsyncThunk('stateToken/logout', async (_, { rejectWithValue }) => {
    try {
        const refresh = tokenStorage.getRefresh();
        if (refresh) {
            await apiClient.post(URL.auth.logout, { refresh });
        }
    } catch (err) {
        // Сервер мог уже инвалидировать — не критично,
        // всё равно чистим локально. Но сообщим наверх.
        return rejectWithValue(extractErrorMessage(err));
    } finally {
        // Гарантированно чистим локально — даже при ошибке сервера
        tokenStorage.clearAll();
    }
    return true;
});

// === CHANGE PASSWORD ===
export const changeThunk = createAsyncThunk('stateToken/change', async (data, { rejectWithValue }) => {
    try {
        const response = await apiClient.post(URL.auth.change, data);
        // Если бэкенд вернул новые токены — сохраняем;
        // иначе просто успех.
        if (response?.token) {
            return extractTokens(response);
        }
        return null;
    } catch (err) {
        return rejectWithValue(extractErrorMessage(err));
    }
});

export const registerThunk = createAsyncThunk('stateToken/register', async (data, { rejectWithValue }) => {
    try {
        const response = await apiClient.post(URL.auth.register, data);
        // Если бэкенд сразу логинит — вернёт токены
        if (response?.token) {
            return extractTokens(response);
        }
        // Если только создаёт пользователя — вернём null,
        // а форма сама решит редиректить на /login
        return null;
    } catch (err) {
        return rejectWithValue(extractErrorMessage(err));
    }
});
