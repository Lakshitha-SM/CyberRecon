import React from 'react';

const RiskScore = ({ score = 0, label = "Unknown Risk" }) => {
    const getColor = (s) => {
        if (s >= 7) return "text-red-500";
        if (s >= 4) return "text-orange-500";
        return "text-cyan-400";
    };

    const getRiskLabel = (s) => {
        if (s >= 7) return "HIGH RISK";
        if (s >= 4) return "MODERATE RISK";
        return "LOW RISK";
    };

    const getStrokeColor = (s) => {
        if (s >= 7) return "#ef4444"; // red-500
        if (s >= 4) return "#f97316"; // orange-500
        return "#22d3ee"; // cyan-400
    };

    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 10) * circumference;

    return (
        <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90 filter drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]">
                    <circle
                        className="text-slate-800"
                        strokeWidth="6"
                        stroke="currentColor"
                        fill="transparent"
                        r={radius}
                        cx="64"
                        cy="64"
                    />
                    <circle
                        className="transition-all duration-1000 ease-out"
                        strokeWidth="6"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        stroke={getStrokeColor(score)}
                        fill="transparent"
                        r={radius}
                        cx="64"
                        cy="64"
                        style={{ filter: `drop-shadow(0 0 5px ${getStrokeColor(score)})` }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-4xl font-black font-mono ${getColor(score)}`}>{score}</span>
                    <span className="text-[10px] text-slate-600 uppercase font-black tracking-tighter mt-[-4px]">RISK_LVL</span>
                </div>
            </div>
            <p className={`mt-4 font-black uppercase tracking-[0.2em] text-[11px] ${getColor(score)} px-3 py-1 bg-slate-950/50 rounded-full border border-white/5`}>
                {label === "Unknown Risk" ? getRiskLabel(score) : label}
            </p>
        </div>
    );
};

export default RiskScore;
