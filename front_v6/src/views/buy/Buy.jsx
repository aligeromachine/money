import { CCard, CCardBody, CCol, CRow } from '@coreui/react';
import { ModalProvider } from '../../components/hook/ModalContext';
import { Header } from '../../components/elems/Header';
import { Button } from '../../components/elems/Button';
import { TableBuy } from './Table';
import { BuysModal } from './modal/Base';

export const DataTransactions = () => {
    return (
        <>
            <CCard className="mb-4">
                <Header title={'DataTransactions'} />
                <CCardBody>
                    <ModalProvider>
                        <BuysModal />
                        <Button title={'Add Buy'} />
                        <TableBuy />
                    </ModalProvider>
                </CCardBody>
            </CCard>
        </>
    );
};
