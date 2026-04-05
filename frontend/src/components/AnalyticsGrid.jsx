import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, TrendingUp, ShieldCheck, Activity, Search } from 'lucide-react';
import VulnerabilityChart from './VulnerabilityChart';
import RiskTrendChart from './RiskTrendChart';
import DeviceTypeChart from './DeviceTypeChart';
import { scannerAPI } from '../services/api';
import axios from 'axios';

const devTypeMap = {
    80: 'Laptop', 443: 'Laptop', 22: 'Laptop',
    21: 'IoT', 23: 'IoT', 8080: 'Mobile',
    110: 'Unknown', 143: 'Unknown', 3306: 'IoT'
};

const AnalyticsGrid = ({ isScanning, scanData }) => {
    // Historical trends (from DB, refreshed on each new scan complete)
    const [historicalTrends, setHistoricalTrends] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);

    // Fetch history on mount and whenever scan data changes (non-simulated)
    useEffect(() => {
        const fetchHistory = async () => {
            setLoadingHistory(true);
            try {
                const { data: scans } = await scannerAPI.getRecentScans();
                if (scans && scans.length > 0) {
                    const trends = scans.slice(0, 7).reverse().map(s => parseFloat(s.riskScore) || 0);
                    setHistoricalTrends(trends);
                }
            } catch (err) {
                console.error('Failed to fetch scan history:', err);
            } finally {
                setLoadingHistory(false);
            }
        };
        fetchHistory();
    }, [scanData?.target]);   // re-fetch when a new target is scanned

    // ── Derive chart-ready data from scanData prop ──────────────────────────

    const vulnData = useMemo(() => {
        if (!scanData) return { high: 0, medium: 0, low: 0 };
        const vulns = scanData.vulnerabilities || scanData.results?.vulnerabilities || [];
        return {
            high: vulns.filter(v => v.severity === 'HIGH' || v.severity === 'CRITICAL').length,
            medium: vulns.filter(v => v.severity === 'MEDIUM').length,
            low: vulns.filter(v => v.severity === 'LOW').length,
        };
    }, [scanData]);

    const riskTrendData = useMemo(() => {
        // For simulated data, build a locally generated trend
        if (scanData?.isSimulated) {
            const score = parseFloat(scanData.riskScore) || 5;
            return [
                +(score * 0.4).toFixed(1),
                +(score * 0.6).toFixed(1),
                +(score * 0.8).toFixed(1),
                +(score * 0.95).toFixed(1),
                +score.toFixed(1)
            ];
        }
        // Prefer fresh historical trends from DB
        if (historicalTrends.length > 0) return historicalTrends;
        return [];
    }, [scanData, historicalTrends]);

    const deviceData = useMemo(() => {
        const base = { Router: 0, Laptop: 0, Mobile: 0, IoT: 0, Unknown: 0 };
        const ports = scanData?.results?.openPorts || scanData?.openPorts || [];
        ports.forEach(p => {
            const type = devTypeMap[p.port] || 'Unknown';
            base[type] = (base[type] || 0) + 1;
        });
        return base;
    }, [scanData]);

    // Show loading overlay only during scanning AND before any simulated data arrives
    const showLoading = isScanning && !scanData;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* ── Threat Distribution ── */}
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 shadow-xl relative overflow-hidden group min-h-[250px] flex flex-col">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <ShieldCheck size={64} className="text-cyan-500" />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 flex items-center gap-2">
                    <Activity size={12} className="text-cyan-400" />
                    Threat_Distribution
                    {scanData?.isSimulated && (
                        <span className="ml-auto text-[8px] text-amber-400/70 font-mono tracking-widest animate-pulse">SIM</span>
                    )}
                </h3>
                <div className="flex-1 relative">
                    {showLoading ? (
                        <LoadingOverlay icon={<Activity size={24} />} label="Collecting intelligence..." />
                    ) : (
                        <VulnerabilityChart data={vulnData} />
                    )}
                </div>
            </div>

            {/* ── Security Posture Trend ── */}
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 shadow-xl relative overflow-hidden group min-h-[250px] flex flex-col">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <TrendingUp size={64} className="text-cyan-400" />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 flex items-center gap-2">
                    <BarChart3 size={12} className="text-cyan-400" />
                    Security_Posture_Trend
                    {scanData?.isSimulated && (
                        <span className="ml-auto text-[8px] text-amber-400/70 font-mono tracking-widest animate-pulse">SIM</span>
                    )}
                </h3>
                <div className="flex-1 relative">
                    {showLoading ? (
                        <LoadingOverlay icon={<TrendingUp size={24} />} label="Analyzing history..." />
                    ) : (
                        <RiskTrendChart trends={riskTrendData} />
                    )}
                </div>
            </div>

            {/* ── Network Topology Stats ── */}
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-5 shadow-xl relative overflow-hidden group min-h-[250px] flex flex-col">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Activity size={64} className="text-cyan-500" />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 flex items-center gap-2">
                    <Search size={12} className="text-cyan-400" />
                    Network_Topology_Stats
                    {scanData?.isSimulated && (
                        <span className="ml-auto text-[8px] text-amber-400/70 font-mono tracking-widest animate-pulse">SIM</span>
                    )}
                </h3>
                <div className="flex-1 relative">
                    {showLoading ? (
                        <LoadingOverlay icon={<Search size={24} />} label="Mapping nodes..." />
                    ) : (
                        <DeviceTypeChart data={deviceData} />
                    )}
                </div>
            </div>

        </div>
    );
};

// ── Helper Loading Overlay Component ─────────────────────────────────────────
const LoadingOverlay = ({ icon, label }) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/50 backdrop-blur-sm z-10 rounded-xl">
        <span className="text-cyan-400 animate-pulse mb-2">{icon}</span>
        <span className="text-[10px] font-mono text-cyan-400/70 uppercase tracking-widest animate-pulse">{label}</span>
    </div>
);

export default AnalyticsGrid;
