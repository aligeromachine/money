// project-imports
import { uiData } from './data/uiData';
import chartsMaps from './charts-maps';
import formComponents from './forms';
import other from './other';
import pages from './pages';
import tableRoutes from './tables';
import dashboard from './dashboard';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
    items: [dashboard, uiData, formComponents, tableRoutes, chartsMaps, pages, other],
};

export default menuItems;
