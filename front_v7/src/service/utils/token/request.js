import { store } from 'service/store';
import { refreshThunk } from './thunk';

export const refreshToken = async () => {
    const response = await store.dispatch(refreshThunk());
    return response;
};
