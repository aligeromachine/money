import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';

// render - dashboard pages
const DefaultPages = Loadable(lazy(() => import('view/pages/dashboard/Default')));

// ==============================|| NAVIGATION ROUTING ||============================== //

export const DashBoard = [{ index: true, path: '/', element: <DefaultPages /> }];
