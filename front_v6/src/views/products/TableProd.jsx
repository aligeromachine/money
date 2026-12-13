import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { BasicTable } from '../../components/table/BasicTable';
import { columnsTbl } from './column/HeaderProd';
import { getProdTable, setOffset, setSearch } from '../../services/products/state';

export const TableProd = () => {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(getProdTable());
    }, [dispatch]);

    const st = useSelector(store => store.productsReducer);

    async function onOffset(value) {
        dispatch(setOffset({ offset: value }));
        dispatch(getProdTable());
    }

    async function onSearch(value) {
        dispatch(setSearch({ search: value }));
        dispatch(setOffset({ offset: 0 }));
        dispatch(getProdTable());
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
