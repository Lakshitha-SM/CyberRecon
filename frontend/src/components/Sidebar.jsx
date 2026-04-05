import React from 'react';
import {
    LayoutDashboard, Radio, FileText, Database, ShieldAlert,
    Wifi, Activity, Cpu, UserPlus, Globe,
    Target, Beaker, Terminal, AlertTriangle,
    Crown, Eye, X
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

/* ─── Menu definition ──────────────────────────────────────────────────────── */
const ALL_MENU_ITEMS = [
    // Viewer home
    { name: 'Safety Dashboard', icon: <Eye size={20} />,           path: '/viewer-dashboard',   roles: ['viewer'],               badge: 'L1', badgeColor: 'text-green-400 bg-green-500/10' },
    // Admin home
    { name: 'Admin Dashboard',  icon: <Crown size={20} />,         path: '/admin-dashboard',    roles: ['admin'],                badge: 'L5', badgeColor: 'text-red-400   bg-red-500/10'   },
    // Analyst home (also visible to admin via /analyst-dashboard)
    { name: 'Mission Center',   icon: <LayoutDashboard size={20}/>, path: '/',                   roles: ['analyst'],              badge: 'L3', badgeColor: 'text-cyan-400 bg-cyan-500/10' },
    { name: 'Analyst Center',   icon: <LayoutDashboard size={20}/>, path: '/analyst-dashboard',  roles: ['admin'] },

    // Analyst + Admin tools
    { name: 'Live Scan',          icon: <Radio size={20} />,         path: '/scan',               roles: ['admin','analyst'] },
    { name: 'Reports',            icon: <FileText size={20} />,      path: '/reports',            roles: ['admin','analyst'] },
    { name: 'OSINT Database',     icon: <Database size={18} />,      path: '/osint',              roles: ['admin','analyst'] },
    { name: 'Threat Intel',       icon: <ShieldAlert size={20} />,   path: '/threats',            roles: ['admin','analyst'] },
    { name: 'Connected Devices',  icon: <Wifi size={20} />,          path: '/devices',            roles: ['admin','analyst'] },
    { name: 'IoT Monitor',        icon: <Cpu size={20} />,           path: '/iot-monitor',        roles: ['admin','analyst'] },
    { name: 'Simulation Lab',     icon: <Beaker size={18} />,        path: '/security-simulation', roles: ['admin','analyst'] },
    { name: 'Cyber Assistant',    icon: <ShieldAlert size={18} />,   path: '/cyber-assistant',   roles: ['admin','analyst'] },

    // All roles
    { name: 'Global Threat Map',  icon: <Globe size={20} />,         path: '/threat-map',         roles: ['admin','analyst','viewer'] },
    { name: 'Cyber Console',      icon: <Terminal size={18} />,      path: '/cyber-console',      roles: ['admin','analyst','viewer'] },
    { name: 'Phishing Scanner',   icon: <AlertTriangle size={18} />, path: '/phishing-scanner',   roles: ['admin','analyst','viewer'] },
    { name: 'Police Locator',     icon: <Target size={18} />,        path: '/police-locator',     roles: ['admin','analyst','viewer'] },

    // Admin only
    { name: 'User Management',    icon: <UserPlus size={20} />,      path: '/users',              roles: ['admin'] },
];

/* ─── Sidebar root ──────────────────────────────────────────────────────────── */
const Sidebar = ({ isOpen, onClose }) => {
    const userStr = localStorage.getItem('user');
    const user    = userStr ? JSON.parse(userStr) : {};
    const role    = user.role || 'viewer';

    const items = ALL_MENU_ITEMS.filter(item => item.roles.includes(role));

    return (
        <>
            {/* Desktop — always visible on lg+ */}
            <aside className="hidden lg:flex w-64 flex-shrink-0 bg-slate-900 border-r border-cyan-500/20 flex-col h-screen sticky top-0 overflow-y-auto">
                <SidebarContent role={role} items={items} />
            </aside>

            {/* Mobile drawer */}
            <div
                className={`
                    fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-cyan-500/20
                    flex flex-col h-screen overflow-y-auto
                    transition-transform duration-300 ease-in-out
                    lg:hidden
                    ${isOpen ? 'translate-x-0 shadow-[4px_0_40px_rgba(0,0,0,0.6)]' : '-translate-x-full'}
                `}
                role="navigation"
                aria-label="Mobile sidebar"
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-3 p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
                    aria-label="Close menu"
                >
                    <X size={18} />
                </button>

                <SidebarContent role={role} items={items} onNavClick={onClose} />
            </div>
        </>
    );
};

/* ─── Inner content (shared between desktop + mobile) ───────────────────────── */
const SidebarContent = ({ role, items, onNavClick }) => {
    const roleLabel = role === 'admin' ? 'L5 ADMIN' : role === 'analyst' ? 'L3 ANALYST' : 'L1 VIEWER';
    const roleCls   = role === 'admin'
        ? 'text-red-400 bg-red-500/10 border-red-500/20'
        : role === 'analyst'
            ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
            : 'text-green-400 bg-green-500/10 border-green-500/20';

    return (
        <div className="flex flex-col h-full p-4 pt-5">

            {/* Logo */}
            <div className="flex items-center gap-3 mb-3 px-2">
                <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shadow-[0_0_10px_#22d3ee] flex-shrink-0">
                    <ShieldAlert size={18} className="text-slate-950" />
                </div>
                <span className="text-xl font-black italic tracking-tighter text-white">RECON</span>
            </div>

            {/* Role badge */}
            <div className={`mx-1 mb-5 px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest ${roleCls}`}>
                {roleLabel} CLEARANCE
            </div>

            {/* Nav items */}
            <nav className="flex-1 space-y-0.5 overflow-y-auto">
                {items.map((item) => (
                    <NavLink
                        key={`${item.path}-${item.name}`}
                        to={item.path}
                        end={item.path === '/'}
                        onClick={onNavClick}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group border border-transparent
                            ${isActive
                                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[inset_0_0_12px_rgba(34,211,238,0.05)]'
                                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white hover:border-slate-700/40'
                            }`
                        }
                    >
                        <span className="flex-shrink-0 group-hover:scale-110 transition-transform">
                            {item.icon}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider flex-1 truncate leading-none">
                            {item.name}
                        </span>
                        {item.badge && (
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md ${item.badgeColor}`}>
                                {item.badge}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer scanner load */}
            <div className="mt-auto pt-4 border-t border-cyan-500/10">
                <div className="p-3 bg-slate-950/50 rounded-xl border border-cyan-500/10">
                    <div className="flex items-center gap-2 text-cyan-500 mb-2">
                        <Activity size={12} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Scanner Load</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                        <div className="bg-cyan-500 h-full w-[45%] shadow-[0_0_6px_#22d3ee] rounded-full" />
                    </div>
                    <p className="text-[9px] text-slate-600 mt-1.5 font-mono">Efficiency: 98.4%</p>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
