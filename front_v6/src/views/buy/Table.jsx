import React from 'react';
import { BasicTable } from '../../components/table/BasicTable';
import { columnsTbl } from './column/Header';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getBuysTable, setOffset, setSearch } from '../../services/buys/state';

export const TableBuy = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(getBuysTable());
    }, [dispatch]);

    const st = useSelector(store => store.buysReducer);

    async function onOffset(value) {
        dispatch(setOffset({ offset: value }));
        dispatch(getBuysTable());
    }

    async function onSearch(value) {
        dispatch(setSearch({ search: value }));
        dispatch(setOffset({ offset: 0 }));
        dispatch(getBuysTable());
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
