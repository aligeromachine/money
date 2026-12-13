import PropTypes from 'prop-types';
// react-bootstrap
import ProgressBar from 'react-bootstrap/ProgressBar';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import MainCard from 'view/components/MainCard';

// ==============================|| SOCIAL STATS CARD ||============================== //

export default function SocialStatsCard({ icon, count, percentage, color, stats }) {
    return (
        <MainCard content={false}>
            <MainCard className="card-social mb-0 border-bottom shadow-none">
                <Row className="align-items-center ">
                    <Col xs="auto">
                        <i className={`${icon} f-36`} />
                    </Col>
                    <Col className="text-end">
                        <h3>{count}</h3>
                        <h5 className={`${color} mb-0`}>
                            {percentage} <span className="text-muted">Total Likes</span>
                        </h5>
                    </Col>
                </Row>
            </MainCard>
            <ProgressBar now={100} variant={'warning'} />
        </MainCard>
    );
}

SocialStatsCard.propTypes = {
    icon: PropTypes.string,
    count: PropTypes.string,
    percentage: PropTypes.string,
    color: PropTypes.string,
    stats: PropTypes.array,
};
