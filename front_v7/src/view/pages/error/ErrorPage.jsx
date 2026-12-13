// src/views/error/ErrorPage.jsx

import { useRouteError, isRouteErrorResponse, Link } from 'react-router';

export default function ErrorPage() {
    const error = useRouteError();

    if (isRouteErrorResponse(error)) {
        return (
            <div style={{ padding: 40 }}>
                <h1>{error.status}</h1>
                <p>{error.statusText || 'Что-то пошло не так'}</p>
                <Link to="/">На главную</Link>
            </div>
        );
    }

    return (
        <div style={{ padding: 40 }}>
            <h1>Ошибка</h1>
            <pre>{error?.message}</pre>
            <Link to="/">На главную</Link>
        </div>
    );
}
