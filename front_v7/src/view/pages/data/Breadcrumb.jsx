// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import BreadcrumbBasic from 'view/sections/data/basic/breadcrumb/BreadcrumbBasic';
import BreadcrumbCharacter from 'view/sections/data/basic/breadcrumb/BreadcrumbCharacter';
import BreadcrumbEmbedded from 'view/sections/data/basic/breadcrumb/BreadcrumbEmbedded';
import BreadcrumbIcon from 'view/sections/data/basic/breadcrumb/BreadcrumbIcon';

// ==============================|| BASIC - BREADCRUMB ||============================== //

export default function BreadcrumbPage() {
    return (
        <Row>
            <Col sm={6}>
                <BreadcrumbBasic />
            </Col>
            <Col sm={6}>
                <BreadcrumbIcon />
            </Col>
            <Col sm={6}>
                <BreadcrumbCharacter />
            </Col>
            <Col sm={6}>
                <BreadcrumbEmbedded />
            </Col>
        </Row>
    );
}
