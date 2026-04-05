import React, { useEffect, useState } from 'react';
import { FileText, Download, Filter, Search, Shield, Globe, Terminal, Loader2 } from 'lucide-react';
import { scannerAPI } from '../services/api';

const Reports = () => {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchScans = async () => {
            try {
                const { data } = await scannerAPI.getRecentScans();
                setScans(data);
            } catch (error) {
                console.error("Error fetching reports:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchScans();
    }, []);

    const handleDownload = (id, format) => {
        const url = scannerAPI.getReportUrl(id, format);
        window.open(url, '_blank');
    };

    const filteredScans = scans.filter(s =>
        s.target.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-in fade-in duration-500">
            <div className="max-w-full space-y-8">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-cyan-500 mb-2">
                            <Shield size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Intelligence_Archives</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase italic">Mission <span className="text-cyan-500">Logs</span></h2>
                        <p className="text-slate-400 text-sm font-medium">Historical mission data and tactical reconnaissance exports.</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                            <input
                                type="text"
                                placeholder="FILTER MISSIONS..."
                                className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold tracking-wider focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-700"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="p-2.5 bg-slate-900/50 border border-white/5 rounded-xl text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-all">
                            <Filter size={18} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <Loader2 className="text-cyan-500 animate-spin" size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Retrieving Mission Database...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredScans.length > 0 ? filteredScans.map((scan, i) => (
                            <div key={scan._id} className="group relative bg-slate-900/40 rounded-2xl border border-white/5 p-6 hover:border-cyan-500/30 transition-all duration-300 overflow-hidden shadow-2xl">
                                {/* Glow Effect */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[60px] group-hover:bg-cyan-500/10 transition-all" />

                                <div className="flex items-start justify-between mb-6 relative z-10">
                                    <div className="p-3 bg-slate-950 rounded-xl border border-white/5 group-hover:border-cyan-500/50 transition-colors shadow-inner">
                                        <FileText className="text-cyan-400" size={24} />
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleDownload(scan._id, 'json')}
                                            title="Export JSON"
                                            className="p-2 bg-slate-950 border border-white/5 text-slate-500 hover:text-cyan-400 hover:border-cyan-500/30 rounded-lg transition-all"
                                        >
                                            <Terminal size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDownload(scan._id, 'pdf')}
                                            title="Download PDF"
                                            className="p-2 bg-slate-950 border border-white/5 text-slate-400 hover:text-white hover:border-cyan-500/30 rounded-lg transition-all shadow-lg"
                                        >
                                            <Download size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <div>
                                        <div className="flex items-center gap-1.5 text-[9px] font-black text-cyan-500 uppercase tracking-widest mb-1.5">
                                            <Globe size={10} />
                                            Target_Entity
                                        </div>
                                        <h4 className="font-black text-lg text-white group-hover:text-cyan-400 transition-colors truncate tracking-tighter">
                                            {scan.target}
                                        </h4>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                                        <div>
                                            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-tighter mb-1">Risk_Level</span>
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${scan.riskScore >= 7 ? 'text-red-500 border-red-500/20 bg-red-500/5' :
                                                    scan.riskScore >= 4 ? 'text-orange-500 border-orange-500/20 bg-orange-500/5' :
                                                        'text-cyan-400 border-cyan-500/20 bg-cyan-500/5'
                                                }`}>
                                                {scan.riskScore >= 7 ? 'HIGH' : scan.riskScore >= 4 ? 'MODERATE' : 'LOW'}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-tighter mb-1">Mission_Date</span>
                                            <span className="text-[10px] font-mono font-bold text-slate-400">
                                                {new Date(scan.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="col-span-full py-32 text-center border-2 border-dashed border-white/5 rounded-3xl">
                                <FileText className="mx-auto text-slate-800 mb-4" size={48} />
                                <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">No archives correspond to the query</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
