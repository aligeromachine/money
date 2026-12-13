// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import ChecksRadios from 'view/sections/data/form-element/CheckRadio';
import CustomForms from 'view/sections/data/form-element/CustomForms';
import DataList from 'view/sections/data/form-element/DataList';
import FormControls from 'view/sections/data/form-element/FormControls';
import FormControlState from 'view/sections/data/form-element/FormControlState';
import FormGrid from 'view/sections/data/form-element/FormGrid';
import HorizontalForm from 'view/sections/data/form-element/HorizontalForm';
import InlineForm from 'view/sections/data/form-element/InlineForm';
import InputGroup from 'view/sections/data/form-element/InputGroup';
import Picker from 'view/sections/data/form-element/Picker';
import Sizing from 'view/sections/data/form-element/Sizing';
import SupportedElements from 'view/sections/data/form-element/SupportedElements';
import Tooltips from 'view/sections/data/form-element/Tooltips';
import ValidationForm from 'view/sections/data/form-element/ValidationForm';

// =============================|| FORM ELEMENT - BASIC ||============================== //

export default function FormBasic() {
    return (
        <Row>
            <Col xs={12}>
                <FormControls />
                <Sizing />
                <Picker />
                <DataList />
                <FormControlState />
                <InlineForm />
                <FormGrid />
                <HorizontalForm />
                <ValidationForm />
                <SupportedElements />
                <Tooltips />
                <ChecksRadios />
                <InputGroup />
                <CustomForms />
            </Col>
        </Row>
    );
}
