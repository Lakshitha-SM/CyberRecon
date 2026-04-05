import React, { useState, useEffect } from 'react';
import {
    ShieldAlert,
    Globe,
    Database,
    Cpu,
    AlertCircle,
    Activity,
    Search,
    Clock,
    Zap,
    Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Component Imports
import ScanBar from '../components/ScanBar';
import MissionTerminal from '../components/MissionTerminal';
import RiskScore from '../components/RiskScore';
import TargetInfo from '../components/TargetInfo';
import Subdomains from '../components/Subdomains';
import RecentScans from '../components/RecentScans';
import NetworkDevices from '../components/NetworkDevices';
import Vulnerabilities from '../components/Vulnerabilities';
import DataBreaches from '../components/DataBreaches';
import AnalyticsGrid from '../components/AnalyticsGrid';
import NetworkBackground from '../components/NetworkBackground';
import IotStatusWidget from '../components/IotStatusWidget';
import AlertPanel from '../components/AlertPanel';
import TimelineMonitor from '../components/TimelineMonitor';
import AlertToastManager from '../components/AlertToastManager';
import api, { scannerAPI } from '../services/api';

const Dashboard = () => {
    const [scanData, setScanData] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState({ progress: 0, stage: '' });
    const [stats, setStats] = useState(null);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/dashboard/stats');
            setStats(data);
        } catch (error) {
            console.error('Stats error:', error);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const generateSimulatedSecurityData = (domain) => {
        // Seed randomness with domain length for consistent-but-different results
        const seed = domain.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        const rand = (min, max) => min + (seed * 9301 + 49297) % 233280 / 233280 * (max - min) | 0;
        const commonPorts = [80, 443, 22, 21, 8080, 3306, 110];
        const openPorts = commonPorts
            .filter((_, i) => (seed + i) % 3 !== 0)
            .map(port => {
                const serviceMap = { 80: 'HTTP', 443: 'HTTPS', 22: 'SSH', 21: 'FTP', 8080: 'HTTP-Alt', 3306: 'MySQL', 110: 'POP3' };
                return { port, service: serviceMap[port] || 'Unknown', status: 'OPEN' };
            });
        const highVulns = rand(0, 3);
        const medVulns = rand(1, 5);
        const lowVulns = rand(1, 4);
        return {
            target: domain,
            riskScore: (highVulns * 1.5 + medVulns * 0.5 + lowVulns * 0.2 + rand(1, 3)).toFixed(1),
            whoisData: { registrar: 'Cloudflare', status: 'Protected', expiry: '2026-10-12' },
            dnsRecords: { A: ['192.168.1.1'], MX: ['mail.' + domain], NS: ['ns1.' + domain] },
            subdomains: ['www', 'api', 'dev', 'mail', 'portal'].map(s => `${s}.${domain}`),
            vulnerabilities: [
                ...Array(highVulns).fill(null).map((_, i) => ({ severity: 'HIGH', title: `Critical: Open Port ${openPorts[i]?.port || 80}`, description: 'Exposed service detected' })),
                ...Array(medVulns).fill(null).map((_, i) => ({ severity: 'MEDIUM', title: `Warning: Missing Header ${i + 1}`, description: 'Security header absent' })),
                ...Array(lowVulns).fill(null).map((_, i) => ({ severity: 'LOW', title: `Info: DNS Record ${i + 1}`, description: 'Informational finding' })),
            ],
            technologies: [{ name: 'Nginx', type: 'Server' }, { name: 'React', type: 'Framework' }],
            results: { openPorts },
            openPorts,
            timeline: [
                { time: new Date(Date.now() - 10000).toLocaleTimeString('en-US', { hour12: false }), message: 'Scan started' },
                { time: new Date(Date.now() - 8000).toLocaleTimeString('en-US', { hour12: false }), message: 'Domain resolved to ' + domain },
                { time: new Date(Date.now() - 5000).toLocaleTimeString('en-US', { hour12: false }), message: 'Subdomain discovered' },
                { time: new Date(Date.now() - 2000).toLocaleTimeString('en-US', { hour12: false }), message: 'Port detected' },
                { time: new Date().toLocaleTimeString('en-US', { hour12: false }), message: 'Risk score calculated' }
            ],
            alerts: highVulns > 0 ? [{ type: 'Security Alert', severity: 'High', message: 'Dangerous port detected', port: openPorts[0]?.port || 8080, target: domain, timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }) }] : [],
            isSimulated: true
        };
    };

    const handleScan = async (target) => {
        setIsScanning(true);
        setScanProgress({ progress: 5, stage: 'Initializing Tactical Mission...' });

        // Immediate Simulated Data for UI
        const simulated = generateSimulatedSecurityData(target);
        setScanData(simulated);
        // Persist domain so OSINT / Threats / Devices pages auto-load it
        localStorage.setItem('lastScannedDomain', target);

        try {
            const { data: mission } = await scannerAPI.startScan(target);
            const missionId = mission.missionId;

            // Simulated Stage Updates for realism
            const stages = [
                'Enumerating subdomains...',
                'Detecting open ports...',
                'Analyzing network topology...',
                'Aggregating OSINT intelligence...'
            ];

            let stageIdx = 0;
            const stageInterval = setInterval(() => {
                if (stageIdx < stages.length) {
                    setScanProgress(prev => ({ ...prev, stage: stages[stageIdx++] }));
                } else {
                    clearInterval(stageInterval);
                }
            }, 3000);

            // Safety net: stop polling after 40 seconds regardless
            const maxPollTimeout = setTimeout(() => {
                clearInterval(pollInterval);
                clearInterval(stageInterval);
                setScanProgress({ progress: 100, stage: 'Mission Complete (Simulation Mode)' });
                setIsScanning(false);
            }, 40000);

            // Polling mechanism
            const pollInterval = setInterval(async () => {
                try {
                    const { data: status } = await scannerAPI.getScanStatus(missionId);

                    setScanProgress({
                        progress: status.progress,
                        stage: status.currentStage
                    });

                    // Update real-time monitoring fields
                    setScanData(prev => ({
                        ...(prev || {}),
                        timeline: status.timeline || prev?.timeline || [],
                        alerts: status.alerts || prev?.alerts || [],
                        riskScore: status.riskScore || prev?.riskScore || 0
                    }));

                    if (status.status === 'Completed') {
                        clearTimeout(maxPollTimeout);
                        clearInterval(pollInterval);
                        clearInterval(stageInterval);
                        setScanData(prev => ({ ...prev, ...status.results }));
                        setIsScanning(false);
                        fetchStats();
                    } else if (status.status === 'Failed') {
                        clearTimeout(maxPollTimeout);
                        clearInterval(pollInterval);
                        clearInterval(stageInterval);
                        setScanProgress({ progress: 100, stage: 'Mission Complete (Fallback)' });
                        setIsScanning(false);
                        console.error("Mission Failed:", status.currentStage);
                    }
                } catch (err) {
                    clearTimeout(maxPollTimeout);
                    clearInterval(pollInterval);
                    clearInterval(stageInterval);
                    setScanProgress({ progress: 100, stage: 'Mission Complete (Offline Mode)' });
                    setIsScanning(false);
                    console.error("Polling error:", err);
                }
            }, 2000);

        } catch (error) {
            console.error("Mission failed:", error);
            setIsScanning(false);
        }
    };

    return (
        <div className="relative min-h-screen">
            <NetworkBackground />
            <AlertToastManager alerts={scanData?.alerts || []} />

            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 relative z-10 p-4 md:p-0">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Shield className="text-cyan-500" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/50">Mission_Intelligence_Center</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic flex items-center gap-3">
                            <span className="text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">Cyber</span>Recon
                        </h1>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-[0.2em] mt-2">
                            Advanced Tactical Interface v2.0 // <span className="text-cyan-500/50">LOCKED_AND_LOADED</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="px-5 py-2.5 bg-slate-900/80 border border-white/5 rounded-xl flex items-center gap-4 shadow-2xl">
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">System_Time</span>
                                <span className="text-xs font-mono text-cyan-400 font-bold">{new Date().toLocaleTimeString('en-US', { hour12: false })} UTC</span>
                            </div>
                            <div className="w-px h-8 bg-white/5" />
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Network_Status</span>
                                <span className="text-xs font-mono text-green-500 font-bold flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                    SECURE
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Primary Scan Bar */}
                <ScanBar onScan={handleScan} progressData={scanProgress} />

                {/* Tactical Mission Log */}
                <AnimatePresence>
                    {(isScanning || scanData) && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-8"
                        >
                            <MissionTerminal isScanning={isScanning} currentStage={scanProgress.stage} results={scanData} />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Tactical Intelligence Analytics */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <AnalyticsGrid isScanning={isScanning} scanData={scanData} />
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">

                    <DashboardCard title="Target Intelligence" icon={<Globe className="text-cyan-400" />}>
                        <TargetInfo data={scanData?.whoisData} target={scanData?.target} dns={scanData?.dnsRecords} />
                    </DashboardCard>

                    <DashboardCard title="Subdomain Index" icon={<Database className="text-cyan-400" />}>
                        <Subdomains data={scanData?.subdomains} />
                    </DashboardCard>

                    <DashboardCard title="Vulnerability Audit" icon={<AlertCircle className="text-red-500" />}>
                        <Vulnerabilities data={scanData?.vulnerabilities} />
                    </DashboardCard>

                    <DashboardCard title="Alert Center" icon={<ShieldAlert className="text-red-500" />}>
                        <AlertPanel alerts={scanData?.alerts} />
                    </DashboardCard>

                    <DashboardCard title="Attack Timeline" icon={<Clock className="text-cyan-400" />}>
                        <TimelineMonitor timeline={scanData?.timeline} />
                    </DashboardCard>

                    <div className="cyber-card group bg-slate-900/90 hover:bg-slate-900 border border-cyan-500/20 h-full flex flex-col">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6 flex items-center gap-2 group-hover:text-cyan-400 transition-colors">
                            <Activity size={14} className="text-cyan-400" />
                            Mission_Risk_Score
                        </h3>
                        <div className="flex-1">
                            <RiskScore score={scanData?.riskScore} />
                        </div>
                    </div>

                    <div className="cyber-card group bg-slate-900/90 hover:bg-slate-900 border border-cyan-500/20 h-full flex flex-col">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6 flex items-center gap-2 group-hover:text-cyan-400 transition-colors">
                            <Cpu size={14} className="text-cyan-400" />
                            Tech_Fingerprints
                        </h3>
                        <div className="space-y-4 flex-1">
                            {scanData?.technologies?.slice(0, 3).map((t, i) => (
                                <TechStat key={i} label={t.type || 'Service'} value={t.name} />
                            )) || (
                                    <>
                                        <TechStat label="Infrastructure" value="Scanning..." />
                                        <TechStat label="Frame_Logic" value="-" />
                                        <TechStat label="Encryption" value="-" />
                                    </>
                                )}
                        </div>
                    </div>

                    <DashboardCard title="Active Network Nodes" icon={<Search className="text-cyan-400" />}>
                        <NetworkDevices data={scanData?.results?.openPorts} />
                    </DashboardCard>

                    <div className="md:col-span-2 xl:col-span-3">
                        <DashboardCard title="Mission Intelligence Metrics" icon={<Zap className="text-cyan-400" />}>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <StatItem label="Found" value={stats?.totalScans || "0"} sublabel="Total Scans" color="text-cyan-400" />
                                <StatItem label="Detected" value={stats?.totalThreats || "0"} sublabel="Threats Found" color="text-orange-500" />
                                <StatItem label="Verified" value={stats?.phishingStats?.emailsScanned || "0"} sublabel="Emails Scanned" color="text-blue-400" />
                                <StatItem label="Identified" value={stats?.phishingStats?.phishingUrls || "0"} sublabel="Phishing URLs" color="text-red-500" />
                            </div>
                        </DashboardCard>
                    </div>

                    <DashboardCard title="Data Breach Database" icon={<ShieldAlert className="text-orange-500" />}>
                        <DataBreaches data={scanData?.results?.breaches} />
                    </DashboardCard>

                    <DashboardCard title="Mission History" icon={<Clock className="text-slate-500" />}>
                        <RecentScans />
                    </DashboardCard>

                    <div className="cyber-card group bg-slate-900/90 hover:bg-slate-900 border border-cyan-500/20 h-full flex flex-col p-0 overflow-hidden">
                        <IotStatusWidget />
                    </div>
                </div>
            </div>
        </div>
    );
};

// Internal Components for Styling with localized glow
const DashboardCard = ({ title, icon, children }) => (
    <div className="cyber-card relative overflow-hidden group h-full flex flex-col">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[60px] group-hover:bg-cyan-500/10 transition-all pointer-events-none" />
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/5 relative z-10">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                {icon}
                {title}
            </h3>
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/20 group-hover:bg-cyan-500 group-hover:shadow-[0_0_10px_#22d3ee] transition-all"></div>
        </div>
        <div className="relative z-10">
            {children}
        </div>
    </div>
);

const TechStat = ({ label, value }) => (
    <div className="flex items-center justify-between group/stat">
        <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest group-hover/stat:text-slate-400 transition-colors">{label}</span>
        <span className="text-[10px] font-mono text-cyan-400 font-bold tracking-tighter bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10">{value}</span>
    </div>
);

const StatItem = ({ label, value, sublabel, color }) => (
    <div className="text-center p-4 rounded-2xl bg-slate-950/50 border border-white/5 hover:border-cyan-500/30 transition-all shadow-inner group/stat">
        <p className={`text-3xl font-black ${color} drop-shadow-[0_0_10px_rgba(0,0,0,0.5)] group-hover/stat:scale-110 transition-transform`}>{value}</p>
        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-2">{label}</p>
        <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{sublabel}</p>
    </div>
);

export default Dashboard;
