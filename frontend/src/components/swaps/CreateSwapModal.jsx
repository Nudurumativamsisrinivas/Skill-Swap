import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import { swapService } from '../../services/swapService';
import { X, Repeat, Send, ArrowRightLeft, Sparkles, CheckCircle2 } from 'lucide-react';

export const CreateSwapModal = ({ isOpen, onClose, targetUser, onRequestSent }) => {
  const [myTeachSkills, setMyTeachSkills] = useState([]);
  const [targetTeachSkills, setTargetTeachSkills] = useState([]);
  
  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [requestedSkillId, setRequestedSkillId] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && targetUser) {
      fetchMyProfileSkills();
      fetchTargetUserSkills();
    }
  }, [isOpen, targetUser]);

  const fetchMyProfileSkills = async () => {
    try {
      const res = await userService.getMyProfile();
      setMyTeachSkills(res.data?.teachSkills || []);
    } catch (err) {
      console.error('Failed to load my skills', err);
    }
  };

  const fetchTargetUserSkills = async () => {
    try {
      setLoading(true);
      const res = await userService.getUserById(targetUser.id);
      setTargetTeachSkills(res.data?.teachSkills || []);
    } catch (err) {
      console.error('Failed to load target skills', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!offeredSkillId || !requestedSkillId) {
      setError('Please select both an offered skill and a requested skill');
      return;
    }

    try {
      setSubmitting(true);
      await swapService.createSwapRequest({
        receiverId: targetUser.id,
        offeredSkillId: Number(offeredSkillId),
        requestedSkillId: Number(requestedSkillId),
        message,
      });

      if (onRequestSent) onRequestSent();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to send swap request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !targetUser) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-gray-800 shadow-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-600 text-white flex items-center justify-center font-bold">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Request Skill Exchange</h3>
              <p className="text-xs text-gray-400">Propose a swap with {targetUser.fullName}</p>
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
          {/* Offered Skill */}
          <div>
            <label className="block text-xs font-semibold text-brand-300 uppercase tracking-wider mb-2">
              Skill You Offer to Teach {targetUser.fullName}
            </label>
            {myTeachSkills.length === 0 ? (
              <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-xs">
                You have not added any skills to your "Can Teach" list yet. Update your profile first!
              </div>
            ) : (
              <select
                value={offeredSkillId}
                onChange={(e) => setOfferedSkillId(e.target.value)}
                required
                className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-brand-500 text-sm"
              >
                <option value="">-- Select Skill You Offer --</option>
                {myTeachSkills.map((s) => (
                  <option key={s.id} value={s.skillId}>
                    {s.skillName} ({s.proficiency})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Requested Skill */}
          <div>
            <label className="block text-xs font-semibold text-accent-300 uppercase tracking-wider mb-2">
              Skill You Want to Learn from {targetUser.fullName}
            </label>
            {loading ? (
              <div className="h-12 bg-gray-900 rounded-xl animate-pulse"></div>
            ) : targetTeachSkills.length === 0 ? (
              <div className="p-3 rounded-xl bg-gray-900 text-gray-400 text-xs">
                This user has not listed teaching skills yet.
              </div>
            ) : (
              <select
                value={requestedSkillId}
                onChange={(e) => setRequestedSkillId(e.target.value)}
                required
                className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-accent-500 text-sm"
              >
                <option value="">-- Select Skill You Want to Learn --</option>
                {targetTeachSkills.map((s) => (
                  <option key={s.id} value={s.skillId}>
                    {s.skillName} ({s.proficiency})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Intro Message */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Introduction Message</label>
            <textarea
              rows="3"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I saw your profile and would love to exchange skills..."
              className="w-full px-4 py-3 bg-gray-900/80 border border-gray-800 rounded-xl text-white text-sm"
            ></textarea>
          </div>

          <div className="flex items-center space-x-3 pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-3 rounded-xl border border-gray-800 text-gray-400 font-semibold text-sm hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || myTeachSkills.length === 0 || targetTeachSkills.length === 0}
              className="w-1/2 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white font-semibold text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Send Proposal</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
