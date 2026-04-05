import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const DeviceTypeChart = ({ data = { Router: 0, Laptop: 0, Mobile: 0, IoT: 0, Unknown: 0 } }) => {
    const chartData = {
        labels: Object.keys(data),
        datasets: [
            {
                label: 'Nodes Detected',
                data: Object.values(data),
                backgroundColor: 'rgba(34, 211, 238, 0.4)',
                borderColor: '#22d3ee',
                borderWidth: 1,
                borderRadius: 4,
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
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#64748b', font: { size: 9, family: 'monospace' }, stepSize: 1 }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#64748b', font: { size: 9, family: 'monospace' } }
            }
        }
    };

    return (
        <div className="h-48">
            <Bar data={chartData} options={options} />
        </div>
    );
};

export default DeviceTypeChart;
