import { createSlice } from '@reduxjs/toolkit';
import { tokenStorage } from '../../../libs/storage';
import { changeThunk, loginThunk, logoutThunk, protectedThunk, refreshThunk, registerThunk } from './thunk';

export function applyTokens(state, payload) {
    if (payload?.access && payload?.refresh) {
        state.status = 'idle';
        state.isAuthenticated = true;
        tokenStorage.setAccess(payload?.access);
        tokenStorage.setRefresh(payload?.refresh);
    }
}

const initialState = {
    isAuthenticated: tokenStorage.hasSession(), // ← сразу из storage
    status: 'idle', // 'idle' | 'loading' | 'authenticated' | 'error'
};

export const stateToken = createSlice({
    name: 'stateToken',
    initialState,
    reducers: {
        // Ручной сброс, если понадобится (например, при 401 из interceptor'а)
        clearAuth(state) {
            state.isAuthenticated = false;
            state.status = 'idle';
            tokenStorage.clearAll();
        },
    },
    extraReducers: builder => {
        builder

            // ---------- LOGIN ----------
            .addCase(loginThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(loginThunk.fulfilled, (state, action) => {
                applyTokens(state, action.payload);
            })
            .addCase(loginThunk.rejected, (state, action) => {
                state.status = 'error';
                state.isAuthenticated = false;
            })

            // ---------- REFRESH ----------
            .addCase(refreshThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(refreshThunk.fulfilled, (state, action) => {
                applyTokens(state, action.payload);
            })
            .addCase(refreshThunk.rejected, (state, action) => {
                state.status = 'error';
                state.isAuthenticated = false;
                tokenStorage.clearAll(); // refresh не удался — сессия мертва
            })

            // ---------- PROTECTED ----------
            .addCase(protectedThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(protectedThunk.fulfilled, (state, action) => {
                applyTokens(state, action.payload);
            })
            .addCase(protectedThunk.rejected, (state, action) => {
                state.status = 'error';
                state.isAuthenticated = false;
                tokenStorage.clearAll();
            })

            // ---------- LOGOUT ----------
            .addCase(logoutThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(logoutThunk.fulfilled, state => {
                state.status = 'idle';
                state.isAuthenticated = false;
                // токены уже почищены в finally thunk'а
            })
            .addCase(logoutThunk.rejected, (state, action) => {
                // Токены почищены в finally; сбрасываем флаг всё равно
                state.status = 'idle';
                state.isAuthenticated = false;
            })

            // ---------- CHANGE PASSWORD ----------
            .addCase(changeThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(changeThunk.fulfilled, (state, action) => {
                state.status = 'idle';
                // Если бэк вернул новые токены — переприменяем,
                // иначе просто сбрасываем статус
                if (action.payload) {
                    applyTokens(state, action.payload);
                }
            })
            .addCase(changeThunk.rejected, (state, action) => {
                state.status = 'error';
                // ВАЖНО: смена пароля не разлогинивает — auth не трогаем
            })

            // ---------- REGISTER ----------
            .addCase(registerThunk.pending, state => {
                state.status = 'loading';
            })
            .addCase(registerThunk.fulfilled, (state, action) => {
                state.status = 'idle';
                // Если бэк вернул токены — логиним сразу
                if (action.payload) {
                    applyTokens(state, action.payload);
                }
            })
            .addCase(registerThunk.rejected, (state, action) => {
                state.status = 'error';
            });
    },
});

export const { clearAuth } = stateToken.actions;
export const tokenReducer = stateToken.reducer;

export const selectIsAuthenticated = state => state.tokenReducer.isAuthenticated;
export const selectAuthStatus = state => state.tokenReducer.status;
export const selectIsLoading = state => state.tokenReducer.status === 'loading';
