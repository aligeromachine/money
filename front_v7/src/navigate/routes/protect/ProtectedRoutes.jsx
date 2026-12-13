// project-imports
import ChartMapRoutes from './ChartMapRoutes';
import { Trati } from './data/Trati';
import { Product } from './data/Product';
import { Magaz } from './data/Magaz';
import FormsRoutes from './FormsRoutes';
import OtherRoutes from './OtherRoutes';
import { DashBoard } from './DashBoard';
import TablesRoutes from './TablesRoutes';
import ErrorPage from 'view/pages/error/ErrorPage';
import { requireAuth } from 'api/guards';

// project-imports
import DashboardLayout from 'view/layout/Dashboard';
import { Navigate } from 'react-router';

const ProtectedRoutes = {
    path: '/',
    id: 'root', // для useRouteLoaderData('root') и useMatches
    loader: requireAuth, // ← ОДНА проверка на всё приложение
    errorElement: <ErrorPage />,
    element: <DashboardLayout />, // ← ОДИН layout
    children: [
        ...DashBoard,
        ...Trati,
        ...Product,
        ...Magaz,
        ...FormsRoutes,
        ...TablesRoutes,
        ...OtherRoutes,
        ...ChartMapRoutes,
        { index: true, element: <Navigate to="/" replace /> },
    ],
};

export default ProtectedRoutes;
