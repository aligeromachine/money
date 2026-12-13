import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';
import AuthLayout from 'view/layout/Auth';
import { requireGuest } from 'api/guards';

// render - login pages
const LoginPage = Loadable(lazy(() => import('view/pages/auth/login/Login')));

// render - register pages
const RegisterPage = Loadable(lazy(() => import('view/pages/auth/register/Register')));

// ==============================|| AUTH PAGES ROUTING ||============================== //

const PublicRoutes = {
    path: '/',
    loader: requireGuest, // залогиненных выкидывает на /
    children: [
        {
            path: '/',
            element: <AuthLayout />,
            children: [
                {
                    path: 'login',
                    element: <LoginPage />,
                },
                {
                    path: 'register',
                    element: <RegisterPage />,
                },
            ],
        },
    ],
};

export default PublicRoutes;
