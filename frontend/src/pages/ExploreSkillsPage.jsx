import React, { useState, useEffect } from 'react';
import { skillService } from '../services/skillService';
import { userService } from '../services/userService';
import { Navbar } from '../components/common/Navbar';
import { Search, Filter, Sparkles, BookOpen, GraduationCap, ChevronRight, Layers, Plus, Repeat, CheckCircle2, Users, UserCheck } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { CreateSwapModal } from '../components/swaps/CreateSwapModal';
import { FindTeachersModal } from '../components/skills/FindTeachersModal';

export const ExploreSkillsPage = () => {
  const [viewMode, setViewMode] = useState('skills'); // Default to 'skills' catalog
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState(new URLSearchParams(window.location.search).get('search') || '');
  
  const [skills, setSkills] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals States
  const [isTeachersModalOpen, setIsTeachersModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [selectedTargetUser, setSelectedTargetUser] = useState(null);

  // Success / Error Feedback
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (viewMode === 'skills') {
      fetchSkills();
    } else {
      fetchTeachers();
    }
  }, [viewMode, selectedCategory, search]);

  const fetchCategories = async () => {
    try {
      const res = await skillService.getCategories();
      setCategories(res.data || []);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const res = await skillService.searchSkills(selectedCategory, search, 0, 20);
      setSkills(res.data?.content || []);
    } catch (err) {
      console.error('Failed to search skills', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await userService.getCommunityMembers(0, 30);
      let memberList = res.data?.content || [];
      
      // Filter out logged-in user from target teacher selection
      if (user) {
        memberList = memberList.filter((m) => m.id !== user.id);
      }
      
      // Search term filter
      if (search) {
        memberList = memberList.filter((m) =>
          m.fullName.toLowerCase().includes(search.toLowerCase()) ||
          m.teachSkills?.some((s) => s.skillName.toLowerCase().includes(search.toLowerCase()))
        );
      }

      setTeachers(memberList);
    } catch (err) {
      console.error('Failed to load community teachers', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAddSkill = async (skillId, skillName, skillType) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await userService.addMySkill({
        skillId,
        skillType,
        proficiency: 'INTERMEDIATE',
        yearsOfExperience: 1,
      });

      setFeedback(`Successfully added "${skillName}" to your ${skillType === 'TEACH' ? 'Teaching' : 'Learning'} skills!`);
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to add skill to profile.');
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleOpenTeachersModal = (skillObj) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedSkill(skillObj);
    setIsTeachersModalOpen(true);
  };

  const handleSelectTeacherFromModal = (teacherObj) => {
    setIsTeachersModalOpen(false);
    setSelectedTargetUser(teacherObj);
    setIsSwapModalOpen(true);
  };

  const handleOpenSwapModalDirect = (targetTeacherUser) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedTargetUser(targetTeacherUser);
    setIsSwapModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-4">
            <Sparkles className="w-4 h-4 text-brand-400" /> Community & Skill Exchange
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
            {viewMode === 'skills' ? 'Explore Skill Catalog' : 'Discover Community Teachers'}
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            {viewMode === 'skills'
              ? 'Find skills you want to learn, see who is teaching them, and request a swap.'
              : 'Select a specific community member and view their teaching skills to propose a swap.'}
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex justify-center mb-8">
          <div className="glass-panel p-1.5 rounded-2xl border border-gray-800 flex items-center space-x-2">
            <button
              onClick={() => setViewMode('skills')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === 'skills'
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" /> Full Skill Catalog
            </button>
            <button
              onClick={() => setViewMode('teachers')}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === 'teachers'
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" /> Community Members & Teachers
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {feedback && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Search Bar */}
        <div className="glass-panel p-4 rounded-2xl border border-gray-800 mb-8 max-w-4xl mx-auto">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-500 absolute left-4 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                viewMode === 'skills'
                  ? 'Search skill catalog (e.g. Java Spring Boot, React, Figma)...'
                  : 'Search members by name or skill (e.g. Alice, Guitar)...'
              }
              className="w-full pl-12 pr-4 py-3 bg-gray-900/90 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-sm"
            />
          </div>
        </div>

        {/* VIEW MODE 1: FULL SKILL CATALOG (DEFAULT) */}
        {viewMode === 'skills' && (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-48 glass-panel rounded-2xl animate-pulse p-6"></div>
              ))}
            </div>
          ) : skills.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl border border-gray-800">
              <Layers className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-1">No Skills Found</h3>
              <p className="text-sm text-gray-400">Try adjusting your search terms.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {skills.map((skill) => (
                <div key={skill.id} className="glass-card p-6 rounded-2xl border border-gray-800 flex flex-col justify-between hover:border-gray-700 transition-all">
                  <div>
                    <span className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-300 text-[11px] font-semibold border border-brand-500/20 mb-3 inline-block">
                      {skill.categoryName}
                    </span>

                    <h3 className="text-lg font-bold text-white mb-2">{skill.name}</h3>

                    <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-4">
                      {skill.description || 'Master this skill through interactive 1-on-1 peer exchange sessions.'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-gray-800">
                    <button
                      onClick={() => handleOpenTeachersModal(skill)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-xs font-bold shadow-md shadow-brand-500/15 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" /> Find Teachers
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleQuickAddSkill(skill.id, skill.name, 'TEACH')}
                        className="py-2 rounded-xl bg-gray-900 hover:bg-brand-600/20 hover:text-brand-300 text-gray-300 text-[11px] font-semibold border border-gray-800 transition-all flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Teach This
                      </button>
                      <button
                        onClick={() => handleQuickAddSkill(skill.id, skill.name, 'LEARN')}
                        className="py-2 rounded-xl bg-gray-900 hover:bg-accent-600/20 hover:text-accent-300 text-gray-300 text-[11px] font-semibold border border-gray-800 transition-all flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Learn This
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* VIEW MODE 2: COMMUNITY MEMBERS & TEACHERS */}
        {viewMode === 'teachers' && (
          loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 glass-panel rounded-3xl animate-pulse p-6"></div>
              ))}
            </div>
          ) : teachers.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl border border-gray-800">
              <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-1">No Community Teachers Found</h3>
              <p className="text-sm text-gray-400">Be the first to add teaching skills to your profile!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teachers.map((teacher) => (
                <div key={teacher.id} className="glass-card p-6 rounded-3xl border border-gray-800 flex flex-col justify-between">
                  <div>
                    {/* User Header */}
                    <Link to={`/profile/${teacher.id}`} className="flex items-center space-x-3 mb-4 group/header cursor-pointer">
                      <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-extrabold text-lg flex items-center justify-center flex-shrink-0 group-hover/header:scale-105 transition-transform">
                        {teacher.profilePictureUrl ? (
                          <img src={teacher.profilePictureUrl} alt={teacher.fullName} className="w-full h-full rounded-2xl object-cover" />
                        ) : (
                          teacher.fullName?.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base group-hover/header:text-brand-300 transition-colors">{teacher.fullName}</h3>
                        <span className="text-xs text-yellow-400 font-semibold flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {teacher.averageRating ? teacher.averageRating.toFixed(1) : '5.0'} Rating
                        </span>
                      </div>
                    </Link>


                    {teacher.bio && (
                      <p className="text-xs text-gray-400 mb-4 line-clamp-2 leading-relaxed">
                        "{teacher.bio}"
                      </p>
                    )}

                    {/* Teach Skills List */}
                    <div className="mb-4">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-2">
                        Teaches:
                      </span>
                      {teacher.teachSkills?.length === 0 ? (
                        <span className="text-xs text-gray-500 italic">No skills listed yet</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {teacher.teachSkills?.map((s) => (
                            <span key={s.id} className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-300 text-xs font-semibold border border-brand-500/20">
                              {s.skillName} ({s.proficiency})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenSwapModalDirect(teacher)}
                    disabled={teacher.teachSkills?.length === 0}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-xs font-bold shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-40"
                  >
                    <Repeat className="w-4 h-4" />
                    <span>Propose Swap with {teacher.fullName.split(' ')[0]}</span>
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </main>

      {/* Find Teachers Modal */}
      {selectedSkill && (
        <FindTeachersModal
          isOpen={isTeachersModalOpen}
          onClose={() => setIsTeachersModalOpen(false)}
          skill={selectedSkill}
          onSelectTeacher={handleSelectTeacherFromModal}
        />
      )}

      {/* Proposal Swap Modal targeting specific user */}
      {selectedTargetUser && (
        <CreateSwapModal
          isOpen={isSwapModalOpen}
          onClose={() => setIsSwapModalOpen(false)}
          targetUser={selectedTargetUser}
          onRequestSent={() => {
            setFeedback(`Swap Proposal sent to ${selectedTargetUser.fullName}! Check "My Swaps" -> "Outgoing Sent".`);
            setTimeout(() => setFeedback(''), 5000);
          }}
        />
      )}
    </div>
  );
};
