import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { store } from '../store';
import { apiClient } from '../../utils/requests';
import { create_params } from '../../utils/func';
import { URL, CmdType, STATE } from '../const';

export const getProdTable = createAsyncThunk('stateProducts/getProdTable', async () => {
    const { offset, recordsDisplay, search } = store.getState().productsReducer;
    const params = create_params(CmdType.table, offset, recordsDisplay, search);
    const response = await apiClient.post(URL.products, params);
    return response;
});

export const stateProducts = createSlice({
    name: 'stateProducts',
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
            .addCase(getProdTable.pending, state => {
                state.loading = 'loading';
            })
            .addCase(getProdTable.fulfilled, (state, action) => {
                state.recordsTotal = action.payload.recordsTotal;
                state.offset = action.payload.offset;
                state.recordsDisplay = action.payload.recordsDisplay;
                state.draw = action.payload.draw;
                state.loading = 'idle';
            })
            .addCase(getProdTable.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const { setOffset, setSearch } = stateProducts.actions;
export const productsReducer = stateProducts.reducer;
