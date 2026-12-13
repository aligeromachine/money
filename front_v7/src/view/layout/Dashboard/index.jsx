import { Outlet } from 'react-router';

// project-imports
import Drawer from './Drawer';
import Footer from './Footer';
import Header from './Header';
import NavigationScroll from 'view/components/NavigationScroll';

// ==============================|| MAIN LAYOUT ||============================== //

export default function MainLayout() {
    return (
        <>
            <Drawer />
            <Header />
            <div className="pc-container">
                <div className="pc-content">
                    <NavigationScroll>
                        <Outlet />
                    </NavigationScroll>
                </div>
            </div>
            <Footer />
        </>
    );
}
