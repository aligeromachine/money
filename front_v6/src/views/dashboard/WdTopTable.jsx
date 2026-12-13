import { useState } from 'react';
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { getDashRows } from '../../services/dash/query';

const money = value => Number(value ?? 0).toLocaleString('ru-RU');

const TopTable = ({ title, label, badgeColor, rows, onPick }) => {
    return (
        <CCol md={6}>
            <h6 className="mb-3">{title}</h6>
            <CTable striped hover small responsive className="align-middle mb-0">
                <CTableHead>
                    <CTableRow>
                        <CTableHeaderCell className="text-center" style={{ width: '52px' }}>
                            №
                        </CTableHeaderCell>
                        <CTableHeaderCell>{label}</CTableHeaderCell>
                        <CTableHeaderCell className="text-end">Сумма</CTableHeaderCell>
                    </CTableRow>
                </CTableHead>
                <CTableBody>
                    {rows?.length ? (
                        rows.map((item, index) => (
                            <CTableRow
                                key={index}
                                onClick={onPick ? () => onPick(item) : undefined}
                                style={onPick ? { cursor: 'pointer' } : undefined}
                            >
                                <CTableDataCell className="text-center">
                                    <CBadge color={badgeColor}>{index + 1}</CBadge>
                                </CTableDataCell>
                                <CTableDataCell>{item.title}</CTableDataCell>
                                <CTableDataCell className="text-end fw-semibold">{money(item.amount)}</CTableDataCell>
                            </CTableRow>
                        ))
                    ) : (
                        <CTableRow>
                            <CTableDataCell colSpan={3} className="text-center text-body-secondary">
                                Нет данных
                            </CTableDataCell>
                        </CTableRow>
                    )}
                </CTableBody>
            </CTable>
        </CCol>
    );
};

const RowsModal = ({ modal, onClose }) => {
    const total = modal.rows.reduce((sum, it) => sum + Number(it.amount ?? 0), 0);

    return (
        <CModal size="xl" alignment="center" visible={modal.visible} onClose={onClose}>
            <CModalHeader>
                <CModalTitle>{modal.title}</CModalTitle>
            </CModalHeader>
            <CModalBody style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                <CTable striped hover small responsive className="align-middle mb-0">
                    <CTableHead>
                        <CTableRow>
                            <CTableHeaderCell>Дата</CTableHeaderCell>
                            <CTableHeaderCell>Примечание</CTableHeaderCell>
                            <CTableHeaderCell>Магазин</CTableHeaderCell>
                            <CTableHeaderCell>Товар</CTableHeaderCell>
                            <CTableHeaderCell>Категория</CTableHeaderCell>
                            <CTableHeaderCell className="text-end">Сумма</CTableHeaderCell>
                        </CTableRow>
                    </CTableHead>
                    <CTableBody>
                        {modal.loading ? (
                            <CTableRow>
                                <CTableDataCell colSpan={6} className="text-center text-body-secondary">
                                    Загрузка...
                                </CTableDataCell>
                            </CTableRow>
                        ) : modal.rows.length ? (
                            modal.rows.map(item => (
                                <CTableRow key={item.id}>
                                    <CTableDataCell>{item.created}</CTableDataCell>
                                    <CTableDataCell>{item.title}</CTableDataCell>
                                    <CTableDataCell>{item.shop}</CTableDataCell>
                                    <CTableDataCell>{item.prod}</CTableDataCell>
                                    <CTableDataCell>{item.cat}</CTableDataCell>
                                    <CTableDataCell className="text-end fw-semibold">{money(item.amount)}</CTableDataCell>
                                </CTableRow>
                            ))
                        ) : (
                            <CTableRow>
                                <CTableDataCell colSpan={6} className="text-center text-body-secondary">
                                    Нет данных
                                </CTableDataCell>
                            </CTableRow>
                        )}
                    </CTableBody>
                </CTable>
            </CModalBody>
            <CModalFooter>
                <span className="me-auto fw-semibold">Итого: {money(total)}</span>
                <CButton color="secondary" onClick={onClose}>
                    Закрыть
                </CButton>
            </CModalFooter>
        </CModal>
    );
};

export const WdTopTable = ({ daily, shop }) => {
    const [modal, setModal] = useState({ visible: false, title: '', rows: [], loading: false });

    const openRows = async (params, title) => {
        setModal({ visible: true, title, rows: [], loading: true });
        const response = await getDashRows(params);
        setModal(current => ({ ...current, rows: response?.draw || [], loading: false }));
    };

    const onPickDay = item => openRows({ day: item.title.split('-').reverse().join('-') }, `Покупки за ${item.title}`);
    const onPickShop = item => openRows({ shop: item.pk }, `Покупки — ${item.title}`);

    const closeModal = () => setModal(current => ({ ...current, visible: false }));

    return (
        <>
            <CRow>
                <CCol xs>
                    <CCard className="mb-4">
                        <CCardHeader>{'Топ последних покупок'}</CCardHeader>
                        <CCardBody>
                            <CRow>
                                <TopTable title="ТОП-10 дней" label="Дата" badgeColor="info" rows={daily} onPick={onPickDay} />
                                <TopTable title="ТОП-10 магазинов" label="Магазин" badgeColor="success" rows={shop} onPick={onPickShop} />
                            </CRow>
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>
            <RowsModal modal={modal} onClose={closeModal} />
        </>
    );
};
