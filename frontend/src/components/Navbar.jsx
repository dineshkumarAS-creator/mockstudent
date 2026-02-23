/**
 * Navbar.jsx — Clinical Workstation Top Bar
 *
 * Styled as a radiology-workstation header with:
 *  - Live status indicator
 *  - Navigation links with active-line indicator
 *  - User/logout section
 *  - Framer Motion entrance animation
 */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import Logo from './Logo';

const NAV_LINKS = [
    { to: '/', label: 'Home' },
    { to: '/upload', label: 'Scan', protected: true },
    { to: '/history', label: 'History', protected: true },
];

export default function Navbar() {
    const { isAuthenticated, user, logout } = useAuth();
    const location = useNavigate ? useLocation() : { pathname: '/' };
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setMenuOpen(false);
    };

    const visibleLinks = NAV_LINKS.filter(l => !l.protected || isAuthenticated);

    return (
        <motion.header
            className="sticky top-0 z-50 border-b"
            style={{
                background: 'rgba(4,6,13,0.85)',
                backdropFilter: 'blur(24px)',
                borderColor: 'rgba(32,72,140,0.25)',
            }}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-6">

                {/* Logo + brand */}
                <Link to="/" className="flex items-center gap-3 flex-shrink-0">
                    <div className="w-8 h-8 text-[var(--teal-400)]">
                        <Logo className="w-full h-full" />
                    </div>
                    <div className="hidden sm:flex flex-col leading-none">
                        <span
                            className="font-bold text-base text-white"
                            style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.03em' }}
                        >
                            IrisAI
                        </span>
                        <span className="text-label text-slate-600" style={{ fontSize: '9px' }}>
                            CLINICAL INTELLIGENCE
                        </span>
                    </div>
                </Link>

                {/* Live status badge */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full border text-[9px] font-bold uppercase tracking-widest"
                    style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)', color: 'var(--emerald-400)' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--emerald-400)] animate-pulse" />
                    SYSTEM ONLINE
                </div>

                {/* Nav links */}
                <nav className="hidden md:flex items-center gap-1">
                    {visibleLinks.map(link => {
                        const active = location.pathname === link.to;
                        return (
                            <Link
                                key={link.to}
                                to={link.to}
                                className="relative px-4 py-2 text-sm font-semibold transition-colors rounded-lg"
                                style={{ color: active ? 'var(--teal-300)' : '#64748B' }}
                            >
                                {active && (
                                    <motion.div
                                        layoutId="nav-active"
                                        className="absolute inset-0 rounded-lg"
                                        style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.15)' }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                                    />
                                )}
                                <span className="relative z-10">{link.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Right: auth */}
                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <>
                            <div className="hidden sm:flex items-center gap-2 text-sm">
                                <div className="w-7 h-7 rounded-full bg-[var(--teal-500)]/10 border border-[var(--teal-500)]/20 flex items-center justify-center text-[var(--teal-400)] text-xs font-bold">
                                    {user?.email?.[0]?.toUpperCase() ?? 'U'}
                                </div>
                                <span className="text-slate-400 text-xs">{user?.email}</span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn-clinical btn-clinical-secondary text-xs px-4 py-2"
                            >
                                Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-sm text-slate-400 hover:text-white transition-colors font-medium hidden sm:block"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="btn-clinical btn-clinical-primary text-xs px-4 py-2"
                            >
                                Get Started
                            </Link>
                        </>
                    )}

                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-slate-400 hover:text-white"
                        onClick={() => setMenuOpen(v => !v)}
                    >
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        className="md:hidden border-t"
                        style={{ background: 'rgba(4,6,13,0.97)', borderColor: 'rgba(32,72,140,0.2)' }}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        <div className="px-4 py-4 space-y-2">
                            {visibleLinks.map(link => (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                                >
                                    {link.label}
                                </Link>
                            ))}
                            {isAuthenticated ? (
                                <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-all">
                                    Sign out
                                </button>
                            ) : (
                                <>
                                    <Link to="/login" className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5" onClick={() => setMenuOpen(false)}>Login</Link>
                                    <Link to="/register" className="block px-4 py-3 rounded-xl text-sm font-semibold text-[var(--teal-400)] hover:bg-[var(--teal-ghost)]" onClick={() => setMenuOpen(false)}>Get Started</Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
