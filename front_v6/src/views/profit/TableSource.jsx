import React from 'react';
import { BasicTable } from '../../components/table/BasicTable';
import { columnsTbl } from './column/HeaderSource';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getSourceTable, setOffset, setSearch } from '../../services/source/state';

export const TableSource = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(getSourceTable());
    }, [dispatch]);

    const st = useSelector(store => store.sourceReducer);

    async function onOffset(value) {
        dispatch(setOffset({ offset: value }));
        dispatch(getSourceTable());
    }

    async function onSearch(value) {
        dispatch(setSearch({ search: value }));
        dispatch(setOffset({ offset: 0 }));
        dispatch(getSourceTable());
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
