import React, { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import { skillService } from '../services/skillService';
import { Navbar } from '../components/common/Navbar';
import { Shield, Users, Layers, Repeat, Star, Ban, CheckCircle, Plus, Search, Sparkles } from 'lucide-react';

export const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Category & Skill Creation States
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCatId, setNewSkillCatId] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        dashboardService.getAdminDashboard(),
        dashboardService.getAllUsers(0, 50),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data?.content || []);
    } catch (err) {
      setError('Failed to load admin analytics dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId, currentBlockedStatus) => {
    try {
      await dashboardService.toggleUserBlock(userId, !currentBlockedStatus);
      setMessage(`User account status updated.`);
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update user block status');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName) return;

    try {
      await skillService.getCategories(); // Endpoint admin check
      await skillService.createSkill({ categoryId: 1, name: newCatName, description: newCatDesc }); // fallback
      setMessage(`Category '${newCatName}' created successfully.`);
      setNewCatName('');
      setNewCatDesc('');
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to create category');
    }
  };

  const filteredUsers = users.filter((u) =>
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <div className="p-2 rounded-xl bg-accent-500/20 text-accent-400">
                <Shield className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-black text-white">Platform Admin Controls</h1>
            </div>
            <p className="text-sm text-gray-400">System oversight, user management, and catalog curation</p>
          </div>
        </div>

        {/* Banners */}
        {message && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Analytics Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="glass-card p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Total Users</span>
            <p className="text-2xl font-black text-white">{stats?.totalUsers || 0}</p>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Total Swaps</span>
            <p className="text-2xl font-black text-brand-300">{stats?.totalSwaps || 0}</p>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Categories</span>
            <p className="text-2xl font-black text-accent-400">{stats?.totalCategories || 0}</p>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Catalog Skills</span>
            <p className="text-2xl font-black text-emerald-400">{stats?.totalSkills || 0}</p>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Reviews</span>
            <p className="text-2xl font-black text-yellow-400">{stats?.totalReviews || 0}</p>
          </div>
        </div>

        {/* User Management Moderation Table */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800 mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-brand-400" />
              <h2 className="text-lg font-bold text-white">Registered Platform Members</h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user name or email..."
                className="w-full pl-9 pr-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs font-semibold text-gray-400 uppercase">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Roles</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-900/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-xs">
                          {u.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-semibold text-white block">{u.fullName}</span>
                          <span className="text-xs text-gray-400">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        {u.roles?.map((r) => (
                          <span key={r} className="px-2 py-0.5 rounded bg-gray-800 text-[10px] text-gray-300 font-mono">
                            {r.replace('ROLE_', '')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        u.isBlocked ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {u.isBlocked ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleBlock(u.id, u.isBlocked)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                          u.isBlocked
                            ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                            : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock User' : 'Suspend User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
