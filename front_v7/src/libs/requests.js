// # @ts-nocheck
import { API_URL, UPLOAD_URL } from './const';
import { tokenStorage } from './storage';
import { refreshToken } from '../service/utils/token/request';

const method = {
    post: 'POST',
    get: 'GET',
};
const Headers = {
    base: method => {
        const token = tokenStorage.getAccess();
        return {
            method,
            headers: {
                'Content-Type': 'application/json;charset=utf-8',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
        };
    },

    chunk: () => {
        const token = tokenStorage.getAccess();
        return {
            method: method.post,
            headers: {
                ...(token && { Authorization: `Bearer ${token}` }),
            },
        };
    },
};

export const apiClient = {
    get: async endpoint => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...Headers.base(method.get),
        });
        if (!response.ok) throw new Error(response.statusText);
        return await response.json();
    },
    post: async (endpoint, data) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...Headers.base(method.post),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(response.statusText);
        return await response.json();
    },
    chunks: async data => {
        const response = await fetch(`${API_URL}${UPLOAD_URL}`, {
            ...Headers.chunk(),
            body: data,
            // Не устанавливаем Content-Type - браузер сам установит с правильным boundary
        });
        if (!response.ok) throw new Error(response.statusText);
        return await response.json();
    },
    // Добавьте другие методы по необходимости
};

export const postRequestCheck = async (url, params) => {
    let response = await apiClient.post(url, params);
    if (response.message == 'Token expired') {
        await refreshToken();
        return await apiClient.post(url, params);
    }
    return response;
};
