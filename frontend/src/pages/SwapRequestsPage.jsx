import React, { useState, useEffect } from 'react';
import { swapService } from '../services/swapService';
import { Navbar } from '../components/common/Navbar';
import { Repeat, ArrowRightLeft, CheckCircle2, XCircle, Clock, Check, Ban, Sparkles, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SwapRequestsPage = () => {
  const [tab, setTab] = useState('incoming'); // 'incoming' or 'outgoing'
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [tab]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const res = tab === 'incoming'
        ? await swapService.getIncomingRequests(0, 20)
        : await swapService.getOutgoingRequests(0, 20);

      setRequests(res.data?.content || []);
    } catch (err) {
      setError('Failed to fetch swap requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await swapService.acceptRequest(id);
      setMessage('Swap request accepted successfully!');
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to accept request');
    }
  };

  const handleReject = async (id) => {
    try {
      await swapService.rejectRequest(id);
      setMessage('Swap request rejected.');
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to reject request');
    }
  };

  const handleCancel = async (id) => {
    try {
      await swapService.cancelRequest(id);
      setMessage('Swap request cancelled.');
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to cancel request');
    }
  };

  const handleComplete = async (id) => {
    try {
      await swapService.completeRequest(id);
      setMessage('Skill swap marked as COMPLETED! You can now write a review.');
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to mark request completed');
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-xs font-semibold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Active Swap
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-3 py-1 rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20 text-xs font-semibold flex items-center gap-1.5">
            <Ban className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-3 py-1 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/20 text-xs font-semibold flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" /> Completed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {/* Header Hero */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">Skill Swap Requests</h1>
            <p className="text-sm text-gray-400 mt-1">Manage incoming exchange proposals and track sent requests</p>
          </div>

          {/* Tab Controls */}
          <div className="flex items-center space-x-2 bg-gray-900/80 p-1.5 rounded-2xl border border-gray-800">
            <button
              onClick={() => setTab('incoming')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === 'incoming'
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Incoming Requests
            </button>
            <button
              onClick={() => setTab('outgoing')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                tab === 'outgoing'
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Outgoing Sent
            </button>
          </div>
        </div>

        {/* Notifications Banners */}
        {message && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center justify-between">
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="text-xs text-emerald-400 hover:underline">Dismiss</button>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Requests List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 glass-panel rounded-2xl animate-pulse p-6"></div>
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-16 glass-panel rounded-3xl border border-gray-800">
            <Repeat className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No {tab} requests found</h3>
            <p className="text-sm text-gray-400 mb-4">
              {tab === 'incoming'
                ? 'You do not have any pending skill swap proposals from other users.'
                : 'You have not sent any skill swap requests yet.'}
            </p>
            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Explore Skills to Swap
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const isPartnerUser = tab === 'incoming' ? req.requesterName : req.receiverName;
              const partnerAvatar = tab === 'incoming' ? req.requesterAvatarUrl : req.receiverAvatarUrl;
              const partnerEmail = tab === 'incoming' ? req.requesterEmail : req.receiverEmail;

              return (
                <div key={req.id} className="glass-card p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Left Column: User & Swap Skill Details */}
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-extrabold text-lg flex items-center justify-center flex-shrink-0">
                      {partnerAvatar ? (
                        <img src={partnerAvatar} alt={isPartnerUser} className="w-full h-full rounded-2xl object-cover" />
                      ) : (
                        isPartnerUser?.charAt(0).toUpperCase()
                      )}
                    </div>

                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-base font-bold text-white">{isPartnerUser}</h3>
                        {renderStatusBadge(req.status)}
                      </div>

                      {/* Offered vs Requested Skill Badges */}
                      <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
                        <span className="px-3 py-1 rounded-xl bg-brand-500/10 text-brand-300 border border-brand-500/20 font-semibold">
                          They Teach: {req.offeredSkillName}
                        </span>
                        <ArrowRightLeft className="w-3.5 h-3.5 text-gray-500" />
                        <span className="px-3 py-1 rounded-xl bg-accent-500/10 text-accent-300 border border-accent-500/20 font-semibold">
                          You Teach: {req.requestedSkillName}
                        </span>
                      </div>

                      {req.message && (
                        <p className="text-xs text-gray-400 bg-gray-900/60 p-3 rounded-xl border border-gray-800/80 max-w-xl">
                          "{req.message}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions based on State & Tab */}
                  <div className="flex items-center space-x-3 flex-shrink-0 self-end md:self-center">
                    {tab === 'incoming' && req.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleReject(req.id)}
                          className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-all"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleAccept(req.id)}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                        >
                          <Check className="w-4 h-4" /> Accept Swap
                        </button>
                      </>
                    )}

                    {tab === 'outgoing' && req.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancel(req.id)}
                        className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold border border-gray-700 transition-all"
                      >
                        Cancel Proposal
                      </button>
                    )}

                    {req.status === 'ACCEPTED' && (
                      <button
                        onClick={() => handleComplete(req.id)}
                        className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-500/20 transition-all flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
