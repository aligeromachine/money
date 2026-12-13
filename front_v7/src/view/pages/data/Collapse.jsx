// react-bootstrap
import Col from 'react-bootstrap/Col';

// project-imports
import AccordionCollapse from 'view/sections/data/basic/collapse/Accordion';
import AccordionFlush from 'view/sections/data/basic/collapse/AccordionFlush';
import BasicCollapse from 'view/sections/data/basic/collapse/BasicCollapse';
import MultipleTargets from 'view/sections/data/basic/collapse/MultipleTargets';

// ==============================|| BASIC - COLLAPSE ||============================== //

export default function CollapsePage() {
    return (
        <>
            <Col sm={12}>
                <BasicCollapse />
            </Col>
            <Col className="mb-3" sm={12}>
                <MultipleTargets />
            </Col>
            <Col sm={12}>
                <AccordionCollapse />
            </Col>
            <Col sm={12}>
                <AccordionFlush />
            </Col>
        </>
    );
}
