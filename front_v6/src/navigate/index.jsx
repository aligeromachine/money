/** Маршруты SPA: React Router v7, library mode — createBrowserRouter без SSR.

    Публичная зона: login, register, 404, 500 (loader requireGuest).
    Защищённая: каркас CoreUI (Base) + страницы из views; requireAuth в
    loader родителя закрывает все вложенные маршруты разом. Собранный SPA
    раздаёт Django: index.html на «/» и catch-all вне api/media/static
    (service/urls.py) — прямые ссылки и перезагрузка работают.

    Страницы views грузятся по одной (route lazy): старый barrel
    views/index.js стягивал все страницы в один чанк, отменяя
    code splitting. Неизвестный маршрут — 404 внутри каркаса. */

import { createBrowserRouter, Navigate } from 'react-router';
import { requireAuth, requireGuest } from './guards';
import RouteError from './RouteError';
import { Base } from '../pages/base/Base';
import { Login } from '../pages/login/Login';
import { Register } from '../pages/register/Register';
import { Page404 } from '../pages/page404/Page404';
import { Page500 } from '../pages/page500/Page500';

// route lazy: чанк страницы грузится при первом переходе на неё
const view = (importFn, exportName) => ({
    lazy: async () => ({ Component: (await importFn())[exportName] }),
    ErrorBoundary: RouteError,
});

export const router = createBrowserRouter([
    // публичная зона: каркаса нет, залогиненного requireGuest уводит на «/»
    { path: 'login', loader: requireGuest, Component: Login, ErrorBoundary: RouteError },
    { path: 'register', loader: requireGuest, Component: Register, ErrorBoundary: RouteError },
    { path: '404', loader: requireGuest, Component: Page404, ErrorBoundary: RouteError },
    { path: '500', loader: requireGuest, Component: Page500, ErrorBoundary: RouteError },

    // защищённая зона: requireAuth в loader родителя — на все страницы разом
    {
        path: '/',
        loader: requireAuth,
        Component: Base,
        ErrorBoundary: RouteError,
        children: [
            { index: true, element: <Navigate to="/dashboard" replace /> },
            { path: 'dashboard', ...view(() => import('../views/dashboard/Dashboard'), 'Dashboard') },
            { path: 'buy', ...view(() => import('../views/buy/Buy'), 'DataTransactions') },
            { path: 'products', ...view(() => import('../views/products/Products'), 'DataProducts') },
            { path: 'profit', ...view(() => import('../views/profit/Profit'), 'DataProfit') },
            { path: 'cards', ...view(() => import('../views/cards/Cards'), 'DataCards') },
            { path: 'shop', ...view(() => import('../views/shop/Shop'), 'DataShop') },
            { path: 'logger', ...view(() => import('../views/logger/Logger'), 'Logger') },
            { path: 'search', ...view(() => import('../views/search/Search'), 'Search') },
            { path: '*', Component: Page404 },
        ],
    },
]);
