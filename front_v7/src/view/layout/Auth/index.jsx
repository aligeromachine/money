import { Suspense } from 'react';
import { Outlet } from 'react-router';

// project-imports
import Loader from 'view/components/Loader';

// ==============================|| LAYOUT - AUTH ||============================== //

export default function AuthLayout() {
    return (
        <Suspense fallback={<Loader />}>
            <Outlet />
        </Suspense>
    );
}
