import { createRoot } from 'react-dom/client';

// styles
import './index.scss';

// project-imports
import App from './App';

const container = document.getElementById('root');
// @ts-ignore
const root = createRoot(container);

// ==============================|| MAIN - REACT DOM RENDER ||============================== //

root.render(<App />);
