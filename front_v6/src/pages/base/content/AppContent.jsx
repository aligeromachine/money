import React from 'react';
import { Outlet, useNavigation } from 'react-router';
import { CContainer, CSpinner } from '@coreui/react';

export const AppContent = React.memo(() => {
    // route lazy (navigate/index.jsx): чанк страницы грузится при переходе —
    // на это время показываем спиннер вместо содержимого
    const navigation = useNavigation();

    return (
        <CContainer className="px-4" fluid>
            {navigation.state === 'idle' ? (
                <Outlet />
            ) : (
                <div className="pt-3 text-center">
                    <CSpinner color="secondary" />
                </div>
            )}
        </CContainer>
    );
});
