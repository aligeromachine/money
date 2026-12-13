import React from 'react';
import { BasicTable } from '../../components/table/BasicTable.jsx';
import { columnsTbl } from './column/Header';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getCardsTable, setOffset, setSearch } from '../../services/cards/state';

export const Table = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(getCardsTable());
    }, [dispatch]);

    const st = useSelector(store => store.cardsReducer);

    async function onOffset(value) {
        dispatch(setOffset({ offset: value }));
        dispatch(getCardsTable());
    }

    async function onSearch(value) {
        dispatch(setSearch({ search: value }));
        dispatch(setOffset({ offset: 0 }));
        dispatch(getCardsTable());
    }

    return (
        <BasicTable
            columns={columnsTbl()}
            onOffset={onOffset}
            onSearch={onSearch}
            search={st.search}
            data={st.draw}
            total={st.recordsTotal}
            limit={st.recordsDisplay}
            offset={st.offset}
        />
    );
};
