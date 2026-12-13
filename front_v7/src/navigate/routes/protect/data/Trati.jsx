import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';
import { Navigate } from 'react-router';

// render - basic component pages
const TratiOperation = Loadable(lazy(() => import('view/pages/data/trati/Operations')));
const BasicBadges = Loadable(lazy(() => import('view/pages/data/Badges')));

// ==============================|| COMPONENT ROUTING ||============================== //

export const Trati = [
    {
        path: 'trati',
        children: [
            { path: 'operations', element: <TratiOperation /> },
            { path: 'searcher', element: <BasicBadges /> },
            { index: true, element: <Navigate to="/trati/operations" replace /> },
        ],
    },
];
