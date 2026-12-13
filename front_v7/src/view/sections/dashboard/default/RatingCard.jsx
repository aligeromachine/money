// react-bootstrap
import Col from 'react-bootstrap/Col';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Row from 'react-bootstrap/Row';

// project-imports
import MainCard from 'view/components/MainCard';

const ratings = [
    { stars: 5, count: 384, progress: 70 },
    { stars: 4, count: 145, progress: 35 },
    { stars: 3, count: 24, progress: 25 },
    { stars: 2, count: 1, progress: 10 },
    { stars: 1, count: 0, progress: 0 },
];

// ===============================|| DEFAULT - RATING CARD ||============================== //

export default function RatingCard() {
    return (
        <MainCard title="Rating">
            {ratings.map(rating => (
                <Row key={rating.stars}>
                    <Col xl={12}>
                        <h6 className="align-items-center float-start d-flex align-items-center gap-1">
                            <i className="ti ti-star-filled f-10 text-warning" />
                            {rating.stars}
                        </h6>
                        <h6 className="align-items-center float-end">{rating.count}</h6>
                        <ProgressBar className="m-t-30 m-b-20" variant="brand-color-1" now={rating.progress} />
                    </Col>
                </Row>
            ))}
        </MainCard>
    );
}
