/** Guard'ы маршрутов: loader'ы вместо старых обёрток
    components/auth (Auth.jsx/Protect.jsx удалены): живость access-токена
    следит сервер — просроченный обновляется по «Token expired»
    в utils/requests.js (postRequestCheck).

    Проверка синхронная: access-токен лежит в localStorage.
    redirect бросается как rejection — роутер уводит без перезагрузки
    страницы. */

import { redirect } from 'react-router';
import { getAccessToken } from '../utils/storage';

/** Защищённая зона: без access-токена — на /login. */
export const requireAuth = () => {
    if (!getAccessToken()) throw redirect('/login');
    return null;
};

/** Публичная зона: залогиненного на login/register/404/500 не пускаем. */
export const requireGuest = () => {
    if (getAccessToken()) throw redirect('/');
    return null;
};
