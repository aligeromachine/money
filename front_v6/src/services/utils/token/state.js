import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '../../../utils/requests';
import { setTokenResponse, getRefreshToken, delToken } from '../../../utils/storage';
import { printObj } from '../../../utils/func';
import { URL, STATE } from '../../const';

const tokenReturn = response => {
    if (response.token) {
        printObj(response.token);
        return response.token;
    }
    return Promise.reject(response.message);
};

export const loginThunk = createAsyncThunk('stateToken/loginThunk', async data => {
    const response = await apiClient.post(URL.auth.login, data);
    return tokenReturn(response);
});

export const logoutThunk = createAsyncThunk('stateToken/logoutThunk', async () => {
    const refresh = getRefreshToken();
    const response = await apiClient.post(URL.auth.logout, { refresh });
    return response;
});

export const changeThunk = createAsyncThunk('stateToken/changeThunk', async data => {
    const response = await apiClient.post(URL.auth.change, data);
    return tokenReturn(response);
});

export const stateToken = createSlice({
    name: 'stateToken',
    initialState: STATE.token,
    reducers: {},
    extraReducers: builder => {
        builder

            .addCase(loginThunk.pending, state => {
                state.loading = 'loading';
            })
            .addCase(loginThunk.fulfilled, (state, action) => {
                state.loading = 'idle';
                setTokenResponse(action?.payload);
            })
            .addCase(loginThunk.rejected, state => {
                state.loading = 'failed';
            })

            .addCase(logoutThunk.pending, state => {
                state.loading = 'loading';
            })
            .addCase(logoutThunk.fulfilled, state => {
                state.loading = 'idle';
                delToken();
            })
            .addCase(logoutThunk.rejected, state => {
                state.loading = 'failed';
            })

            .addCase(changeThunk.pending, state => {
                state.loading = 'loading';
            })
            .addCase(changeThunk.fulfilled, state => {
                state.loading = 'idle';
            })
            .addCase(changeThunk.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const tokenReducer = stateToken.reducer;
