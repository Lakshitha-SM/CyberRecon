import React, { useState, useEffect, useRef } from 'react';
import { 
    Beaker, Play, Square, RotateCcw, Shield, AlertTriangle, 
    Zap, Terminal, Info, ChevronRight, Activity, Target, ShieldCheck
} from 'lucide-react';
import api from '../services/api';
import NetworkBackground from '../components/NetworkBackground';
import MissionTerminal from '../components/MissionTerminal';

const ATTACK_SCENARIOS = [
    {
        id: 'port-scan',
        name: 'Port Scanning Attack',
        type: 'Port Scan',
        icon: <Target className="text-cyan-400" />,
        description: 'An attacker scans network ports to find vulnerable services.',
        impact: 'Attackers may identify exposed services and exploit them.',
        prevention: 'Close unused ports and enable firewall rules.',
        severity: 'Medium'
    },
    {
        id: 'brute-force',
        name: 'Brute Force Login Attack',
        type: 'Brute Force',
        icon: <Shield className="text-orange-400" />,
        description: 'Automated attempts to guess passwords by trying millions of combinations.',
        impact: 'Unauthorized access to user accounts and sensitive systems.',
        prevention: 'Enable account lockout, MFA, and strong password policies.',
        severity: 'High'
    },
    {
        id: 'malware',
        name: 'Malware Communication',
        type: 'Malware Communication',
        icon: <Zap className="text-red-500" />,
        description: 'Infected system attempting to contact a Command & Control (C2) server.',
        impact: 'Data exfiltration, remote control of system, and lateral movement.',
        prevention: 'Use EDR solutions, network segmenting, and DNS filtering.',
        severity: 'Critical'
    },
    {
        id: 'ddos',
        name: 'DDoS Traffic Spike',
        type: 'DDoS Traffic Spike',
        icon: <Activity className="text-yellow-400" />,
        description: 'Overwhelming a network or service with massive volumes of traffic.',
        impact: 'Service downtime, financial loss, and reputation damage.',
        prevention: 'Implement rate limiting and use DDoS mitigation services.',
        severity: 'High'
    },
    {
        id: 'rogue-ap',
        name: 'Rogue WiFi Access Point',
        type: 'Rogue WiFi Access Point',
        icon: <Info className="text-blue-400" />,
        description: 'An unauthorized access point set up to intercept corporate traffic.',
        impact: 'Man-in-the-Middle (MITM) attacks and credential theft.',
        prevention: 'Regular wireless auditing and WIPS (Wireless IPS).',
        severity: 'Medium'
    }
];

const SecuritySimulationLab = () => {
    const [selectedScenario, setSelectedScenario] = useState(ATTACK_SCENARIOS[0]);
    const [isSimulating, setIsSimulating] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [simProgress, setSimProgress] = useState({ progress: 0, stage: '' });
    const [simData, setSimData] = useState(null);
    const [missionId, setMissionId] = useState(null);
    const [showResults, setShowResults] = useState(false);
    const pollRef = useRef(null);

    const startSimulation = async () => {
        setIsSimulating(true);
        setIsPaused(false);
        setShowResults(false);
        setSimProgress({ progress: 5, stage: 'Initializing Simulation...' });
        setSimData(null);

        try {
            const { data } = await api.post('/simulation/start', {
                simulationType: selectedScenario.type,
                target: 'VIRTUAL_NODE_01'
            });
            setMissionId(data.missionId);

            // Start polling for status
            pollRef.current = setInterval(async () => {
                if (isPaused) return;

                try {
                    const { data: status } = await api.get(`/scan/${data.missionId}/status`);
                    setSimProgress({ progress: status.progress, stage: status.currentStage });
                    setSimData(status);

                    if (status.status === 'Completed') {
                        clearInterval(pollRef.current);
                        setIsSimulating(false);
                        setShowResults(true);
                    }
                } catch (err) {
                    console.error("Poll error:", err);
                    clearInterval(pollRef.current);
                }
            }, 2000);
        } catch (err) {
            console.error("Start error:", err);
            setIsSimulating(false);
        }
    };

    const stopSimulation = () => {
        clearInterval(pollRef.current);
        setIsSimulating(false);
        setIsPaused(false);
        setSimProgress({ progress: 0, stage: 'Simulation Aborted' });
    };

    const resetSimulation = () => {
        stopSimulation();
        setSimProgress({ progress: 0, stage: '' });
        setSimData(null);
        setShowResults(false);
    };

    useEffect(() => {
        return () => clearInterval(pollRef.current);
    }, []);

    return (
        <div className="relative">
            <NetworkBackground />
            
            <div className="max-w-full space-y-8 relative z-10">
                {/* Header */}
                <div className="flex border-b border-white/5 pb-8 justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Beaker className="text-cyan-500" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/50">Tactical_Simulation_Lab</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                            Security <span className="text-cyan-400">Digital</span> Twin
                        </h1>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-[0.2em] mt-2">
                            Safe Virtual Environment for Threat Analysis // <span className="text-cyan-500/50">CORE_SIM_READY</span>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left: Control Panel */}
                    <div className="lg:col-span-4 space-y-6">
                        <section className="cyber-card p-6 bg-slate-900/90 border border-cyan-500/20">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                                <Play size={14} className="text-cyan-400" />
                                Simulation_Controls
                            </h3>
                            
                            <div className="space-y-4">
                                {ATTACK_SCENARIOS.map((scenario) => (
                                    <button
                                        key={scenario.id}
                                        disabled={isSimulating}
                                        onClick={() => setSelectedScenario(scenario)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                                            selectedScenario.id === scenario.id 
                                            ? 'bg-cyan-500/10 border-cyan-500/40 text-white' 
                                            : 'bg-slate-950/50 border-white/5 text-slate-400 hover:border-white/20'
                                        }`}
                                    >
                                        <div className={`p-2 rounded-lg ${selectedScenario.id === scenario.id ? 'bg-cyan-500/20' : 'bg-slate-900'}`}>
                                            {scenario.icon}
                                        </div>
                                        <div className="text-left">
                                            <p className="text-xs font-bold uppercase tracking-tighter">{scenario.name}</p>
                                            <p className="text-[9px] text-slate-500 font-medium">Risk: {scenario.severity}</p>
                                        </div>
                                        {selectedScenario.id === scenario.id && <ChevronRight size={16} className="ml-auto text-cyan-500" />}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-2 gap-3">
                                {!isSimulating ? (
                                    <button 
                                        onClick={startSimulation}
                                        className="col-span-2 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black uppercase text-xs p-4 rounded-xl transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                                    >
                                        <Play size={16} fill="currentColor" />
                                        Initialize Simulation
                                    </button>
                                ) : (
                                    <>
                                        <button 
                                            onClick={() => setIsPaused(!isPaused)}
                                            className="flex items-center justify-center gap-2 bg-yellow-500/20 border border-yellow-500/30 text-yellow-500 font-black uppercase text-[10px] p-3 rounded-xl hover:bg-yellow-500/30 transition-all"
                                        >
                                            <Activity size={14} />
                                            {isPaused ? 'Resume' : 'Pause'}
                                        </button>
                                        <button 
                                            onClick={stopSimulation}
                                            className="flex items-center justify-center gap-2 bg-red-500/20 border border-red-500/30 text-red-500 font-black uppercase text-[10px] p-3 rounded-xl hover:bg-red-500/30 transition-all"
                                        >
                                            <Square size={14} fill="currentColor" />
                                            Terminate
                                        </button>
                                    </>
                                )}
                                <button 
                                    onClick={resetSimulation}
                                    className="col-span-2 flex items-center justify-center gap-2 bg-slate-800 border border-white/10 text-slate-400 font-black uppercase text-[10px] p-3 rounded-xl hover:bg-slate-700 transition-all mt-2"
                                >
                                    <RotateCcw size={14} />
                                    Reset Environment
                                </button>
                            </div>
                        </section>
                    </div>

                    {/* Middle: Live Feed & Results */}
                    <div className="lg:col-span-5 space-y-6">
                        <section className="space-y-4">
                            <MissionTerminal 
                                isScanning={isSimulating || showResults} 
                                currentStage={simProgress.stage} 
                                results={simData} 
                            />

                            {/* Risk Meter Simulation */}
                            <div className="cyber-card p-6 bg-slate-900 border border-cyan-500/20">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Simulated_Risk_Level</span>
                                    <span className={`text-xs font-black uppercase tracking-widest ${
                                        simProgress.progress > 80 ? 'text-red-500' : simProgress.progress > 40 ? 'text-orange-500' : 'text-cyan-500'
                                    }`}>
                                        {simProgress.progress > 80 ? 'Critical' : simProgress.progress > 40 ? 'Moderate' : 'Stable'}
                                    </span>
                                </div>
                                <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5 p-0.5">
                                    <div 
                                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-orange-500 to-red-500 transition-all duration-1000"
                                        style={{ width: `${simProgress.progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* Result Report */}
                            {showResults && (
                                <div className="cyber-card p-6 bg-slate-900 border border-green-500/30 animate-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30">
                                            <ShieldCheck className="text-green-500" size={20} />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-black uppercase italic tracking-tighter">Simulation Report</h4>
                                            <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Digital Twin Summary // GENERATED</p>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Attack Type</span>
                                            <span className="text-xs text-white font-bold">{selectedScenario.name}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Final Risk Score</span>
                                            <span className="text-xs text-red-500 font-black">{simData?.riskScore || '7.5'}</span>
                                        </div>
                                        <div className="pt-2">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-3 italic underline">Recommended Security Actions</p>
                                            <ul className="space-y-2">
                                                {selectedScenario.prevention.split(',').map((p, i) => (
                                                    <li key={i} className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50" />
                                                        {p.trim()}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right: Education Panel */}
                    <div className="lg:col-span-3">
                        <section className="cyber-card p-6 bg-slate-900 border border-white/5 sticky top-24">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                                <Info size={14} className="text-cyan-400" />
                                Threat_Intel_Briefing
                            </h3>
                            
                            <div className="space-y-6">
                                <div>
                                    <p className="text-[9px] font-black text-cyan-500/50 uppercase tracking-[0.2em] mb-2">Description</p>
                                    <p className="text-xs text-slate-300 leading-relaxed font-medium">
                                        {selectedScenario.description}
                                    </p>
                                </div>

                                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl">
                                    <p className="text-[9px] font-black text-red-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                                        <AlertTriangle size={10} />
                                        Expected Impact
                                    </p>
                                    <p className="text-xs text-slate-400 font-medium leading-relaxed">
                                        {selectedScenario.impact}
                                    </p>
                                </div>

                                <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
                                    <p className="text-[9px] font-black text-cyan-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                                        <Shield size={10} />
                                        Prevention Strategy
                                    </p>
                                    <p className="text-[11px] text-slate-300 font-bold leading-relaxed">
                                        {selectedScenario.prevention}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-white/5">
                                <p className="text-[8px] text-slate-600 font-mono text-center">
                                    SECURITY_TRAINING_MODULE // VERSION_1.0.4
                                </p>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecuritySimulationLab;
