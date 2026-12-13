import { useRouteError } from 'react-router';

/** Экран ошибки маршрута: сбой рендера страницы. Своих лоадеров у
    маршрутов нет (данные тянут thunks внутри views), поэтому
    «Повторить» — перезагрузка страницы. */
export default function RouteError() {
    const error = useRouteError();
    const message = error instanceof Error ? error.message : String(error);

    return (
        <div className="bg-body-tertiary min-vh-100 d-flex flex-column justify-content-center align-items-center">
            <h2>Не удалось открыть страницу</h2>
            <p className="text-body-secondary">{message}</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Повторить
            </button>
        </div>
    );
}
