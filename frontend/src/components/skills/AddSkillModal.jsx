import React, { useState, useEffect } from 'react';
import { skillService } from '../../services/skillService';
import { userService } from '../../services/userService';
import { X, Plus, Sparkles, BookOpen, GraduationCap, CheckCircle2 } from 'lucide-react';

export const AddSkillModal = ({ isOpen, onClose, onSkillAdded, defaultType = 'TEACH' }) => {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [customSkillName, setCustomSkillName] = useState('');
  const [skillType, setSkillType] = useState(defaultType);
  const [proficiency, setProficiency] = useState('INTERMEDIATE');
  const [yearsOfExperience, setYearsOfExperience] = useState(1);
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSkillType(defaultType);
      setSelectedCategory('');
      setSelectedSkillId('');
      setCustomSkillName('');
      setError('');
      fetchCategories();
      fetchSkills('');
    }
  }, [isOpen, defaultType]);

  const fetchCategories = async () => {
    try {
      const res = await skillService.getCategories();
      setCategories(res.data || []);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const fetchSkills = async (catId) => {
    try {
      setLoading(true);
      const res = await skillService.searchSkills(catId || null, null, 0, 50);
      setSkills(res.data?.content || []);
    } catch (err) {
      console.error('Failed to load skills', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (e) => {
    const catId = e.target.value;
    setSelectedCategory(catId);
    setSelectedSkillId('');
    fetchSkills(catId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedCustomSkill = customSkillName.trim();
    if (!selectedSkillId && !trimmedCustomSkill) {
      setError('Please select a skill from the list or enter a skill manually');
      return;
    }

    try {
      setSubmitting(true);
      await userService.addMySkill({
        skillId: selectedSkillId ? Number(selectedSkillId) : null,
        skillName: !selectedSkillId ? trimmedCustomSkill : undefined,
        categoryId: selectedCategory ? Number(selectedCategory) : undefined,
        skillType,
        proficiency,
        yearsOfExperience: Number(yearsOfExperience),
      });

      onSkillAdded();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to add skill to profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-gray-800 shadow-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Add Skill to Profile</h3>
              <p className="text-xs text-gray-400">Specify skills you teach or want to learn</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Skill Type Switcher */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">I Want To</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSkillType('TEACH')}
                className={`py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 border transition-all ${
                  skillType === 'TEACH'
                    ? 'bg-brand-500/20 border-brand-500 text-brand-300 shadow-lg shadow-brand-500/10'
                    : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Teach Others</span>
              </button>
              <button
                type="button"
                onClick={() => setSkillType('LEARN')}
                className={`py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 border transition-all ${
                  skillType === 'LEARN'
                    ? 'bg-accent-500/20 border-accent-500 text-accent-300 shadow-lg shadow-accent-500/10'
                    : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Learn This</span>
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Category Filter</label>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
            >
              <option value="">All Skill Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Select Master Skill */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Select Skill</label>
            {loading ? (
              <div className="h-12 bg-gray-900 rounded-xl animate-pulse"></div>
            ) : (
              <select
                value={selectedSkillId}
                onChange={(e) => {
                  setSelectedSkillId(e.target.value);
                  if (e.target.value) setCustomSkillName('');
                }}
                className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
              >
                <option value="">-- Select a Skill --</option>
                {skills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name} ({skill.categoryName})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Or Enter Skill Manually */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
              Or Enter Skill Manually
            </label>
            <input
              type="text"
              value={customSkillName}
              onChange={(e) => {
                setCustomSkillName(e.target.value);
                if (e.target.value) setSelectedSkillId('');
              }}
              placeholder="e.g. Japanese, Docker, Figma..."
              className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
            />
          </div>

          {/* Proficiency & Experience */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Proficiency Level</label>
              <select
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="EXPERT">Expert</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Years of Exp</label>
              <input
                type="number"
                min="0"
                max="50"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-3 rounded-xl border border-gray-800 text-gray-400 font-semibold text-sm hover:bg-gray-800 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white font-semibold text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>Add Skill</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
