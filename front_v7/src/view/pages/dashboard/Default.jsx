// react-bootstrap
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

// project-imports
import SalesPerformanceCard from 'view/components/dashboard/SalesPerformanceCard';
import SocialStatsCard from 'view/components/dashboard/SocialStatsCard';
import { RatingCard, RecentUsersCard } from 'view/sections/dashboard/default';

const salesPerformanceData = [
    { title: 'Daily Sales', icon: 'ph ph-arrow-up text-success', amount: '$ 249.95', progress: { now: 67, className: 'bg-brand-color-1' } },
    {
        title: 'Monthly Sales',
        icon: 'ph ph-arrow-down text-danger',
        amount: '$ 2,942.32',
        progress: { now: 36, className: 'bg-brand-color-2' },
    },
    { title: 'Yearly Sales', icon: 'ph ph-arrow-up text-success', amount: '$ 8,638.32', progress: { now: 80, className: 'bg-brand-color-1' } },
    {
        title: 'Monthly Sales',
        icon: 'ph ph-arrow-down text-danger',
        amount: '$ 2,942.32',
        progress: { now: 36, className: 'bg-brand-color-2' },
    },
];

const socialStatsData = [
    {
        icon: 'ti ti-brand-facebook-filled text-primary',
        count: '12,281',
        percentage: '+7.2%',
        color: 'text-success',
        stats: [
            {
                label: 'Target',
                value: '35,098',
                progress: {
                    now: 60,
                    className: 'bg-brand-color-1',
                },
            },
            {
                label: 'Duration',
                value: '3,539',
                progress: {
                    now: 45,
                    className: 'bg-brand-color-2',
                },
            },
        ],
    },
    {
        icon: 'ti ti-brand-twitter-filled text-info',
        count: '11,200',
        percentage: '+6.2%',
        color: 'text-primary',
        stats: [
            {
                label: 'Target',
                value: '34,185',
                progress: {
                    now: 40,
                    className: 'bg-success',
                },
            },
            {
                label: 'Duration',
                value: '4,567',
                progress: {
                    now: 70,
                },
            },
        ],
    },
    {
        icon: 'ti ti-brand-google-filled text-danger',
        count: '10,500',
        percentage: '+5.9%',
        color: 'text-primary',
        stats: [
            {
                label: 'Target',
                value: '25,998',
                progress: {
                    now: 80,
                    className: 'bg-brand-color-1',
                },
            },
            {
                label: 'Duration',
                value: '7,753',
                progress: {
                    now: 50,
                    className: 'bg-brand-color-2',
                },
            },
        ],
    },
    {
        icon: 'ti ti-brand-twitter-filled text-info',
        count: '11,200',
        percentage: '+6.2%',
        color: 'text-primary',
        stats: [
            {
                label: 'Target',
                value: '34,185',
                progress: {
                    now: 40,
                    className: 'bg-success',
                },
            },
            {
                label: 'Duration',
                value: '4,567',
                progress: {
                    now: 70,
                },
            },
        ],
    },
];

const categoryBudgets = [
    {
        icon: 'ph ph-shopping-cart text-danger',
        count: '₽ 28 400',
        percentage: '81%',
        color: 'text-danger',
        stats: [
            { label: 'Бюджет', value: '₽ 35 000', progress: { now: 81, className: 'bg-brand-color-1' } },
            { label: 'Остаток', value: '₽ 6 600', progress: { now: 19, className: 'bg-brand-color-2' } },
        ],
    },
    {
        icon: 'ph ph-car text-primary',
        count: '₽ 15 200',
        percentage: '63%',
        color: 'text-success',
        stats: [
            { label: 'Бюджет', value: '₽ 24 000', progress: { now: 63, className: 'bg-brand-color-1' } },
            { label: 'Остаток', value: '₽ 8 800', progress: { now: 37, className: 'bg-brand-color-2' } },
        ],
    },
    {
        icon: 'ph ph-game-controller text-warning',
        count: '₽ 11 800',
        percentage: '98%',
        color: 'text-warning',
        stats: [
            { label: 'Бюджет', value: '₽ 12 000', progress: { now: 98, className: 'bg-brand-color-1' } },
            { label: 'Остаток', value: '₽ 200', progress: { now: 2, className: 'bg-brand-color-2' } },
        ],
    },
    {
        icon: 'ph ph-house text-success',
        count: '₽ 9 600',
        percentage: '48%',
        color: 'text-success',
        stats: [
            { label: 'Бюджет', value: '₽ 20 000', progress: { now: 48, className: 'bg-brand-color-1' } },
            { label: 'Остаток', value: '₽ 10 400', progress: { now: 52, className: 'bg-brand-color-2' } },
        ],
    },
];

export default function DefaultPage() {
    return (
        <Row>
            {categoryBudgets.map((item, index) => (
                <Col key={index} md={6} xl={3}>
                    <SocialStatsCard {...item} />
                </Col>
            ))}
            {socialStatsData.map((item, index) => (
                <Col key={index} md={6} xl={3}>
                    <SocialStatsCard {...item} />
                </Col>
            ))}
            {salesPerformanceData.map((item, index) => (
                <Col key={index} md={6} xl={3}>
                    <SalesPerformanceCard {...item} />
                </Col>
            ))}

            {/* row - 4 */}
            <Col md={6} xl={4}>
                <RatingCard />
            </Col>
            <Col md={6} xl={8}>
                <RecentUsersCard />
            </Col>
        </Row>
    );
}
