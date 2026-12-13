import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../utils/requests';
import { create_params } from '../../utils/func';
import { store } from '../store';
import { URL, CmdType, STATE } from '../const';

export const getShopTable = createAsyncThunk('stateShop/getShopTable', async () => {
    const { offset, recordsDisplay, search } = store.getState().shopReducer;
    const params = create_params(CmdType.table, offset, recordsDisplay, search);
    const response = await apiClient.post(URL.shop, params);
    return response;
});

export const stateShop = createSlice({
    name: 'stateShop',
    initialState: STATE.base,
    reducers: {
        setOffset: (state, action) => {
            state.offset = action.payload.offset;
        },
        setSearch: (state, action) => {
            state.search = action.payload.search;
        },
    },
    extraReducers: builder => {
        builder
            .addCase(getShopTable.pending, state => {
                state.loading = 'loading';
            })
            .addCase(getShopTable.fulfilled, (state, action) => {
                state.recordsTotal = action.payload.recordsTotal;
                state.offset = action.payload.offset;
                state.recordsDisplay = action.payload.recordsDisplay;
                state.draw = action.payload.draw;
                state.loading = 'idle';
            })
            .addCase(getShopTable.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const { setOffset, setSearch } = stateShop.actions;
export const shopReducer = stateShop.reducer;
