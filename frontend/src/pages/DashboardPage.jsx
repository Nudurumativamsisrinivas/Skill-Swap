import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { Navbar } from '../components/common/Navbar';
import { User, Shield, CheckCircle2, Repeat, MessageSquare, Star, ArrowUpRight, Clock, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getUserDashboard();
      setDashData(res.data);
    } catch (err) {
      console.error('Failed to load user dashboard data', err);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* Welcome Header Banner */}
        <div className="glass-panel p-8 rounded-3xl border border-gray-800 relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center space-x-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-xl shadow-brand-500/20">
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">Welcome back, {user?.fullName}!</h1>
                  {user?.roles?.includes('ROLE_ADMIN') && (
                    <span className="px-2.5 py-0.5 rounded-md bg-accent-500/20 border border-accent-500/30 text-accent-300 text-xs font-bold uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400 mt-1">{user?.email} • Account Active</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Link
                to="/profile"
                className="px-4 py-2.5 rounded-xl bg-gray-800/80 hover:bg-gray-800 text-white text-sm font-semibold border border-gray-700 transition-all"
              >
                Edit Profile
              </Link>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-sm font-semibold shadow-lg shadow-brand-500/20 transition-all flex items-center gap-1.5"
              >
                <span>Find Skills</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Dashboard Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="glass-card p-5 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase text-gray-400">Active Swaps</span>
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400">
                <Repeat className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-white">{dashData?.totalActiveSwaps || 0}</p>
            <span className="text-xs text-gray-500 mt-1 block">Ongoing exchange requests</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase text-gray-400">Pending Requests</span>
              <div className="p-2 rounded-xl bg-yellow-500/10 text-yellow-400">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-white">{dashData?.totalPendingRequests || 0}</p>
            <span className="text-xs text-gray-500 mt-1 block">Awaiting response</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase text-gray-400">Completed Swaps</span>
              <div className="p-2 rounded-xl bg-accent-500/10 text-accent-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-white">{dashData?.totalCompletedSwaps || 0}</p>
            <span className="text-xs text-gray-500 mt-1 block">Successful exchanges</span>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase text-gray-400">Average Rating</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Star className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-white">
              {dashData?.averageRating ? dashData.averageRating.toFixed(1) : '5.0'} ★
            </p>
            <span className="text-xs text-gray-500 mt-1 block">Based on peer reviews</span>
          </div>
        </div>


        {/* Profile Completion Callout */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Complete your skill profile</h3>
            <p className="text-sm text-gray-400">Add skills you can teach and skills you want to learn so other members can find and request swaps with you.</p>
          </div>
          <Link
            to="/profile"
            className="px-5 py-2.5 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 border border-brand-500/30 text-sm font-semibold whitespace-nowrap transition-all"
          >
            Update Profile Skills
          </Link>
        </div>
      </main>
    </div>
  );
};
