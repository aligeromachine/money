import { lazy } from 'react';

// project-imports
import Loadable from 'view/components/Loadable';

// render - forms element pages
const FormBasic = Loadable(lazy(() => import('view/pages/forms/form-element/FormBasic')));

// ==============================|| FORMS ROUTING ||============================== //

const FormsRoutes = [
    {
        path: 'forms',
        children: [{ path: 'form-elements', element: <FormBasic /> }],
    },
];

export default FormsRoutes;
