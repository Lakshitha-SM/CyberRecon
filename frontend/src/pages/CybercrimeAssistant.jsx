import React, { useState } from 'react';
import { 
    ShieldAlert, FileText, Scale, ListChecks, Calendar, 
    ExternalLink, Bell, ChevronRight, Info, AlertTriangle, Clock
} from 'lucide-react';
import api from '../services/api';
import NetworkBackground from '../components/NetworkBackground';

const CybercrimeAssistant = () => {
    const [incidentText, setIncidentText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [showReminderForm, setShowReminderForm] = useState(false);
    const [reminderDate, setReminderDate] = useState('');
    const [isScheduling, setIsScheduling] = useState(false);

    const handleAnalyze = async () => {
        if (!incidentText.trim()) return;
        setIsAnalyzing(true);
        setResult(null);

        try {
            const { data } = await api.post('/cybercrime/analyze', { text: incidentText });
            setResult(data);
        } catch (error) {
            console.error('Assistant analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSchedule = async () => {
        if (!reminderDate) {
            alert("Please select a date and time.");
            return;
        }
        
        setIsScheduling(true);
        try {
            await api.post('/cybercrime/reminders/create', {
                datetime: reminderDate,
                incidentType: result?.category || 'Cybercrime Follow-up'
            });
            alert("Mission Reminder Synchronized with Google Calendar!");
            setShowReminderForm(false);
        } catch (error) {
            console.error('Scheduling error:', error);
            alert("Failed to sync reminder.");
        } finally {
            setIsScheduling(false);
        }
    };

    return (
        <div className="relative">
            <NetworkBackground />
            
            <div className="max-w-full space-y-8 relative z-10">
                {/* Header */}
                <div className="flex border-b border-white/5 pb-8 justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <ShieldAlert className="text-cyan-500" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/50">Victim_Assistance_Core</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                            Cybercrime <span className="text-cyan-400">Assistant</span>
                        </h1>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-[0.2em] mt-2">
                            Legal Guidance & Evidence Collection // <span className="text-cyan-500/50">BNS_COMPLIANT</span>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Incident Input */}
                    <div className="lg:col-span-5 space-y-6">
                        <section className="cyber-card p-6 bg-slate-900/90 border border-cyan-500/20">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <FileText size={14} className="text-cyan-400" />
                                Incident_Description
                            </h3>
                            <textarea 
                                value={incidentText}
                                onChange={(e) => setIncidentText(e.target.value)}
                                placeholder="Describe exactly what happened. (e.g., I received a fake electricity bill SMS and clicked the link to pay...)"
                                className="w-full h-48 bg-slate-950/50 border border-white/5 rounded-xl p-4 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none font-medium mb-4"
                            />
                            <button 
                                onClick={handleAnalyze}
                                disabled={isAnalyzing || !incidentText.trim()}
                                className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 px-6 py-4 rounded-xl font-black uppercase text-xs tracking-widest transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                            >
                                {isAnalyzing ? <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" /> : <ChevronRight size={18} />}
                                Map Legal Sections
                            </button>
                        </section>

                        <section className="cyber-card p-6 bg-slate-900/90 border border-white/5">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                                <Bell size={14} className="text-yellow-500" />
                                Complaint_Reminders
                            </h3>
                            <p className="text-[11px] text-slate-500 font-medium mb-4">
                                Schedule follow-up notifications for your cybercrime portal complaint filing.
                            </p>
                            <button 
                                onClick={() => setShowReminderForm(!showReminderForm)}
                                className="w-full flex items-center justify-center gap-2 border border-white/10 hover:border-white/20 bg-slate-950/50 text-slate-300 px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all"
                            >
                                <Calendar size={14} className="text-cyan-500" />
                                {showReminderForm ? 'Cancel Reminder' : 'Set Google Calendar Reminder'}
                            </button>
                            
                            {showReminderForm && (
                                <div className="mt-4 p-4 bg-slate-950/20 border border-cyan-500/10 rounded-xl space-y-3 animate-in fade-in duration-300">
                                    <input 
                                        type="datetime-local" 
                                        value={reminderDate}
                                        onChange={(e) => setReminderDate(e.target.value)}
                                        className="w-full bg-slate-950 border border-white/5 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-500/50" 
                                    />
                                    <button 
                                        onClick={handleSchedule}
                                        disabled={isScheduling || !reminderDate}
                                        className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 text-[10px] font-black uppercase rounded-lg transition-all"
                                    >
                                        {isScheduling ? 'Synchronizing...' : 'Confirm Schedule'}
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Legal Guidance Output */}
                    <div className="lg:col-span-7">
                        {result ? (
                            <div className="space-y-6 animate-in slide-in-from-right-5 duration-500">
                                <div className="cyber-card p-8 bg-slate-900/90 border border-cyan-500/30">
                                    <div className="flex items-start justify-between mb-8">
                                        <div>
                                            <p className="text-[10px] font-black text-cyan-500/50 uppercase tracking-widest mb-1">Incident_Classification</p>
                                            <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{result.category}</h2>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-slate-500 uppercase mb-2">Threat_Level</span>
                                            <div className={`px-4 py-1.5 rounded-full border border-red-500/50 bg-red-500/10 text-red-500 font-black uppercase text-[10px] tracking-widest animate-pulse`}>
                                                {result.severity}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <Scale size={14} className="text-cyan-400" /> Indian_Legal_Sections
                                                </h4>
                                                <div className="p-4 bg-slate-950/50 border border-white/10 rounded-xl">
                                                    <p className="text-sm text-cyan-400 font-black">{result.legalSection}</p>
                                                    <p className="text-[10px] text-slate-400 mt-2 font-mono italic">"Cognizable offense. Immediate police intervention recommended."</p>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <ListChecks size={14} className="text-orange-400" /> Evidence_Manifest
                                                </h4>
                                                <div className="space-y-2">
                                                    {result.evidence.map((item, idx) => (
                                                        <div key={idx} className="flex items-center gap-3 p-2.5 bg-slate-950/50 rounded-lg border border-white/5 text-[11px] text-slate-300 font-bold">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                                                            {item}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="p-6 bg-red-500/5 border border-red-500/10 rounded-2xl">
                                                <h4 className="text-[11px] font-black text-red-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                                    <AlertTriangle size={14} /> Critical_Steps
                                                </h4>
                                                <div className="space-y-3">
                                                    {result.nextSteps.map((step, idx) => (
                                                        <div key={idx} className="flex items-start gap-3">
                                                            <span className="text-[10px] font-bold text-red-500 mt-0.5">{idx + 1}.</span>
                                                            <p className="text-xs text-slate-300 font-medium leading-relaxed">{step}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <a 
                                                href="https://cybercrime.gov.in" 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="block p-6 bg-blue-500/10 border border-blue-500/20 rounded-2xl hover:bg-blue-500/20 transition-all text-center group"
                                            >
                                                <ExternalLink size={24} className="mx-auto text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
                                                <p className="text-xs font-black text-white uppercase tracking-widest mb-1">File Official Complaint</p>
                                                <p className="text-[9px] text-slate-500 uppercase font-mono">Redirect to Govt of India Portal</p>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="cyber-card p-12 bg-slate-900/50 border border-dashed border-white/10 flex flex-col items-center justify-center text-center h-[500px]">
                                <Info size={48} className="text-slate-700 mb-4 opacity-50" />
                                <h3 className="text-lg font-black text-slate-600 uppercase italic tracking-tighter">Awaiting Incident Data</h3>
                                <p className="text-xs text-slate-700 max-w-sm font-mono mt-2">
                                    Submit details of the suspicious activity to generate a personalized legal and assistance briefing.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CybercrimeAssistant;
