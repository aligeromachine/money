import { createBrowserRouter, Navigate } from 'react-router';

// project-imports
import PublicRoutes from './public/PublicRoutes';
import ProtectedRoutes from './protect/ProtectedRoutes';

const basename = import.meta.env.DEV ? '/static/' : '/';
// const basename = (import.meta.env.DEV ? '/static/' : '/').replace(/\/+$/, '') || '/';
const routes = [
    PublicRoutes, // /login, /register — своя loader: requireGuest
    ProtectedRoutes, // всё под одним requireAuth + DashboardLayout
    { path: '/logout', element: null },
    { path: '*', element: <Navigate to="/" replace /> }, // 404 → home
];

export const router = createBrowserRouter(routes, { basename });
