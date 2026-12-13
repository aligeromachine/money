import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../utils/requests';
import { create_params } from '../../utils/func';
import { store } from '../store';
import { URL, CmdType, STATE } from '../const';

export const getCardsTable = createAsyncThunk('stateCards/getCardsTable', async () => {
    const { offset, recordsDisplay, search } = store.getState().cardsReducer;
    const params = create_params(CmdType.table, offset, recordsDisplay, search);
    const response = await apiClient.post(URL.cards, params);
    return response;
});

export const stateCards = createSlice({
    name: 'stateCards',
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
            .addCase(getCardsTable.pending, state => {
                state.loading = 'loading';
            })
            .addCase(getCardsTable.fulfilled, (state, action) => {
                state.recordsTotal = action.payload.recordsTotal;
                state.offset = action.payload.offset;
                state.recordsDisplay = action.payload.recordsDisplay;
                state.draw = action.payload.draw;
                state.loading = 'idle';
            })
            .addCase(getCardsTable.rejected, state => {
                state.loading = 'failed';
            });
    },
});

export const { setOffset, setSearch } = stateCards.actions;
export const cardsReducer = stateCards.reducer;
