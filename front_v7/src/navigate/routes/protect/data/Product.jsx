import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';
import { Navigate } from 'react-router';

// render - basic component pages
const BasicButton = Loadable(lazy(() => import('view/pages/data/Button')));
const BasicBadges = Loadable(lazy(() => import('view/pages/data/Badges')));
const BasicBreadcrumb = Loadable(lazy(() => import('view/pages/data/Breadcrumb')));
const BasicCollapse = Loadable(lazy(() => import('view/pages/data/Collapse')));
const BasicTabsPills = Loadable(lazy(() => import('view/pages/data/TabsPills')));
const BasicTypography = Loadable(lazy(() => import('view/pages/data/Typography')));

// ==============================|| COMPONENT ROUTING ||============================== //

export const Product = [
    {
        path: 'product',
        children: [
            { path: 'buttons', element: <BasicButton /> },
            { path: 'badges', element: <BasicBadges /> },
            { path: 'breadcrumb', element: <BasicBreadcrumb /> },
            { path: 'collapse', element: <BasicCollapse /> },
            { path: 'tabs-pills', element: <BasicTabsPills /> },
            { path: 'typography', element: <BasicTypography /> },
            { index: true, element: <Navigate to="/product/buttons" replace /> },
        ],
    },
];
