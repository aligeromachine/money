import React from 'react';
import Chart from 'react-apexcharts';
import { CCard, CCardBody, CCardHeader } from '@coreui/react';

// подписи оси Y короткими («2,7 млн»), тултип — полными («2 712 826»)
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

const LineChart = ({ years }) => {
    const sorted = [...years].sort((a, b) => a.dt - b.dt);

    // верх шкалы — первое целое над пиком кривой: шаг равен порядку величины
    // (для сумм в миллионах — 1 млн), сейчас пик ~6,7 млн → шкала до 7 млн
    const peak = Math.max(0, ...sorted.map(it => Math.max(it.profit ?? 0, it.buy ?? 0, it.capital ?? 0)));
    const step = 10 ** Math.floor(Math.log10(peak || 1));
    const ticks = Math.ceil(peak / step);

    const options = {
        chart: {
            id: 'styled-chart',
            toolbar: {
                show: false,
            },
            fontFamily: 'inherit',
        },
        colors: ['#00E396', '#FF4560', '#008FFB'], // Доход — зелёный, Траты — красный, Капитализация — синий
        theme: {
            mode: 'light',
            palette: 'palette1',
        },
        stroke: {
            curve: 'smooth',
            width: 2.5,
        },
        markers: {
            size: 0,
            hover: {
                size: 5,
            },
        },
        dataLabels: {
            enabled: false,
        },
        legend: {
            position: 'top',
            horizontalAlign: 'center',
            fontSize: '13px',
            markers: {
                size: 5,
            },
        },
        grid: {
            borderColor: '#e9ecef', // «линейка»: горизонтальная сетка
            strokeDashArray: 4,
            padding: {
                left: 8,
                right: 8,
            },
            xaxis: {
                lines: {
                    show: false,
                },
            },
            yaxis: {
                lines: {
                    show: true,
                },
            },
        },
        xaxis: {
            categories: sorted.map(it => it.dt),
            tickAmount: Math.min(sorted.length, 14),
            axisBorder: {
                show: true,
                color: '#d0d4d9',
            },
            axisTicks: {
                show: true,
                color: '#d0d4d9',
            },
            labels: {
                rotate: 0,
                hideOverlappingLabels: true,
                style: {
                    fontSize: '12px',
                },
            },
            tooltip: {
                enabled: false,
            },
        },
        yaxis: {
            min: 0,
            max: peak ? ticks * step : undefined,
            tickAmount: peak ? ticks : 6,
            axisBorder: {
                show: false,
            },
            axisTicks: {
                show: false,
            },
            labels: {
                style: {
                    fontSize: '12px',
                },
                formatter: val => (val === 0 || val ? compact.format(val) : ''),
            },
        },
        tooltip: {
            theme: 'light',
            y: {
                formatter: val => full.format(val),
            },
        },
    };

    const series = [
        {
            name: 'Доход',
            data: sorted.map(it => it.profit),
        },
        {
            name: 'Траты',
            data: sorted.map(it => it.buy),
        },
        {
            name: 'Капитализация',
            data: sorted.map(it => it.capital),
        },
    ];

    return (
        <div className="app">
            <div className="row">
                <div className="mixed-chart">
                    <Chart options={options} series={series} type="line" width="100%" height="450" />
                </div>
            </div>
        </div>
    );
};

export const WdChart = ({ years = [] }) => {
    return (
        <CCard className="mb-4">
            <CCardHeader>{'График'}</CCardHeader>
            <CCardBody>
                <LineChart years={years} />
            </CCardBody>
        </CCard>
    );
};
