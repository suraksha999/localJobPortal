import React, { useState } from 'react';
import { Send, X, Shield } from 'lucide-react';
import { PortalMessage, User } from '../types';
import { sendPortalMessage } from '../services/dataService';

interface SafeMessageModalProps {
  currentUser: User;
  receiverUserId: string;
  receiverName: string;
  jobId?: string;
  jobTitle?: string;
  messages: PortalMessage[];
  onClose: () => void;
  onRefresh: () => void;
}

export const SafeMessageModal: React.FC<SafeMessageModalProps> = ({
  currentUser,
  receiverUserId,
  receiverName,
  jobId,
  jobTitle,
  messages,
  onClose,
  onRefresh,
}) => {
  const [text, setText] = useState('');

  const thread = messages.filter(
    (m) =>
      (m.senderUserId === currentUser.id && m.receiverUserId === receiverUserId) ||
      (m.senderUserId === receiverUserId && m.receiverUserId === currentUser.id)
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendPortalMessage(currentUser.id, currentUser.fullName, receiverUserId, text, jobId);
    setText('');
    onRefresh();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="px-5 py-4 bg-[#0F294A] text-white flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold">Direct Message: {receiverName}</h3>
            {jobTitle && <p className="text-xs text-slate-300">Regarding: {jobTitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close messaging"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 text-xs text-slate-600">
          <Shield className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Safe in-portal communication keeps personal phone numbers protected until both parties confirm work.</span>
        </div>

        <div className="p-5 h-64 overflow-y-auto space-y-3 bg-white">
          {thread.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-10">
              No messages yet. Start a conversation to confirm timing or site instructions.
            </p>
          ) : (
            thread.map((msg) => {
              const isMine = msg.senderUserId === currentUser.id;
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-lg text-sm ${
                      isMine ? 'bg-[#0F294A] text-white' : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1">
                    {msg.senderName} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-slate-50 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a clear message..."
            className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
