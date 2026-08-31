import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { Navbar } from '../components/common/Navbar';
import { AddSkillModal } from '../components/skills/AddSkillModal';
import { User, Mail, MapPin, Briefcase, Calendar, Upload, Plus, Trash2, Edit3, CheckCircle2, GraduationCap, BookOpen, Star, AlertCircle } from 'lucide-react';

export const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState('TEACH');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form edit states
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('INTERMEDIATE');
  const [availability, setAvailability] = useState('Weekends');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await userService.getMyProfile();
      const p = res.data;
      setProfile(p);
      setFullName(p.fullName || '');
      setBio(p.bio || '');
      setLocation(p.location || '');
      setExperienceLevel(p.experienceLevel || 'INTERMEDIATE');
      setAvailability(p.availability || 'Weekends');
    } catch (err) {
      setError('Failed to load user profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await userService.updateProfile({
        fullName,
        bio,
        location,
        experienceLevel,
        availability,
      });

      setProfile(res.data);
      setUser({ ...user, fullName: res.data.fullName });
      setEditing(false);
      setMessage('Profile details updated successfully');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      setError('');
      const res = await userService.uploadAvatar(file);
      const newAvatarUrl = res.data.profilePictureUrl;
      setProfile((prev) => ({ ...prev, profilePictureUrl: newAvatarUrl }));
      setMessage('Profile picture updated successfully');
    } catch (err) {
      setError(err.message || 'Failed to upload avatar image');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveSkill = async (userSkillId) => {
    try {
      await userService.removeMySkill(userSkillId);
      fetchProfile();
      setMessage('Skill removed from profile');
    } catch (err) {
      setError(err.message || 'Failed to remove skill');
    }
  };

  const openAddSkillModal = (type) => {
    setModalDefaultType(type);
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* Success Alert */}
        {message && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>{message}</span>
            </div>
            <button onClick={() => setMessage('')} className="text-xs text-emerald-400 hover:underline">Dismiss</button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Header Profile Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800 relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 relative z-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
              {/* Profile Avatar Container with File Upload Overlay */}
              <div className="relative group">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-brand-600 to-accent-600 text-white font-black text-4xl flex items-center justify-center shadow-2xl shadow-brand-500/30 overflow-hidden border-2 border-brand-500/30">
                  {profile?.profilePictureUrl ? (
                    <img src={profile.profilePictureUrl} alt={profile.fullName} className="w-full h-full object-cover" />
                  ) : (
                    profile?.fullName?.charAt(0).toUpperCase()
                  )}
                </div>

                <label className="absolute inset-0 bg-black/60 rounded-3xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-semibold">
                  <Upload className="w-6 h-6 mb-1 text-brand-300" />
                  {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{profile?.fullName}</h1>
                  <span className="px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold">
                    {profile?.experienceLevel || 'Intermediate'}
                  </span>
                </div>

                <p className="text-sm text-gray-300 max-w-xl mb-4 leading-relaxed">
                  {profile?.bio || 'No bio specified yet. Click Edit Profile to add a summary about your skills and interest.'}
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-gray-500" /> {profile?.email}</span>
                  {profile?.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-500" /> {profile?.location}</span>}
                  {profile?.availability && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-gray-500" /> {profile?.availability}</span>}
                </div>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className="px-5 py-2.5 rounded-xl bg-gray-900/80 hover:bg-gray-800 text-white text-sm font-semibold border border-gray-800 transition-all flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4 text-brand-400" />
              <span>{editing ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {/* Edit Profile Form */}
        {editing && (
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brand-500/30 mb-8 animate-fade-in">
            <h3 className="text-lg font-bold text-white mb-6">Edit Profile Details</h3>
            <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Bio / Overview</label>
                <textarea
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your expertise, projects, and what you hope to learn on SkillSwap..."
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Availability</label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g., Weekends, Evenings after 6 PM"
                  className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
                />
              </div>

              <div className="md:col-span-2 flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-800 text-gray-400 font-semibold text-sm hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Skills Columns: Teach vs Learn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Skills I Can Teach */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800">
            <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Skills I Can Teach</h3>
                  <p className="text-xs text-gray-400">Your areas of expertise</p>
                </div>
              </div>
              <button
                onClick={() => openAddSkillModal('TEACH')}
                className="p-2.5 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Skill
              </button>
            </div>

            {profile?.teachSkills?.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                No teaching skills added yet. Click "Add Skill" to share your expertise.
              </div>
            ) : (
              <div className="space-y-3">
                {profile?.teachSkills?.map((s) => (
                  <div key={s.id} className="glass-card p-4 rounded-2xl border border-gray-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">{s.skillName}</span>
                        <span className="px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-300 text-[10px] font-semibold border border-brand-500/20">
                          {s.proficiency}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 block mt-1">
                        Category: {s.categoryName} • {s.yearsOfExperience} yrs exp
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveSkill(s.id)}
                      className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Remove Skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skills I Want to Learn */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800">
            <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Skills I Want to Learn</h3>
                  <p className="text-xs text-gray-400">Skills you wish to master</p>
                </div>
              </div>
              <button
                onClick={() => openAddSkillModal('LEARN')}
                className="p-2.5 rounded-xl bg-accent-500/10 hover:bg-accent-500/20 text-accent-300 border border-accent-500/30 text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <Plus className="w-4 h-4" /> Add Skill
              </button>
            </div>

            {profile?.learnSkills?.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                No learning goals added yet. Click "Add Skill" to set what you want to learn.
              </div>
            ) : (
              <div className="space-y-3">
                {profile?.learnSkills?.map((s) => (
                  <div key={s.id} className="glass-card p-4 rounded-2xl border border-gray-800/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">{s.skillName}</span>
                        <span className="px-2 py-0.5 rounded-md bg-accent-500/10 text-accent-300 text-[10px] font-semibold border border-accent-500/20">
                          Target: {s.proficiency}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 block mt-1">
                        Category: {s.categoryName}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveSkill(s.id)}
                      className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Remove Skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add Skill Modal */}
      <AddSkillModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSkillAdded={fetchProfile}
        defaultType={modalDefaultType}
      />
    </div>
  );
};
