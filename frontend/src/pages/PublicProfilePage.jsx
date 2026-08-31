import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userService } from '../services/userService';
import { reviewService } from '../services/reviewService';
import { Navbar } from '../components/common/Navbar';
import { User, Star, MapPin, Award, BookOpen, Clock, Calendar, Repeat, MessageSquare } from 'lucide-react';
import { CreateSwapModal } from '../components/swaps/CreateSwapModal';

export const PublicProfilePage = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Swap Modal state
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const [profileRes, reviewsRes] = await Promise.all([
        userService.getUserById(userId),
        reviewService.getUserReviews(userId)
      ]);
      setProfile(profileRes.data);
      setReviews(reviewsRes.data || []);
    } catch (err) {
      console.error('Failed to load user profile details', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
          <h3 className="text-xl font-bold text-white mb-2">User Profile Not Found</h3>
          <p className="text-gray-400 text-sm mb-4">The profile you are trying to view does not exist or has been removed.</p>
          <Link to="/explore" className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8">
        
        {/* Profile Card Header Banner */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800 mb-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 z-10">
            <div className="w-24 h-24 rounded-2xl bg-brand-600 text-white font-black text-4xl flex items-center justify-center shadow-lg shadow-brand-600/10">
              {profile.profilePictureUrl ? (
                <img src={profile.profilePictureUrl} alt={profile.fullName} className="w-full h-full rounded-2xl object-cover" />
              ) : (
                profile.fullName?.charAt(0).toUpperCase()
              )}
            </div>

            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{profile.fullName}</h1>
              <p className="text-xs text-brand-300 font-semibold mt-1.5 flex items-center justify-center sm:justify-start gap-1">
                ⭐ {profile.averageRating ? profile.averageRating.toFixed(1) : '5.0'} Rating ({reviews.length} reviews)
              </p>
              
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3 text-xs text-gray-400">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-500" /> {profile.location}
                  </span>
                )}
                {profile.availability && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-500" /> {profile.availability}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-gray-500" /> Member since {new Date(profile.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsSwapModalOpen(true)}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-sm font-bold shadow-lg shadow-brand-500/25 transition-all flex items-center gap-2 z-10"
          >
            <Repeat className="w-4 h-4" /> Propose Skill Swap
          </button>
        </div>

        {/* Profile Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Bio & Teach/Learn Skills */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Bio Card */}
            {profile.bio && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gray-800">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-brand-400" /> About {profile.fullName.split(' ')[0]}
                </h2>
                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                  {profile.bio}
                </p>
              </div>
            )}

            {/* Skills grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Teach Skills */}
              <div className="glass-panel p-6 rounded-3xl border border-gray-800">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-brand-400" /> Skills I Teach
                </h3>
                {profile.teachSkills?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No skills listed to teach yet.</p>
                ) : (
                  <div className="space-y-3">
                    {profile.teachSkills.map((s) => (
                      <div key={s.id} className="p-3 bg-gray-900/60 border border-gray-850 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-white text-xs block">{s.skillName}</span>
                          <span className="text-[10px] text-gray-500 block">{s.categoryName}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 text-[10px] font-semibold border border-brand-500/20">
                          {s.proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Learn Skills */}
              <div className="glass-panel p-6 rounded-3xl border border-gray-800">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-accent-400" /> Skills I Want to Learn
                </h3>
                {profile.learnSkills?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No learning interests listed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {profile.learnSkills.map((s) => (
                      <div key={s.id} className="p-3 bg-gray-900/60 border border-gray-850 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-white text-xs block">{s.skillName}</span>
                          <span className="text-[10px] text-gray-500 block">{s.categoryName}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-accent-500/10 text-accent-400 text-[10px] font-semibold border border-accent-500/20">
                          {s.proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Right Column: Reviews & Ratings */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-gray-800 flex flex-col h-full">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" /> Peer Reviews & Feedback
              </h3>

              {reviews.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500 text-xs">
                  <MessageSquare className="w-8 h-8 text-gray-600 mb-2" />
                  No reviews submitted yet for {profile.fullName.split(' ')[0]}.
                </div>
              ) : (
                <div className="space-y-4 overflow-y-auto max-h-[400px]">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-gray-900/40 border border-gray-850 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white text-xs">{rev.reviewerName}</span>
                        <div className="flex items-center text-yellow-400 text-xs font-semibold gap-0.5">
                          <Star className="w-3 h-3 fill-current" /> {rev.rating}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 italic">"{rev.comment}"</p>
                      <span className="text-[10px] text-gray-500 block mt-2 text-right">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </main>

      {/* Propose Swap Modal */}
      <CreateSwapModal
        isOpen={isSwapModalOpen}
        onClose={() => setIsSwapModalOpen(false)}
        targetUser={profile}
      />
    </div>
  );
};
