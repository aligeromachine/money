import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { store } from '../store';
import { apiClient } from '../../utils/requests';
import { create_params } from '../../utils/func';
import { URL, CmdType, STATE } from '../const';

export const getCatTable = createAsyncThunk('stateCatalog/getCatTable', async () => {
    const { offset, recordsDisplay, search } = store.getState().catalogReducer;
    const params = create_params(CmdType.table, offset, recordsDisplay, search);
    const response = await apiClient.post(URL.cat, params);
    return response;
});

export const stateCatalog = createSlice({
    name: 'stateCatalog',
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
            .addCase(getCatTable.pending, state => {
                state.loading = 'loading';
            })
            .addCase(getCatTable.fulfilled, (state, action) => {
                state.recordsTotal = action.payload.recordsTotal;
                state.offset = action.payload.offset;
                state.recordsDisplay = action.payload.recordsDisplay;
                state.draw = action.payload.draw;
                state.loading = 'idle';
            })
            .addCase(getCatTable.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const { setOffset, setSearch } = stateCatalog.actions;
export const catalogReducer = stateCatalog.reducer;
