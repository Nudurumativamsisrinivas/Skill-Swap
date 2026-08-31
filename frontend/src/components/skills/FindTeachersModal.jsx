import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import { X, Star, User, Repeat, GraduationCap, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FindTeachersModal = ({ isOpen, onClose, skill, onSelectTeacher }) => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && skill) {
      fetchTeachers();
    }
  }, [isOpen, skill]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await userService.getTeachersForSkill(skill.id);
      setTeachers(res.data || []);
    } catch (err) {
      console.error('Failed to load teachers for skill', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !skill) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-2xl rounded-3xl border border-gray-800 shadow-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-6 flex-shrink-0">
          <div>
            <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 text-[10px] font-semibold border border-brand-500/20 uppercase">
              {skill.categoryName}
            </span>
            <h3 className="text-xl font-bold text-white mt-1">Teachers for: {skill.name}</h3>
            <p className="text-xs text-gray-400">Select a teacher to propose a 1-on-1 skill exchange</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teachers List Container */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 bg-gray-900 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : teachers.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-xs">
              No community members are currently registered to teach "{skill.name}". Be the first to add it on your profile!
            </div>
          ) : (
            teachers.map((teacher) => (
              <div
                key={teacher.id}
                className="glass-card p-5 rounded-2xl border border-gray-800 hover:border-gray-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Teacher Bio & Skills */}
                <div className="flex items-start space-x-4">
                  <Link to={`/profile/${teacher.id}`} className="w-12 h-12 rounded-xl bg-brand-600 text-white font-extrabold text-lg flex items-center justify-center flex-shrink-0 cursor-pointer hover:scale-105 transition-transform">
                    {teacher.profilePictureUrl ? (
                      <img src={teacher.profilePictureUrl} alt={teacher.fullName} className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      teacher.fullName?.charAt(0).toUpperCase()
                    )}
                  </Link>

                  <div>
                    <div className="flex items-center space-x-2">
                      <Link to={`/profile/${teacher.id}`} className="font-bold text-white text-sm hover:text-brand-300 transition-colors cursor-pointer">{teacher.fullName}</Link>
                      <span className="text-xs text-yellow-400 font-semibold flex items-center gap-0.5">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {teacher.averageRating ? teacher.averageRating.toFixed(1) : '5.0'}
                      </span>
                    </div>


                    {teacher.bio && (
                      <p className="text-xs text-gray-400 mt-1 mb-2 line-clamp-1">
                        "{teacher.bio}"
                      </p>
                    )}

                    {/* What they want to learn (for matching!) */}
                    <div className="mt-2">
                      <span className="text-[10px] font-semibold uppercase text-accent-400 tracking-wider block mb-1">
                        Wants to Learn:
                      </span>
                      {teacher.learnSkills?.length === 0 ? (
                        <span className="text-[10px] text-gray-500 italic">No learn interests listed</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {teacher.learnSkills?.slice(0, 3).map((ls) => (
                            <span
                              key={ls.id}
                              className="px-2 py-0.5 rounded bg-accent-500/10 text-accent-300 border border-accent-500/20 text-[10px] font-medium"
                            >
                              {ls.skillName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Propose Button */}
                <button
                  onClick={() => onSelectTeacher(teacher)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 self-stretch sm:self-center flex-shrink-0"
                >
                  <Repeat className="w-3.5 h-3.5" /> Propose Swap
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
