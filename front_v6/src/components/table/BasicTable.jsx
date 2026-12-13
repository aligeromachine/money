// src/BasicTable.jsx
import { useEffect, useRef, useState } from 'react';
import { useReactTable, getCoreRowModel, getSortedRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';
import st from './BasicTable.module.css';
import { CButton, CFormInput, CInputGroup, CInputGroupText } from '@coreui/react';

const SEARCH_DEBOUNCE = 300; // мс между нажатием и запросом в БД

export function BasicTable({ columns, onOffset, onSearch, search = '', data, total, limit, offset }) {
    const [pageOnOffset, setPageOnOffset] = useState(0);
    useEffect(() => {
        onOffset(offset);
        setPageOnOffset(offset + 1);
    }, []);
    // console.log(`total: ${total}, limit: ${limit}, offset: ${offset}`);
    const totalPages = Math.floor(total / limit) + 1;
    const currentPage = offset + 1;

    // Локальный эхо-стейт ввода: запрос в БД уходит с задержкой SEARCH_DEBOUNCE
    const [text, setText] = useState(search);
    const timer = useRef(null);
    useEffect(() => setText(search), [search]); // синхронизация при сбросе извне
    useEffect(() => () => clearTimeout(timer.current), []);

    const handleSearch = e => {
        const value = e.target.value;
        setText(value);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => onSearch(value), SEARCH_DEBOUNCE);
    };

    const [sorting, setSorting] = useState([]);

    // Create the table instance with necessary configurations
    const table = useReactTable({
        data,
        columns,
        state: {
            sorting, // Manage the sorting state
        },
        onSortingChange: setSorting, // Update the sorting state when sorting changes
        getCoreRowModel: getCoreRowModel(), // Core row model for displaying rows
        getSortedRowModel: getSortedRowModel(), // Enable sorting functionality
        getPaginationRowModel: getPaginationRowModel(),
        pageCount: 1,
        manualPagination: true, // Важно: ручное управление пагинацией
    });

    return (
        <div className={`card-block table-border-style ${st.wrapper}`}>
            <div className="table-responsive">
                {onSearch && (
                    <input
                        type="text"
                        value={text}
                        onChange={handleSearch}
                        placeholder="Search..."
                        className={st.search}
                    />
                )}
                <table className={st.table}>
                    <thead>
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <th
                                        key={header.id}
                                        colSpan={header.colSpan}
                                        onClick={header.column.getToggleSortingHandler()} // Add sorting on column headers
                                        style={{
                                            cursor: header.column.getCanSort() ? 'pointer' : 'default', // Indicate sortable columns with a pointer cursor
                                            width: header.column.columnDef.size, // Явный size из описания колонки (px)
                                        }}
                                        className={st.th}
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef.header, // Render the header content
                                                  header.getContext()
                                              )}
                                        {{
                                            asc: ' 🔼', // Display ascending sort indicator
                                            desc: ' 🔽', // Display descending sort indicator
                                        }[header.column.getIsSorted()] ?? null}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map(row => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map(cell => (
                                    <td key={cell.id} className={st.td} style={{ width: cell.column.columnDef.size }}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {table.getRowModel().rows.length === 0 && (
                            <tr>
                                <td colSpan={columns.length} className={st.td}>
                                    {search ? `Ничего не найдено по запросу «${search}»` : 'Нет записей'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Пагинация */}
                <div>
                    {/* Информация о странице */}
                    <div className={st.divSpaceDetween}>
                        <span>
                            <strong>Всего записей: {total}</strong>
                        </span>
                        <span>
                            <strong>
                                Страница {currentPage} из {totalPages}
                            </strong>
                        </span>
                    </div>

                    {/* Элементы управления пагинацией */}
                    <div className={st.flexPaginations}>
                        <div>
                            <CInputGroup>
                                {totalPages !== 1 && (
                                    <>
                                        <CInputGroupText>@</CInputGroupText>
                                        <CFormInput
                                            value={pageOnOffset}
                                            onChange={e => {
                                                e.preventDefault();
                                                const inputValue = e.target.value;
                                                if (/^\d*$/.test(inputValue)) {
                                                    if (inputValue > 0 && inputValue <= totalPages) {
                                                        setPageOnOffset(inputValue);
                                                    }
                                                }
                                            }}
                                        ></CFormInput>
                                        <CButton
                                            onClick={() => onOffset(pageOnOffset - 1)}
                                            color="info"
                                            className="rounded-0"
                                            style={{ marginRight: '10px' }}
                                        >
                                            Перейти
                                        </CButton>
                                    </>
                                )}

                                <CButton onClick={() => onOffset(0)} disabled={currentPage === 1} color="secondary" className="rounded-0">
                                    Первая
                                </CButton>
                                <CButton onClick={() => onOffset(offset - 1)} disabled={currentPage === 1} color="light" className="rounded-0">
                                    Назад
                                </CButton>

                                <CButton
                                    onClick={() => onOffset(offset + 1)}
                                    disabled={totalPages === currentPage}
                                    color="light"
                                    className="rounded-0"
                                >
                                    Вперед
                                </CButton>
                                <CButton
                                    color="secondary"
                                    className="rounded-0"
                                    onClick={() => onOffset(totalPages - 1)}
                                    disabled={totalPages === currentPage}
                                >
                                    Последняя
                                </CButton>
                            </CInputGroup>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
