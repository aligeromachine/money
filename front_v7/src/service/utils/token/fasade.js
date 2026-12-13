// services/auth/facade.js
import { store } from 'service/store';
import { selectIsAuthenticated } from 'service/utils/token/state';
import { loginThunk, logoutThunk, protectedThunk, registerThunk } from 'service/utils/token/thunk';

// Для guard'ов / loader'ов / thunks
export const authApi = {
    isAuthenticated: () => selectIsAuthenticated(store.getState()),
    restore: async () => await store.dispatch(protectedThunk()),
    logout: async () => await store.dispatch(logoutThunk()),
    login: async credentials => await store.dispatch(loginThunk(credentials)),
    register: async credentials => await store.dispatch(registerThunk(credentials)),
};
