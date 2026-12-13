import React from 'react';
import { useState, useEffect } from 'react';
import { CFormSelect } from '@coreui/react';

export const AsyncFormSelect = ({ label, onChange, value, name, request }) => {
    const [options, setOptions] = useState([]);

    useEffect(() => {
        const fetchOptions = async () => {
            const response = await request();
            const reaponseOptions = response.map(item => ({
                value: String(item.id),
                label: item.title,
            }));

            setOptions([{ value: '', label: '-- Выберите --', disabled: true }, ...reaponseOptions]);

            // Автовыбор первой строки — только для пустой формы (Add).
            // В Edit подставлять значение нельзя: затрёт shop/cat загруженной строки.
            if (!value && reaponseOptions.length > 0) {
                const syntheticEvent = {
                    target: {
                        value: reaponseOptions[0].value,
                        name: name,
                    },
                };
                onChange(syntheticEvent);
            }
        };
        fetchOptions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <CFormSelect label={label} value={value} name={name} onChange={onChange} options={options} />;
};
