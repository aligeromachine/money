import { Link } from 'react-router';

// react-bootstrap
import Image from 'react-bootstrap/Image';

// assets
import logo from 'assets/images/logo-white.svg';
const APP_DEFAULT_PATH = '/dashboard/default';

export const DrawerHeader = () => {
    return (
        <div className="m-header">
            <Link to={APP_DEFAULT_PATH} className="b-brand text-primary">
                <Image src={logo} fluid className="logo logo-lg" alt="logo" />
            </Link>
        </div>
    );
};
