import React, { useState, useEffect, useRef } from 'react';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/common/Navbar';
import { MessageSquare, Send, User, Check, CheckCheck, Sparkles, RefreshCw, Repeat } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ChatPage = () => {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat.id);
    }
  }, [activeChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChats = async () => {
    try {
      setLoadingChats(true);
      const res = await chatService.getUserChats();
      const chatList = res.data || [];
      setChats(chatList);
      if (chatList.length > 0 && !activeChat) {
        setActiveChat(chatList[0]);
      }
    } catch (err) {
      console.error('Failed to load chat conversations', err);
    } finally {
      setLoadingChats(false);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      setLoadingMessages(true);
      const res = await chatService.getChatMessages(chatId, 0, 100);
      setMessages(res.data?.content || []);
    } catch (err) {
      console.error('Failed to load messages', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      setSending(true);
      const text = newMessage;
      setNewMessage('');
      
      const res = await chatService.sendMessage(activeChat.id, text);
      setMessages((prev) => [...prev, res.data]);
      fetchChats(); // Refresh last message snippets
    } catch (err) {
      console.error('Failed to send message', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col h-screen overflow-hidden">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex gap-6 overflow-hidden">
        {/* Left Sidebar: Conversations List */}
        <div className="w-full md:w-80 glass-panel rounded-3xl border border-gray-800 flex flex-col overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-brand-400" />
              <h2 className="text-lg font-bold text-white">Messages</h2>
            </div>
            <button
              onClick={fetchChats}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Refresh Chats"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loadingChats ? (
              <div className="space-y-3 p-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 bg-gray-900 rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : chats.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs px-4">
                No active chat conversations yet. Accept a skill swap request to start chatting!
              </div>
            ) : (
              chats.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveChat(c)}
                  className={`w-full p-3 rounded-2xl flex items-center space-x-3 text-left transition-all ${
                    activeChat?.id === c.id
                      ? 'bg-brand-500/15 border border-brand-500/30 text-white shadow-lg'
                      : 'hover:bg-gray-900/60 text-gray-400 border border-transparent'
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center flex-shrink-0">
                    {c.partnerAvatarUrl ? (
                      <img src={c.partnerAvatarUrl} alt={c.partnerName} className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      c.partnerName?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-white truncate">{c.partnerName}</span>
                      {c.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 truncate">{c.lastMessage}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Active Chat Window */}
        <div className="hidden md:flex flex-1 glass-panel rounded-3xl border border-gray-800 flex-col overflow-hidden">
          {activeChat ? (
            <>
              {/* Partner Header */}
              <div className="p-4 border-b border-gray-800/80 flex items-center justify-between bg-gray-900/40">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">
                    {activeChat.partnerAvatarUrl ? (
                      <img src={activeChat.partnerAvatarUrl} alt={activeChat.partnerName} className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      activeChat.partnerName?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">{activeChat.partnerName}</h3>
                    <span className="text-xs text-brand-300">
                      Swapping: {activeChat.offeredSkillName} $\leftrightarrow$ {activeChat.requestedSkillName}
                    </span>
                  </div>
                </div>

                <Link
                  to="/swaps"
                  className="px-3.5 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold border border-gray-700 transition-colors flex items-center gap-1"
                >
                  <Repeat className="w-3.5 h-3.5" /> View Swap Details
                </Link>
              </div>

              {/* Message Feed */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {loadingMessages ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-12 bg-gray-900/50 rounded-xl animate-pulse max-w-md"></div>
                    ))}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-16 text-gray-500 text-xs">
                    This is the start of your exchange conversation with {activeChat.partnerName}. Say hello!
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-md p-4 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white rounded-br-none shadow-lg shadow-brand-500/10'
                              : 'bg-gray-800/90 text-gray-200 rounded-bl-none border border-gray-700/60'
                          }`}
                        >
                          <p>{m.content}</p>
                          <span className={`text-[10px] mt-1.5 block text-right ${isMe ? 'text-brand-200' : 'text-gray-400'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-800/80 bg-gray-900/40 flex items-center space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Message ${activeChat.partnerName}...`}
                  className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-sm"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-sm font-semibold shadow-lg shadow-brand-500/20 transition-all disabled:opacity-50 flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              Select a conversation from the left sidebar to start messaging
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
