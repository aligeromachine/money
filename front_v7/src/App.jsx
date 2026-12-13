import { RouterProvider } from 'react-router';
import { Provider } from 'react-redux';

// project-imports
import { router } from 'navigate/routes';
import { store } from 'service/store';

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

function App() {
    return (
        <Provider store={store}>
            <RouterProvider router={router} />
        </Provider>
    );
}

export default App;
