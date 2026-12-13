import { lazy } from 'react';

// project-imports
import DashboardLayout from 'view/layout/Dashboard';
import Loadable from 'view/components/Loadable';

// render - chart pages
const ApexChart = Loadable(lazy(() => import('view/pages/charts/ApexChart')));

// render - map pages
const GoogleMaps = Loadable(lazy(() => import('view/pages/maps/GoogleMap')));

// ==============================|| CHART & MAP ROUTING ||============================== //

const ChartMapRoutes = [
    {
        path: 'charts',
        children: [{ path: 'apex-chart', element: <ApexChart /> }],
    },
    {
        path: 'map',
        children: [{ path: 'google-map', element: <GoogleMaps /> }],
    },
];

export default ChartMapRoutes;
