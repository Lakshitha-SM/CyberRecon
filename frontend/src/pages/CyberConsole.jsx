import React, { useState, useRef } from 'react';
import { 
    Terminal, Mic, Image as ImageIcon, Send, Shield, 
    AlertTriangle, CheckCircle, Info, FileText, ExternalLink,
    MapPin, Calendar, Clock, Activity, Target, Zap, MessageSquare,
    AlertCircle, Download, Ghost
} from 'lucide-react';
import api from '../services/api';
import NetworkBackground from '../components/NetworkBackground';

const CyberConsole = () => {
    const [inputMode, setInputMode] = useState('text');
    const [inputText, setInputText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [showPortalPopup, setShowPortalPopup] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const handleAnalyze = async () => {
        if (!inputText.trim() && !chatInput.trim() && !selectedFile) return;
        
        setIsAnalyzing(true);
        setResult(null);

        try {
            let data;
            if (inputMode === 'whatsapp') {
                const response = await api.post('/cybercrime/analyze-chat', { chat: chatInput });
                data = response.data;
            } else {
                const formData = new FormData();
                formData.append('text', inputText);
                if (selectedFile) formData.append('file', selectedFile);
                
                const response = await api.post('/cybercrime/analyze', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                data = response.data;
            }
            
            setResult(data);
            if (data.severity === 'Critical' || data.severity === 'High') {
                setShowPortalPopup(true);
            }
        } catch (error) {
            console.error('Analysis error:', error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const recognitionRef = useRef(null);

    const toggleVoice = () => {
        if (isRecording) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsRecording(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Speech recognition is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsRecording(true);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInputText(transcript);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsRecording(false);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    return (
        <div className="relative">
            <NetworkBackground />
            
            <div className="max-w-full space-y-8 relative z-10">
                {/* Header */}
                <div className="flex border-b border-white/5 pb-8 justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Terminal className="text-cyan-500" size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/50">Tactical_Incident_Analysis</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                            Cyber <span className="text-cyan-400">Console</span> AI
                        </h1>
                        <p className="text-slate-500 text-xs font-mono uppercase tracking-[0.2em] mt-2">
                            Incident Classification & Response Engine // <span className="text-cyan-500/50">VERSION_2.0</span>
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Input Area */}
                    <div className="lg:col-span-12">
                        <div className="cyber-card p-4 bg-slate-900/90 border border-cyan-500/20 rounded-2xl">
                            <div className="flex items-center gap-4 mb-4 border-b border-white/5 pb-4">
                                <button 
                                    onClick={() => setInputMode('text')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'text' ? 'bg-cyan-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                                >
                                    <FileText size={14} /> Text
                                </button>
                                <button 
                                    onClick={() => setInputMode('voice')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'voice' ? 'bg-cyan-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                                >
                                    <Mic size={14} /> Voice
                                </button>
                                <button 
                                    onClick={() => setInputMode('image')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'image' ? 'bg-cyan-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                                >
                                    <ImageIcon size={14} /> Image
                                </button>
                                <button 
                                    onClick={() => setInputMode('whatsapp')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${inputMode === 'whatsapp' ? 'bg-cyan-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                                >
                                    <MessageSquare size={14} /> WhatsApp Chat
                                </button>
                            </div>

                            <div className="relative">
                                {inputMode === 'whatsapp' ? (
                                    <textarea 
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        placeholder="Paste WhatsApp conversation here for fraud indicator analysis..."
                                        className="w-full h-32 bg-slate-950/50 border border-white/5 rounded-xl p-4 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none font-medium"
                                    />
                                ) : (
                                    <>
                                        <textarea 
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            placeholder={inputMode === 'text' ? "Describe the incident in detail..." : inputMode === 'voice' ? "Click Mic to start recording incident description..." : "Describe the incident and upload the screenshot below..."}
                                            className="w-full h-32 bg-slate-950/50 border border-white/5 rounded-xl p-4 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none font-medium"
                                        />
                                        {inputMode === 'image' && (
                                            <div className="mt-4 flex items-center gap-4">
                                                <input 
                                                    type="file" 
                                                    id="file-upload" 
                                                    className="hidden" 
                                                    onChange={(e) => setSelectedFile(e.target.files[0])}
                                                />
                                                <label 
                                                    htmlFor="file-upload"
                                                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-[10px] font-bold uppercase cursor-pointer hover:bg-slate-700 transition-all"
                                                >
                                                    <ImageIcon size={14} /> {selectedFile ? selectedFile.name : 'Upload Screenshot'}
                                                </label>
                                            </div>
                                        )}
                                    </>
                                )}
                                
                                <div className="absolute bottom-4 right-4 flex items-center gap-3">
                                    {inputMode === 'voice' && (
                                        <button 
                                            onClick={toggleVoice}
                                            className={`p-3 rounded-full transition-all ${isRecording ? 'bg-red-500 animate-pulse text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                                        >
                                            <Mic size={18} />
                                        </button>
                                    )}
                                    <button 
                                        onClick={handleAnalyze}
                                        disabled={isAnalyzing || (!inputText.trim() && !chatInput.trim() && !selectedFile)}
                                        className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                                    >
                                        {isAnalyzing ? <Activity className="animate-spin" size={14} /> : <Send size={14} />}
                                        Analyze Incident
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Results Area */}
                    {result && (
                        <>
                            <div className="lg:col-span-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Primary Classification */}
                                    <div className="cyber-card p-6 bg-slate-900/90 border border-cyan-500/30 md:col-span-2">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-[10px] font-black text-cyan-500/50 uppercase tracking-widest mb-1">Detected_Category</p>
                                                <h2 className="text-2xl font-black text-white uppercase italic">{result.category}</h2>
                                                <p className="text-xs text-slate-500 font-mono mt-1">{result.explanation}</p>
                                            </div>
                                            <div className={`px-4 py-2 rounded-lg border font-black uppercase text-[10px] tracking-widest ${
                                                result.severity === 'Critical' ? 'bg-red-500/20 border-red-500/50 text-red-500' :
                                                result.severity === 'High' ? 'bg-orange-500/20 border-orange-500/50 text-orange-500' :
                                                'bg-yellow-500/20 border-yellow-500/50 text-yellow-500'
                                            }`}>
                                                {result.severity} Risk
                                            </div>
                                        </div>

                                        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
                                                    <Info size={14} className="text-cyan-400" /> Legal_Context
                                                </h4>
                                                <div className="p-4 bg-slate-950/50 border border-white/5 rounded-xl">
                                                    <p className="text-sm text-cyan-400 font-bold">{result.legalSection}</p>
                                                    <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                                                        This activity violates specific provisions of the Indian IT Act and Bharatiya Nyaya Sanhita (BNS).
                                                    </p>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
                                                    <Target size={14} className="text-orange-400" /> Evidence_Checklist
                                                </h4>
                                                <ul className="space-y-2">
                                                    {(result.evidence || []).map((item, idx) => (
                                                        <li key={idx} className="flex items-center gap-2 text-xs text-slate-300 font-medium bg-slate-950/30 p-2 rounded-lg border border-white/5">
                                                            <CheckCircle size={12} className="text-green-500" /> {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Next Steps */}
                                    <div className="cyber-card p-6 bg-slate-900/90 border border-white/5">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
                                            <Zap size={14} className="text-yellow-400" /> Recommended_Actions
                                        </h3>
                                        <div className="space-y-3">
                                            {(result.nextSteps || []).map((step, idx) => (
                                                <div key={idx} className="flex items-start gap-3 p-3 bg-slate-950/50 rounded-xl border border-white/5">
                                                    <div className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center text-[10px] font-bold text-cyan-500">
                                                        {idx + 1}
                                                    </div>
                                                    <p className="text-xs text-slate-300 font-medium leading-relaxed">{step}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Quick Links */}
                                    <div className="cyber-card p-6 bg-slate-900/90 border border-white/5">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 italic">
                                            <ExternalLink size={14} className="text-blue-400" /> Reporting_Portals
                                        </h3>
                                        <div className="space-y-4">
                                            <a 
                                                href="https://cybercrime.gov.in" 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="block p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl hover:bg-cyan-500/20 transition-all group"
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs font-bold text-white">Official Cybercrime Portal</span>
                                                    <ExternalLink size={14} className="text-cyan-500 group-hover:scale-110 transition-transform" />
                                                </div>
                                                <p className="text-[9px] text-slate-500 uppercase font-mono">National Cyber Crime Reporting Portal (India)</p>
                                            </a>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button className="flex flex-col items-center justify-center p-4 bg-slate-950/50 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                                    <MapPin size={20} className="text-cyan-500 mb-2" />
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Locator</span>
                                                </button>
                                                <button className="flex flex-col items-center justify-center p-4 bg-slate-950/50 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                                    <Calendar size={20} className="text-cyan-500 mb-2" />
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Scheduler</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Risk Meter / Visualization */}
                            <div className="lg:col-span-4 space-y-6">
                                <div className="cyber-card p-6 bg-slate-900/90 border border-white/5">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 italic">
                                        <Shield size={14} className="text-red-400" /> Threat_Escalation_Model
                                    </h3>
                                    
                                    <div className="space-y-6">
                                        <div className="relative">
                                            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mb-2">
                                                <span>Mission Initiation</span>
                                                <span>Potential Breach</span>
                                            </div>
                                            <div className="h-2 bg-slate-950 rounded-full border border-white/5 p-0.5 overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full bg-gradient-to-r from-cyan-500 to-red-500 transition-all duration-1000`}
                                                    style={{ width: result.severity === 'Critical' ? '92%' : result.severity === 'High' ? '75%' : '45%' }}
                                                />
                                            </div>
                                        </div>

                                        <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
                                            <div className="flex items-center gap-2 mb-2">
                                                <AlertTriangle size={14} className="text-orange-500" />
                                                <span className="text-[10px] font-black uppercase text-orange-500 tracking-widest">Attacker_Next_Steps</span>
                                            </div>
                                            <p className="text-xs text-slate-400 font-medium leading-relaxed italic">
                                                "Predicted escalation includes credential reuse attacks and social engineering follow-ups within 48-72 hours."
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Portal Redirect Popup */}
                {showPortalPopup && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6">
                        <div className="cyber-card max-w-md w-full p-8 bg-slate-900 border border-cyan-500/50 shadow-[0_0_50px_rgba(34,211,238,0.15)] animate-in zoom-in-95 duration-300">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mb-6">
                                    <Ghost className="text-cyan-500" size={32} />
                                </div>
                                <h2 className="text-2xl font-black text-white uppercase italic mb-2">Find Complaint Portals?</h2>
                                <p className="text-slate-400 text-sm mb-8">
                                    A high-risk threat has been identified. Would you like to be redirected to the official government cybercrime reporting portal?
                                </p>
                                <div className="grid grid-cols-2 gap-4 w-full">
                                    <button 
                                        onClick={() => setShowPortalPopup(false)}
                                        className="px-6 py-3 rounded-xl border border-white/5 text-slate-500 font-black uppercase text-[10px] tracking-widest hover:bg-white/5 transition-all"
                                    >
                                        Dismiss
                                    </button>
                                    <a 
                                        href="https://cybercrime.gov.in" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        onClick={() => setShowPortalPopup(false)}
                                        className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                                    >
                                        Sync Now <ExternalLink size={12} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CyberConsole;
