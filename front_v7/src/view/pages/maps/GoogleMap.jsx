// react bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import BasicGMap from 'view/sections/maps/google-maps/BasicMap';

// ===============================|| MAPS - GOOGLE MAP ||============================== //

export default function GoogleMapPage() {
    return (
        <Row>
            <Col sm={12}>
                <BasicGMap />
            </Col>
        </Row>
    );
}
