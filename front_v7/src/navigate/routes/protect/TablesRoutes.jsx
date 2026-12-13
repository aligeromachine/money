import { lazy } from 'react';

// project-imports
import DashboardLayout from 'view/layout/Dashboard';
import Loadable from 'view/components/Loadable';

// render - bootstrap table pages
const BootstrapTableBasic = Loadable(lazy(() => import('view/pages/table/BasicTable')));

// ==============================|| TABLES ROUTING ||============================== //

const TablesRoutes = [
    {
        path: 'tables',
        children: [{ path: 'bootstrap-table', element: <BootstrapTableBasic /> }],
    },
];

export default TablesRoutes;
