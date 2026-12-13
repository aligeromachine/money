import React from 'react';
import { BasicTable } from '../../components/table/BasicTable';
import { columnsTbl } from './column/HeaderProfit';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getProfitTable, setOffset, setSearch } from '../../services/profit/state';

export const TableProfit = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(getProfitTable());
    }, [dispatch]);

    const st = useSelector(store => store.profitReducer);

    async function onOffset(value) {
        dispatch(setOffset({ offset: value }));
        dispatch(getProfitTable());
    }

    async function onSearch(value) {
        dispatch(setSearch({ search: value }));
        dispatch(setOffset({ offset: 0 }));
        dispatch(getProfitTable());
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
