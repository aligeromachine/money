import React, { useState, useEffect, useRef } from 'react';
import { CButton, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle, CFormInput, CFormSelect, CCol, CForm } from '@coreui/react';
import { RedCAlert, RedLable } from '../../../components/elems/RedCAlert';
import { AsyncFormSelect } from '../../../components/form/Select';
import { getShopOptions } from '../../../services/shop/query';
import { getCatalogOptions } from '../../../services/catalog/query';
import { getProdOptions } from '../../../services/products/query';
import { DatePicElem } from '../../../components/datetimepiker/BigDatepicker';

export const BuysContent = ({ visible, onClose, formData, onChange, validate, repErr, onAdd, isEdit }) => {
    const [secondaryOptions, setSecondaryOptions] = useState([]);
    // предыдущий каталог: отличаем первый рендер (Edit: prod валиден)
    // от смены каталога пользователем (prod больше не принадлежит новому)
    const prevCatRef = useRef(undefined);

    // закрытие модалки = новая сессия: прошлый каталог не должен
    // триггерить сброс prod при следующем открытии другой записи
    useEffect(() => {
        if (!visible) prevCatRef.current = undefined;
    }, [visible]);

    useEffect(() => {
        if (!formData.cat) {
            setSecondaryOptions([]);
            prevCatRef.current = formData.cat;
            return;
        }

        // защита от гонки: ответ по старому каталогу не должен затирать новый
        let actual = true;

        const fetchOptions = async () => {
            const data = await getProdOptions(formData.cat);
            if (!actual) return;

            const listOptions = data.map(item => ({
                value: item.id,
                label: item.title,
            }));

            const newItems = [{ value: '', label: '-- Выберите --', disabled: true }];

            setSecondaryOptions([...newItems, ...listOptions]);

            if (prevCatRef.current !== undefined && prevCatRef.current !== formData.cat) {
                // сброс через штатный onChange — прямая мутация formData
                // не даёт ре-рендера и ломает контракт React
                onChange({ target: { name: 'prod', value: '' } });
            }
            prevCatRef.current = formData.cat;
        };

        fetchOptions();

        return () => {
            actual = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.cat]);

    return (
        <CModal size="lg" visible={visible} onClose={onClose}>
            <CModalHeader>
                <CModalTitle>Buys Data</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <CForm className="row g-3">
                    <CCol xs={12}>
                        <DatePicElem onChange={onChange} value={formData.created} name={'created'} />
                    </CCol>
                    <CCol xs={12}>
                        <AsyncFormSelect label={'Shop'} onChange={onChange} value={formData.shop || ''} name={'shop'} request={getShopOptions} />
                        <RedLable title={validate.shop} />
                    </CCol>
                    <CCol xs={12}>
                        <AsyncFormSelect label={'Catalog'} onChange={onChange} value={formData.cat || ''} name={'cat'} request={getCatalogOptions} />
                        <RedLable title={validate.cat} />
                    </CCol>
                    <CCol xs={12}>
                        <CFormSelect label="Products" value={formData.prod || ''} name={'prod'} onChange={onChange} options={secondaryOptions} />
                        <RedLable title={validate.prod} />
                    </CCol>
                    <CCol xs={12}>
                        <CFormInput label="Title" placeholder="5 ed" onChange={onChange} value={formData.title || ''} name={'title'} />
                        <RedLable title={validate.title} />
                    </CCol>
                    <CCol xs={12}>
                        <CFormInput label="Amount" placeholder="125.2" onChange={onChange} value={formData.amount || ''} name={'amount'} />
                        <RedLable title={validate.amount} />
                    </CCol>
                </CForm>
                <RedCAlert title={repErr} />
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={onClose}>
                    Close
                </CButton>
                <CButton color="primary" onClick={onAdd}>
                    Save changes
                </CButton>
            </CModalFooter>
        </CModal>
    );
};
