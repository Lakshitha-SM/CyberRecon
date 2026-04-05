import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const RiskTrendChart = ({ trends = [] }) => {
    const chartData = {
        labels: trends.map((_, i) => `M_${i + 1}`),
        datasets: [
            {
                label: 'RISK_SCORE',
                data: trends,
                fill: true,
                backgroundColor: 'rgba(34, 211, 238, 0.1)',
                borderColor: '#22d3ee',
                borderWidth: 2,
                pointBackgroundColor: '#22d3ee',
                pointBorderColor: '#0f172a',
                pointHoverRadius: 6,
                tension: 0.4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0f172a',
                borderColor: 'rgba(34, 211, 238, 0.2)',
                borderWidth: 1,
                titleFont: { family: 'monospace' },
                bodyFont: { family: 'monospace' }
            }
        },
        scales: {
            y: {
                min: 0,
                max: 10,
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#64748b', font: { size: 9, family: 'monospace' } }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#64748b', font: { size: 9, family: 'monospace' } }
            }
        }
    };

    return (
        <div className="h-48">
            <Line data={chartData} options={options} />
        </div>
    );
};

export default RiskTrendChart;
