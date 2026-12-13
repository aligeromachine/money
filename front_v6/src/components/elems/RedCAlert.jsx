import React from 'react';
import { CAlert, CFormLabel } from '@coreui/react';

export const RedCAlert = ({ title, className }) => {
    return (
        <>
            {title && (
                <CAlert color="danger" className={className}>
                    {title}
                </CAlert>
            )}
        </>
    );
};

export const RedLable = ({ title }) => {
    return <>{title && <CFormLabel className="text-danger">{title}</CFormLabel>}</>;
};
