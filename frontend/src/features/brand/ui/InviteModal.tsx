/**
 * InviteModal Component
 * 
 * Modal for inviting users to brand
 */

import React, { useState } from 'react';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (userId: number, message?: string) => Promise<void>;
}

export const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose, onInvite }) => {
  const [userId, setUserId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      await onInvite(parseInt(userId), message);
      setUserId('');
      setMessage('');
      onClose();
    } catch (err) {
      console.error('Error inviting user:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="relative bg-white w-[90%] max-w-sm rounded-2xl p-6 mx-auto">
        <h3 className="text-xl font-gill-bold text-[#4a4a4a] mb-4 text-center">
          Пригласить пользователя
        </h3>
        <input
          type="number"
          placeholder="ID пользователя"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full px-4 py-2 text-[16px] border-2 border-[#888] rounded-full outline-none bg-white font-gill-light text-[#4a4a4a] mb-3"
        />
        <textarea
          placeholder="Сообщение (необязательно)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-2 text-[16px] border-2 border-[#888] rounded-2xl outline-none bg-white font-gill-light text-[#4a4a4a] mb-4 resize-none"
          rows={3}
        />
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-white text-[#4a4a4a] font-gill-bold rounded-full border-2 border-[#888] hover:bg-gray-100 transition"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !userId}
            className="flex-1 py-2 bg-[#6a6a6a] text-white font-gill-bold rounded-full hover:bg-[#555] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Отправка...' : 'Пригласить'}
          </button>
        </div>
      </div>
    </div>
  );
};

