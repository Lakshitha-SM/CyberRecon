import React, { useState, useEffect } from 'react';
import { Shield, Bell, Settings, User, Terminal, LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AlertDropdown from './AlertDropdown';
import SettingsModal from './SettingsModal';
import { userAPI } from '../services/api';

const Navbar = ({ onHamburger }) => {
    const [isAlertOpen, setIsAlertOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    useEffect(() => {
        const fetchUnread = async () => {
            try {
                const { data } = await userAPI.getAlerts();
                const unread = data.filter(a => !a.read).length;
                setUnreadCount(unread);
            } catch (err) {
                // silently fail – alerts are non-critical
            }
        };

        fetchUnread();
        const interval = setInterval(fetchUnread, 10000);
        return () => clearInterval(interval);
    }, []);

    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const roleLabelMap = { admin: 'L5 (ADMIN)', analyst: 'L3 (ANALYST)', viewer: 'L1 (VIEWER)' };

    return (
        <nav className="h-16 bg-slate-900 border-b border-cyan-500/30 flex items-center justify-between px-4 md:px-8 sticky top-0 z-30 shadow-[0_4px_15px_rgba(0,0,0,0.4)] flex-shrink-0">

            {/* Left — hamburger (mobile only) + status */}
            <div className="flex items-center gap-3">
                {/* Hamburger — visible only on mobile */}
                <button
                    id="sidebar-hamburger"
                    onClick={onHamburger}
                    className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
                    aria-label="Toggle sidebar"
                >
                    <Menu size={20} />
                </button>

                <Terminal className="text-cyan-400 w-5 h-5 animate-pulse hidden sm:block" />
                <div className="h-4 w-[1px] bg-slate-700 hidden sm:block" />
                <div className="hidden sm:flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Node Status:</span>
                    <span className="text-[10px] font-bold uppercase text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                        Operational
                    </span>
                </div>
            </div>

            {/* Right — alerts, settings, user */}
            <div className="flex items-center gap-5 md:gap-8">
                <div className="flex items-center gap-4 text-slate-400 relative">
                    {/* Bell */}
                    <div
                        className="relative cursor-pointer hover:text-cyan-400 transition-colors"
                        onClick={() => setIsAlertOpen(!isAlertOpen)}
                        aria-label="Alerts"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900 shadow-[0_0_8px_#ef4444]" />
                        )}
                    </div>
                    <AlertDropdown
                        isOpen={isAlertOpen}
                        onClose={() => setIsAlertOpen(false)}
                        unreadCount={unreadCount}
                        setUnreadCount={setUnreadCount}
                    />

                    <Settings
                        onClick={() => setIsSettingsOpen(true)}
                        size={20}
                        className="hover:text-cyan-400 cursor-pointer transition-colors hidden sm:block"
                        aria-label="Settings"
                    />
                </div>

                {/* User info + logout */}
                <div className="flex items-center gap-3 pl-4 md:pl-6 border-l border-slate-800">
                    <div className="text-right hidden md:flex flex-col justify-center">
                        <span className="text-[11px] font-black uppercase text-white leading-none">
                            {userData.name || 'Unknown Operative'}
                        </span>
                        <span className="text-[9px] font-bold text-cyan-600 uppercase tracking-widest mt-1 leading-none">
                            {roleLabelMap[userData.role] || 'L1 (VIEWER)'}
                        </span>
                    </div>
                    <div className="group relative">
                        <div className="w-9 h-9 border-2 border-cyan-500/50 rounded-lg p-0.5 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer">
                            <div className="w-full h-full bg-slate-800 rounded flex items-center justify-center text-cyan-400">
                                <User size={18} />
                            </div>
                        </div>
                        {/* Logout dropdown */}
                        <div className="absolute right-0 top-full mt-2 hidden group-hover:block animate-in fade-in slide-in-from-top-2">
                            <button
                                onClick={handleLogout}
                                className="bg-slate-900 border border-red-500/30 text-red-400 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-red-500/10 flex items-center gap-2 shadow-2xl whitespace-nowrap"
                            >
                                <LogOut size={12} />
                                Terminate Session
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </nav>
    );
};

export default Navbar;
