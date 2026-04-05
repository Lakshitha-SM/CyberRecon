import React, { useEffect, useState } from 'react';
import { X, Save, Shield, Sliders, BellDot, Key, ShieldCheck, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { userAPI } from '../services/api';

const SettingsModal = ({ isOpen, onClose }) => {
    const [activeTab, setActiveTab] = useState('alerts');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Config State
    const [alertsCfg, setAlertsCfg] = useState({ email: false, browser: true, sms: false });
    const [scanCfg, setScanCfg] = useState({ maxPorts: 1000, scanMode: 'Quick', riskThreshold: 7 });
    const [securityCfg, setSecurityCfg] = useState({ twoFactorEnabled: false, password: '', newPassword: '' });

    useEffect(() => {
        if (isOpen) {
            loadSettings();
        }
    }, [isOpen]);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const { data } = await userAPI.getSettings();
            if (data.alerts) setAlertsCfg(data.alerts);
            if (data.scanConfig) setScanCfg(data.scanConfig);
            setSecurityCfg(prev => ({ ...prev, twoFactorEnabled: data.twoFactorEnabled || false }));
        } catch (error) {
            console.error('Failed to load settings', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const payload = {
                alerts: alertsCfg,
                scanConfig: scanCfg,
                twoFactorEnabled: securityCfg.twoFactorEnabled
            };

            // Only send password if they typed something
            if (securityCfg.newPassword && securityCfg.newPassword.length >= 6) {
                payload.password = securityCfg.newPassword;
            }

            await userAPI.updateSettings(payload);
            setSecurityCfg(prev => ({ ...prev, password: '', newPassword: '' })); // clear pw fields
            onClose();
        } catch (error) {
            console.error('Failed to save', error);
            alert("Settings update failed. Are you authenticated?");
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="w-full max-w-2xl bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-5 border-b border-white/5 bg-slate-950/50">
                        <div className="flex items-center gap-3">
                            <Shield className="text-cyan-400" size={20} />
                            <h2 className="text-sm font-black uppercase tracking-widest text-white">System Configuration</h2>
                        </div>
                        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1 rounded hover:bg-white/5">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex flex-1 min-h-[400px]">
                        {/* Sidebar Tabs */}
                        <div className="w-48 bg-slate-950/30 p-4 border-r border-white/5 space-y-2">
                            <TabButton icon={<BellDot size={14} />} label="Alert Settings" active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} />
                            <TabButton icon={<Sliders size={14} />} label="Scan Config" active={activeTab === 'scan'} onClick={() => setActiveTab('scan')} />
                            <TabButton icon={<Key size={14} />} label="User Security" active={activeTab === 'security'} onClick={() => setActiveTab('security')} />
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 p-6 relative">
                            {loading ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-cyan-500">
                                    <Loader2 className="animate-spin mb-3" size={24} />
                                    <span className="text-[10px] font-mono tracking-widest uppercase">Fetching configs</span>
                                </div>
                            ) : (
                                <div className="animate-in fade-in duration-300">
                                    {activeTab === 'alerts' && (
                                        <div className="space-y-6">
                                            <div>
                                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Notification Channels</h3>
                                                <div className="space-y-4">
                                                    <ToggleRow
                                                        label="Browser Overlays"
                                                        desc="Show floating toast notifications in dashboard"
                                                        checked={alertsCfg.browser}
                                                        onChange={(v) => setAlertsCfg({ ...alertsCfg, browser: v })}
                                                    />
                                                    <ToggleRow
                                                        label="Email Alerts"
                                                        desc="Send critical warnings directly to your inbox"
                                                        checked={alertsCfg.email}
                                                        onChange={(v) => setAlertsCfg({ ...alertsCfg, email: v })}
                                                    />
                                                    <ToggleRow
                                                        label="SMS Alerts (Paging)"
                                                        desc="Ping mobile device for Level 10 threats"
                                                        checked={alertsCfg.sms}
                                                        onChange={(v) => setAlertsCfg({ ...alertsCfg, sms: v })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'scan' && (
                                        <div className="space-y-6">
                                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Agent Parameters</h3>

                                            <div className="space-y-5">
                                                <div>
                                                    <label className="text-[10px] font-black uppercase text-slate-500 block mb-2 tracking-wider">Scan Mode (Velocity vs Depth)</label>
                                                    <div className="flex gap-3">
                                                        <ModeBtn active={scanCfg.scanMode === 'Quick'} onClick={() => setScanCfg({ ...scanCfg, scanMode: 'Quick' })}>Quick Recon</ModeBtn>
                                                        <ModeBtn active={scanCfg.scanMode === 'Full'} onClick={() => setScanCfg({ ...scanCfg, scanMode: 'Full' })}>Full Audit</ModeBtn>
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Max Ports Limit</label>
                                                        <span className="text-[10px] font-mono text-cyan-400">{scanCfg.maxPorts}</span>
                                                    </div>
                                                    <input
                                                        type="range" min="10" max="65535" step="100"
                                                        value={scanCfg.maxPorts}
                                                        onChange={(e) => setScanCfg({ ...scanCfg, maxPorts: parseInt(e.target.value) })}
                                                        className="w-full accent-cyan-500"
                                                    />
                                                </div>

                                                <div>
                                                    <div className="flex justify-between mb-2">
                                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Risk Alert Threshold</label>
                                                        <span className="text-[10px] font-mono text-red-400">{scanCfg.riskThreshold}.0+</span>
                                                    </div>
                                                    <input
                                                        type="range" min="1" max="10" step="1"
                                                        value={scanCfg.riskThreshold}
                                                        onChange={(e) => setScanCfg({ ...scanCfg, riskThreshold: parseInt(e.target.value) })}
                                                        className="w-full accent-red-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'security' && (
                                        <div className="space-y-6">
                                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Access Security</h3>

                                            <div className="space-y-4">
                                                <ToggleRow
                                                    icon={<ShieldCheck size={14} className="text-green-400" />}
                                                    label="Two-Factor Auth (MFA)"
                                                    desc="Require authenticator app on next login"
                                                    checked={securityCfg.twoFactorEnabled}
                                                    onChange={(v) => setSecurityCfg({ ...securityCfg, twoFactorEnabled: v })}
                                                />

                                                <div className="pt-4 border-t border-white/5 space-y-4">
                                                    <div>
                                                        <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 tracking-wider">Current Password</label>
                                                        <input
                                                            type="password"
                                                            value={securityCfg.password}
                                                            onChange={e => setSecurityCfg({ ...securityCfg, password: e.target.value })}
                                                            className="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-xs font-mono focus:border-cyan-500 focus:outline-none placeholder:text-slate-600 shadow-inner"
                                                            placeholder="••••••••"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 tracking-wider">New Password</label>
                                                        <input
                                                            type="password"
                                                            value={securityCfg.newPassword}
                                                            onChange={e => setSecurityCfg({ ...securityCfg, newPassword: e.target.value })}
                                                            className="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-xs font-mono focus:border-cyan-500 focus:outline-none placeholder:text-slate-600 shadow-inner"
                                                            placeholder="Set new credentials"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer / Actions */}
                    <div className="p-4 border-t border-white/5 bg-slate-950/60 flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 rounded font-bold text-xs uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                            Discard
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading || saving}
                            className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            {saving ? 'Encrypting...' : 'Deploy Changes'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

// Sub-components
const TabButton = ({ icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-xs font-bold uppercase tracking-wider
            ${active ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'text-slate-500 border border-transparent hover:bg-white/5 hover:text-slate-300'}`}
    >
        {icon}
        {label}
    </button>
);

const ToggleRow = ({ icon, label, desc, checked, onChange }) => (
    <div className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-slate-950/30 hover:border-cyan-500/20 hover:bg-slate-950/70 transition-colors">
        <div className="flex items-start gap-3">
            {icon && <div className="mt-0.5">{icon}</div>}
            <div>
                <p className="text-xs font-black uppercase text-slate-300 tracking-wider">{label}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{desc}</p>
            </div>
        </div>
        <button
            onClick={() => onChange(!checked)}
            className={`w-10 h-5 rounded-full p-0.5 transition-colors ${checked ? 'bg-cyan-500' : 'bg-slate-700'}`}
        >
            <motion.div
                animate={{ x: checked ? 20 : 0 }}
                className="w-4 h-4 bg-white rounded-full shadow-sm"
            />
        </button>
    </div>
);

const ModeBtn = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded border transition-all
            ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]' : 'border-white/10 text-slate-500 bg-slate-950/50 hover:border-white/20 hover:text-white'}`}
    >
        {children}
    </button>
);

export default SettingsModal;
