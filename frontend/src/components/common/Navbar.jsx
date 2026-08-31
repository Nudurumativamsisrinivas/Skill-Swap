import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Code2, User, LogOut, LayoutDashboard, Repeat, MessageSquare, Shield, Menu, X } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-gray-800/80 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-accent-600 flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-300">
            <Code2 className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-brand-300">
              SkillSwap
            </span>
            <span className="text-[10px] text-gray-400 -mt-1 font-medium tracking-wider uppercase">Peer Exchange</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1">
          <Link
            to="/"
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              isActive('/') ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            Home
          </Link>
          <Link
            to="/explore"
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              isActive('/explore') ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            Explore Skills
          </Link>
          {isAuthenticated && (
            <>
              <Link
                to="/dashboard"
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive('/dashboard') ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/swaps"
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive('/swaps') ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                My Swaps
              </Link>
              <Link
                to="/chat"
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive('/chat') ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                Messages
              </Link>

            </>
          )}
        </nav>

        {/* Right Auth Action Controls */}
        <div className="hidden md:flex items-center space-x-3">
          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-3 py-1.5 rounded-lg bg-accent-500/10 border border-accent-500/30 text-accent-400 text-xs font-semibold flex items-center gap-1.5 hover:bg-accent-500/20 transition-all"
                >
                  <Shield className="w-3.5 h-3.5" /> Admin Panel
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center space-x-2.5 p-1.5 pr-3 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition-all"
              >
                <div className="w-8 h-8 rounded-lg bg-brand-600 text-white font-bold text-sm flex items-center justify-center">
                  {user?.fullName?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-200">{user?.fullName?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:text-white transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 shadow-lg shadow-brand-500/25 transition-all hover:scale-[1.02]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>
    </header>
  );
};
