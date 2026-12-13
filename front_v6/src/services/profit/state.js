import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../utils/requests';
import { create_params } from '../../utils/func';
import { store } from '../store';
import { URL, CmdType, STATE } from '../const';

export const getProfitTable = createAsyncThunk('stateProfit/getProfitTable', async () => {
    const { offset, recordsDisplay, search } = store.getState().profitReducer;
    const params = create_params(CmdType.table, offset, recordsDisplay, search);
    const response = await apiClient.post(URL.profit, params);
    return response;
});

export const stateProfit = createSlice({
    name: 'stateProfit',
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
            .addCase(getProfitTable.pending, state => {
                state.loading = 'loading';
            })
            .addCase(getProfitTable.fulfilled, (state, action) => {
                state.recordsTotal = action.payload.recordsTotal;
                state.offset = action.payload.offset;
                state.recordsDisplay = action.payload.recordsDisplay;
                state.draw = action.payload.draw;
                state.loading = 'idle';
            })
            .addCase(getProfitTable.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const { setOffset, setSearch } = stateProfit.actions;
export const profitReducer = stateProfit.reducer;
