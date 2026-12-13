// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import BasicButtonGroup from 'view/sections/data/basic/button/BasicButtonGroup';
import ButtonIcon from 'view/sections/data/basic/button/ButtonIcon';
import CheckboxButton from 'view/sections/data/basic/button/CheckboxButton';
import DefaultButton from 'view/sections/data/basic/button/DefaultButton';
import DisabledButton from 'view/sections/data/basic/button/DisabledButton';
import IconWithButton from 'view/sections/data/basic/button/IconWithButton';
import LargeButton from 'view/sections/data/basic/button/LargeButton';
import LightButton from 'view/sections/data/basic/button/LightButton';
import LinkButton from 'view/sections/data/basic/button/LinkButton';
import MixedStyleButton from 'view/sections/data/basic/button/MixedStyleButton';
import NestingButton from 'view/sections/data/basic/button/NestingButton';
import OutLineButton from 'view/sections/data/basic/button/OutLineButton';
import OutLineIconButton from 'view/sections/data/basic/button/OutLineIconButton';
import OutlineStyleButton from 'view/sections/data/basic/button/OutlineStyleButton';
import RadioButton from 'view/sections/data/basic/button/RadioButton';
import ShadowButton from 'view/sections/data/basic/button/ShadowButton';
import SmallButton from 'view/sections/data/basic/button/SmallButton';
import ToolbarButton from 'view/sections/data/basic/button/ToolbarButton';
import ToolbarInputButton from 'view/sections/data/basic/button/ToolbarInputButton';
import ToolbarSizeButton from 'view/sections/data/basic/button/ToolbarSizeButton';
import VerticalButton from 'view/sections/data/basic/button/VerticalButton';

// ==============================|| BASIC - BUTTON ||============================== //

export default function ButtonPage() {
    return (
        <>
            <Row className="btn-page">
                <Col sm={6}>
                    <DefaultButton />
                </Col>
                <Col sm={6}>
                    <LightButton />
                </Col>
            </Row>
            <Col>
                <LinkButton />
            </Col>
            <Col>
                <OutLineButton />
            </Col>
            <Col>
                <DisabledButton />
            </Col>
            <Col>
                <ShadowButton />
            </Col>
            <Row>
                <Col className="col-sm-6">
                    <LargeButton />
                </Col>
                <Col className="col-sm-6">
                    <SmallButton />
                </Col>
            </Row>
            <Row>
                <Col sm={6}>
                    <IconWithButton />
                </Col>
                <Col sm={6}>
                    <OutLineIconButton />
                </Col>
            </Row>
            <Col xs={12}>
                <ButtonIcon />
            </Col>
            <Row>
                <Col md={6}>
                    <BasicButtonGroup />
                </Col>
                <Col md={6}>
                    <ToolbarButton />
                </Col>
            </Row>
            <Col md={12}>
                <ToolbarInputButton />
            </Col>
            <Col md={12}>
                <ToolbarSizeButton />
            </Col>
            <Row>
                <Col md={6}>
                    <NestingButton />
                </Col>
                <Col md={6}>
                    <VerticalButton />
                </Col>
            </Row>
            <Row>
                <Col md={6}>
                    <MixedStyleButton />
                </Col>
                <Col md={6}>
                    <OutlineStyleButton />
                </Col>
            </Row>
            <Row>
                <Col md={6}>
                    <CheckboxButton />
                </Col>
                <Col md={6}>
                    <RadioButton />
                </Col>
            </Row>
        </>
    );
}
