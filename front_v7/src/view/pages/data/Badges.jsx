// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import BasicBadge from 'view/sections/data/basic/badges/BasicBadge';
import ButtonBadge from 'view/sections/data/basic/badges/ButtonBadge';
import ContextualBadge from 'view/sections/data/basic/badges/ContextualBadge';
import LightBadge from 'view/sections/data/basic/badges/LightBadge';
import PillBadge from 'view/sections/data/basic/badges/PillBadge';

// ==============================|| BASIC - BADGES ||============================== //

export default function BadgesPage() {
    return (
        <Row>
            <Col sm={12}>
                <BasicBadge />
                <ButtonBadge />
                <ContextualBadge />
                <PillBadge />
                <LightBadge />
            </Col>
        </Row>
    );
}
