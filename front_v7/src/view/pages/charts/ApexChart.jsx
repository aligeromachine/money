// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import MainCard from 'view/components/MainCard';
import BarChart from 'view/sections/charts/apex-charts/BarChart';
import BarHorizontalChart from 'view/sections/charts/apex-charts/BarHorizontalChart';
import BarHorizontalStackedChart from 'view/sections/charts/apex-charts/BarHorizontalStackedChart';
import BarStackedChart from 'view/sections/charts/apex-charts/BarStackedChart';

// =============================|| CHARTS - APEX CHART ||============================== //

export default function ApexChartPage() {
    return (
        <Row>
            <Col lg={6}>
                <MainCard title="Bar chart">
                    <BarChart />
                </MainCard>
            </Col>
            <Col lg={6}>
                <MainCard title="Bar chart stacked">
                    <BarStackedChart />
                </MainCard>
            </Col>
            <Col lg={6}>
                <MainCard title="Bar chart horizontal">
                    <BarHorizontalChart />
                </MainCard>
            </Col>
            <Col lg={6}>
                <MainCard title="Bar chart horizontal stacked">
                    <BarHorizontalStackedChart />
                </MainCard>
            </Col>
        </Row>
    );
}
