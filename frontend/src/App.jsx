import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { useAuth } from './context/AuthContext';
import { userService } from './services/userService';
import { swapService } from './services/swapService';
import { 
  Search, BookOpen, GraduationCap, Repeat, Users, Star, 
  ArrowRight, Sparkles, CheckCircle2, XCircle, ArrowUpRight, 
  MessageSquare, Plus, Check, X, ShieldCheck, Activity 
} from 'lucide-react';
import api from './services/api';

// Optional expandable infrastructure checker at the footer for testing
function TechStatusCollapsible() {
  const [isOpen, setIsOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && !health) {
      api.get('/health')
        .then((res) => {
          setHealth(res.data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message || 'Failed to connect to backend server');
          setLoading(false);
        });
    }
  }, [isOpen, health]);

  return (
    <div className="w-full max-w-4xl mx-auto mt-16 px-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 px-6 rounded-xl bg-gray-900/40 border border-gray-800/80 hover:border-gray-700/80 text-xs text-gray-500 hover:text-gray-300 transition-all font-mono"
      >
        <span className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-brand-500" />
          [SYSTEM INFRASTRUCTURE DIAGNOSTICS]
        </span>
        <span>{isOpen ? '▲ Collapse' : '▼ Expand'}</span>
      </button>

      {isOpen && (
        <div className="mt-2 p-4 rounded-xl bg-gray-950/80 border border-gray-900 font-mono text-[11px] text-gray-400 space-y-2">
          <p className="text-gray-500">// Connected to MySQL 8.0 & Spring Boot Service</p>
          {loading ? (
            <p className="animate-pulse text-yellow-500">Retrieving metadata...</p>
          ) : error ? (
            <p className="text-red-400">Error: {error}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div><span className="text-brand-400">Application:</span> {health?.application}</div>
              <div><span className="text-brand-400">JDK Version:</span> {health?.javaVersion}</div>
              <div><span className="text-brand-400">Database Engine:</span> MySQL 8.0 (Seeded)</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Search input state
  const [searchQuery, setSearchQuery] = useState('');

  // Dashboard states for authenticated users
  const [mySkills, setMySkills] = useState([]);
  const [pendingSwaps, setPendingSwaps] = useState([]);
  const [recommendedPeople, setRecommendedPeople] = useState([]);
  const [activeTab, setActiveTab] = useState('learning'); // 'learning', 'teaching', 'pending'
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Notifications
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoadingDashboard(true);
      setError('');
      
      // 1. Fetch user's skills
      const skillsRes = await userService.getMySkills();
      setMySkills(skillsRes.data || []);

      // 2. Fetch incoming swap requests
      const swapsRes = await swapService.getIncomingRequests(0, 10);
      const incomingPending = (swapsRes.data?.content || []).filter(
        (req) => req.status === 'PENDING'
      );
      setPendingSwaps(incomingPending);

      // 3. Fetch community members
      const communityRes = await userService.getCommunityMembers(0, 8);
      let list = communityRes.data?.content || [];
      if (user) {
        list = list.filter((m) => m.id !== user.id);
      }
      setRecommendedPeople(list.slice(0, 4)); // Show top 4
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Could not load your exchange dashboard feed.');
    } finally {
      setLoadingDashboard(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handlePopularSkillClick = (skillName) => {
    navigate(`/explore?search=${encodeURIComponent(skillName)}`);
  };

  const handleAcceptSwap = async (swapId, senderName) => {
    try {
      await swapService.acceptRequest(swapId);
      setFeedback(`You accepted the swap request from ${senderName}! A chat room is now open.`);
      setTimeout(() => setFeedback(''), 5000);
      fetchDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to accept swap request.');
    }
  };

  const handleRejectSwap = async (swapId) => {
    try {
      await swapService.rejectRequest(swapId);
      setFeedback('Swap request rejected.');
      setTimeout(() => setFeedback(''), 4000);
      fetchDashboardData();
    } catch (err) {
      setError(err.message || 'Failed to reject swap request.');
    }
  };

  // Filter skills
  const learningSkills = mySkills.filter((s) => s.skillType === 'LEARN');
  const teachingSkills = mySkills.filter((s) => s.skillType === 'TEACH');

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19] text-gray-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 flex flex-col justify-center">
        {feedback && (
          <div className="max-w-4xl mx-auto w-full mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="max-w-4xl mx-auto w-full mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ========================================================
            CASE A: AUTHENTICATED USER HOME DASHBOARD
           ======================================================== */}
        {isAuthenticated ? (
          <div className="space-y-12">
            {/* Top Welcome Banner */}
            <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-gray-800/80 bg-gradient-to-br from-gray-900/60 to-brand-900/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-brand-400 text-xs font-bold uppercase tracking-wider block mb-2">Welcome Back!</span>
                <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
                  Hello, {user?.fullName || 'Member'}! 👋
                </h1>
                <p className="text-gray-400 text-sm sm:text-base max-w-lg">
                  What would you like to learn or exchange today? Let's check your platform activity.
                </p>
              </div>
              <div className="flex gap-3">
                <Link 
                  to="/explore"
                  className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" /> Explore Catalog
                </Link>
                <Link 
                  to="/profile"
                  className="px-5 py-3 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 hover:text-white font-bold text-xs transition-all"
                >
                  Update My Profile
                </Link>
              </div>
            </div>

            {/* Central Search Bar & Tag Section */}
            <div className="max-w-4xl mx-auto w-full text-center space-y-6">
              <h2 className="text-xl font-bold text-white">Find a skill you need help with:</h2>
              
              <form onSubmit={handleSearchSubmit} className="glass-panel p-3 rounded-2xl border border-gray-800 max-w-2xl mx-auto flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for a skill (e.g. Java, React, SQL)..."
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-950/80 border border-gray-900 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-sm"
                  />
                </div>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-all shadow-md"
                >
                  Search
                </button>
              </form>

              {/* Popular Tags */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="text-xs text-gray-500 font-semibold mr-2">Popular Skills:</span>
                {['Java', 'React', 'Python', 'SQL', 'UI/UX', 'Git'].map((skill) => (
                  <button
                    key={skill}
                    onClick={() => handlePopularSkillClick(skill)}
                    className="px-3.5 py-1.5 rounded-full bg-gray-900 border border-gray-800/80 hover:border-brand-500 text-xs text-gray-400 hover:text-white font-medium transition-all"
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            {/* Dashboard Tabs & Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left 2 Columns: Tabs Area */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex border-b border-gray-800">
                  <button
                    onClick={() => setActiveTab('learning')}
                    className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
                      activeTab === 'learning' 
                        ? 'border-brand-500 text-brand-400' 
                        : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    My Learning Interests ({learningSkills.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('teaching')}
                    className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 ${
                      activeTab === 'teaching' 
                        ? 'border-brand-500 text-brand-400' 
                        : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    My Teaching Skills ({teachingSkills.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('pending')}
                    className={`pb-4 px-6 font-bold text-sm transition-all border-b-2 flex items-center gap-2 relative ${
                      activeTab === 'pending' 
                        ? 'border-brand-500 text-brand-400' 
                        : 'border-transparent text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                    Pending Proposals ({pendingSwaps.length})
                    {pendingSwaps.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-brand-500 animate-ping"></span>
                    )}
                  </button>
                </div>

                {/* Tab Contents */}
                {loadingDashboard ? (
                  <div className="h-48 glass-panel rounded-2xl animate-pulse"></div>
                ) : (
                  <div>
                    {/* 1. Learning Skills Tab */}
                    {activeTab === 'learning' && (
                      <div className="space-y-4">
                        {learningSkills.length === 0 ? (
                          <div className="text-center py-10 glass-panel rounded-2xl border border-gray-800/80">
                            <BookOpen className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                            <p className="text-sm text-gray-400 mb-4">You haven't added any skills you want to learn yet.</p>
                            <Link to="/profile" className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-bold text-white hover:border-gray-700 transition-all">
                              + Add Learning Interests
                            </Link>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {learningSkills.map((s) => (
                              <div key={s.id} className="glass-card p-5 rounded-2xl border border-gray-800/80 flex flex-col justify-between hover:border-gray-700/80 transition-all">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-brand-400 tracking-wider block mb-1">
                                    {s.skill?.categoryName || 'General'}
                                  </span>
                                  <h4 className="text-base font-bold text-white mb-2">{s.skill?.name}</h4>
                                  <div className="flex gap-2">
                                    <span className="text-xs text-gray-400">Proficiency:</span>
                                    <span className="text-xs text-brand-300 font-semibold">{s.proficiency}</span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handlePopularSkillClick(s.skill?.name)}
                                  className="w-full mt-4 py-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/20 transition-all flex items-center justify-center gap-1.5"
                                >
                                  <span>Find Teachers</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. Teaching Skills Tab */}
                    {activeTab === 'teaching' && (
                      <div className="space-y-4">
                        {teachingSkills.length === 0 ? (
                          <div className="text-center py-10 glass-panel rounded-2xl border border-gray-800/80">
                            <GraduationCap className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                            <p className="text-sm text-gray-400 mb-4">You haven't added any skills you can teach yet.</p>
                            <Link to="/profile" className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-bold text-white hover:border-gray-700 transition-all">
                              + Add Teaching Skills
                            </Link>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {teachingSkills.map((s) => (
                              <div key={s.id} className="glass-card p-5 rounded-2xl border border-gray-800/80 flex flex-col justify-between hover:border-gray-700/80 transition-all">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider block mb-1">
                                    {s.skill?.categoryName || 'General'}
                                  </span>
                                  <h4 className="text-base font-bold text-white mb-2">{s.skill?.name}</h4>
                                  <div className="space-y-1">
                                    <div className="flex gap-2">
                                      <span className="text-xs text-gray-400">Proficiency:</span>
                                      <span className="text-xs text-emerald-300 font-semibold">{s.proficiency}</span>
                                    </div>
                                    <div className="flex gap-2">
                                      <span className="text-xs text-gray-400">Experience:</span>
                                      <span className="text-xs text-gray-300 font-semibold">{s.yearsOfExperience} Year(s)</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="mt-4 p-2 rounded-xl bg-gray-950/40 text-center text-xs text-gray-500 font-medium">
                                  Listed publicly for swaps
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 3. Pending Swaps Tab */}
                    {activeTab === 'pending' && (
                      <div className="space-y-4">
                        {pendingSwaps.length === 0 ? (
                          <div className="text-center py-10 glass-panel rounded-2xl border border-gray-800/80">
                            <Repeat className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                            <p className="text-sm text-gray-400 mb-2">No pending swap proposals waiting for your review.</p>
                            <Link to="/swaps" className="text-xs text-brand-400 hover:text-brand-300 font-semibold">
                              View all past requests &rarr;
                            </Link>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {pendingSwaps.map((req) => (
                              <div key={req.id} className="glass-card p-5 rounded-2xl border border-gray-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-8 h-8 rounded-lg bg-brand-600 font-extrabold text-white text-xs flex items-center justify-center">
                                      {req.requesterFullName?.charAt(0).toUpperCase()}
                                    </span>
                                    <div>
                                      <h4 className="text-sm font-bold text-white">{req.requesterFullName}</h4>
                                      <p className="text-[10px] text-gray-500">Proposed a skill swap</p>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-300 flex flex-wrap items-center gap-1">
                                    Offers to teach you: <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">{req.offeredSkillName}</span>
                                    <span className="text-gray-500">&bull;</span>
                                    Wants to learn your: <span className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 font-semibold">{req.requestedSkillName}</span>
                                  </div>
                                  {req.message && (
                                    <p className="text-xs text-gray-400 bg-gray-950/40 p-2.5 rounded-xl border border-gray-900 italic">
                                      "{req.message}"
                                    </p>
                                  )}
                                </div>

                                <div className="flex gap-2 w-full sm:w-auto">
                                  <button
                                    onClick={() => handleAcceptSwap(req.id, req.requesterFullName)}
                                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-md shadow-emerald-500/10 transition-all"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Accept
                                  </button>
                                  <button
                                    onClick={() => handleRejectSwap(req.id)}
                                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/20 hover:text-red-400 text-gray-400 font-bold text-xs flex items-center justify-center gap-1 transition-all"
                                  >
                                    <X className="w-3.5 h-3.5" /> Reject
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Recommended profiles to connect with */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-brand-400" />
                  Explore Teachers
                </h3>

                {loadingDashboard ? (
                  <div className="h-64 glass-panel rounded-2xl animate-pulse"></div>
                ) : recommendedPeople.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No other community members found.</p>
                ) : (
                  <div className="space-y-4">
                    {recommendedPeople.map((person) => (
                      <div key={person.id} className="glass-card p-4 rounded-2xl border border-gray-800/80 space-y-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-accent-600 text-white font-bold flex items-center justify-center flex-shrink-0 text-sm">
                            {person.profilePictureUrl ? (
                              <img src={person.profilePictureUrl} alt={person.fullName} className="w-full h-full rounded-xl object-cover" />
                            ) : (
                              person.fullName?.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <Link to={`/profile/${person.id}`} className="text-sm font-bold text-white hover:text-brand-400 transition-colors block">
                              {person.fullName}
                            </Link>
                            <span className="text-[10px] text-yellow-400 font-semibold flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-current" />
                              {person.averageRating ? person.averageRating.toFixed(1) : '5.0'} Rating
                            </span>
                          </div>
                        </div>

                        {person.bio && (
                          <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed italic">
                            "{person.bio}"
                          </p>
                        )}

                        <div className="space-y-1.5 pt-2 border-t border-gray-800/60">
                          {person.teachSkills?.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[9px] text-gray-500 uppercase font-semibold">Teaches:</span>
                              {person.teachSkills.slice(0, 2).map((ts) => (
                                <span key={ts.id} className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                                  {ts.skillName}
                                </span>
                              ))}
                            </div>
                          )}
                          {person.learnSkills?.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="text-[9px] text-gray-500 uppercase font-semibold">Wants:</span>
                              {person.learnSkills.slice(0, 2).map((ls) => (
                                <span key={ls.id} className="text-[10px] px-1.5 py-0.5 rounded bg-accent-500/10 text-accent-300 border border-accent-500/20">
                                  {ls.skillName}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <Link
                          to={`/profile/${person.id}`}
                          className="w-full mt-2 py-2 rounded-xl bg-gray-900 border border-gray-800/80 hover:border-gray-700 text-center text-xs font-bold text-gray-300 hover:text-white transition-all flex items-center justify-center gap-1"
                        >
                          View Profile & Propose
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        ) : (
          /* ========================================================
              CASE B: UNAUTHENTICATED HERO LANDING PAGE
             ======================================================== */
          <div className="text-center max-w-4xl mx-auto space-y-16">
            
            {/* Hero Main Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold">
                <Sparkles className="w-4 h-4 text-brand-400" />
                Empower your journey with Peer-to-Peer Learning
              </div>

              <h1 className="text-4xl sm:text-7xl font-black text-white tracking-tight leading-tight">
                Skill Exchange <br className="hidden sm:inline" />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-400 via-accent-500 to-purple-400">
                  Platform
                </span>
              </h1>

              <p className="text-gray-400 text-base sm:text-xl max-w-2xl mx-auto leading-relaxed">
                Connect with people who can teach what you want to learn — and share what you know.
              </p>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/explore"
                  className="px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 shadow-xl shadow-brand-500/25 transition-all flex items-center space-x-2 hover:scale-[1.02]"
                >
                  <span>Explore Skills</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/register"
                  className="px-8 py-4 rounded-2xl text-base font-bold text-gray-300 hover:text-white bg-gray-900/80 border border-gray-800 hover:border-gray-700 transition-all"
                >
                  Join Community
                </Link>
              </div>
            </div>

            {/* Three Core Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 max-w-5xl mx-auto w-full text-left">
              
              {/* Card 1 */}
              <div className="glass-card p-8 rounded-3xl border border-gray-800 flex flex-col justify-between hover:border-gray-700 transition-all duration-300">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center mb-6 border border-brand-500/20">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Find a Skill</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Discover people who can teach the skills you're looking for. Use our paginated discovery search parameters to narrow down perfect matches.
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="glass-card p-8 rounded-3xl border border-gray-800 flex flex-col justify-between hover:border-gray-700 transition-all duration-300">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-accent-500/10 text-accent-400 flex items-center justify-center mb-6 border border-accent-500/20">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Share Your Skills</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Offer your knowledge and help others learn. Showcase your experience levels, proficiencies, and build up reviews from swap partners.
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="glass-card p-8 rounded-3xl border border-gray-800 flex flex-col justify-between hover:border-gray-700 transition-all duration-300">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-6 border border-purple-500/20">
                    <Repeat className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">Start a Swap</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Send a request and exchange skills with another learner. Once accepted, an encrypted direct messaging room opens to align schedules.
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* System Diagnostics Collapsible component for verification purposes */}
        <TechStatusCollapsible />
      </main>

      <footer className="border-t border-gray-900 py-6 text-center text-xs text-gray-500">
        SkillSwap Production Platform &copy; 2026. Java 21 Spring Boot + MySQL + React.
      </footer>
    </div>
  );
}
