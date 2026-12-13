// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import Blockquotes from 'view/sections/data/basic/typography/Blockquotes';
import ContextualTextColors from 'view/sections/data/basic/typography/ContextualTextColors';
import DisplayHeading from 'view/sections/data/basic/typography/DisplayHeadings';
import Heading from 'view/sections/data/basic/typography/Heading';
import HorizontalDescription from 'view/sections/data/basic/typography/HorizontalDescription';
import InlineTextElement from 'view/sections/data/basic/typography/InlineTextElement';
import Ordered from 'view/sections/data/basic/typography/Ordered';
import Unordered from 'view/sections/data/basic/typography/Unordered';
import Unstyled from 'view/sections/data/basic/typography/Unstyled';

// ==============================|| BASIC - TYPOGRAPHY ||============================== //

export default function TypographyPage() {
    return (
        <Row>
            <Col xs={12}>
                <Heading />
            </Col>
            <Col xs={12}>
                <DisplayHeading />
            </Col>
            <Col xs={12} md={6}>
                <InlineTextElement />
            </Col>
            <Col xs={12} md={6}>
                <ContextualTextColors />
            </Col>
            <Col md={6} lg={4}>
                <Unordered />
            </Col>
            <Col md={6} lg={4}>
                <Ordered />
            </Col>
            <Col md={6} lg={4}>
                <Unstyled />
            </Col>
            <Col xs={12} md={6}>
                <Blockquotes />
            </Col>
            <Col xs={12} md={6}>
                <HorizontalDescription />
            </Col>
        </Row>
    );
}
