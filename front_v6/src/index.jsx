import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router';
import 'core-js';

import { store } from './services/store';
import { router } from './navigate';

import './scss/style.scss';
import './scss/JsonTextarea.css';

createRoot(document.getElementById('root')).render(
    <Provider store={store}>
        <RouterProvider router={router} />
    </Provider>
);
