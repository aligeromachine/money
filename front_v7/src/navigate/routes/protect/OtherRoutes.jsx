import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';
import DashboardLayout from 'view/layout/Dashboard';

// render - other pages
const OtherSamplePage = Loadable(lazy(() => import('view/pages/SamplePage')));

// ==============================|| OTHER ROUTING ||============================== //

const OtherRoutes = [
    {
        path: 'other',
        children: [{ path: 'sample-page', element: <OtherSamplePage /> }],
    },
];

export default OtherRoutes;
