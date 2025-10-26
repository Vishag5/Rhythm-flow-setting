'use client';

import GradientBackground from '@/components/GradientBackground';
import colors from '@/constants/colors';
import { Send, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';

type Message = {
  id: string;
  userName: string;
  message: string;
  timestamp: Date;
};

const USER_NAME_KEY = '@rhythm_user_name';
const POLLING_INTERVAL_MS = 5000; // Poll for new messages every 5 seconds

export default function CommunityScreen() {
  const [userName, setUserName] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadUserName();
    // Initial fetch with loading indicator
    fetchMessages(true);

    // Set up polling to fetch messages at regular intervals
    const pollInterval = setInterval(() => {
      fetchMessages(false); // Don't show loading during polling
    }, POLLING_INTERVAL_MS);

    // Cleanup interval on unmount
    return () => {
      clearInterval(pollInterval);
    };
  }, []);

  const loadUserName = () => {
    try {
      const storedName = localStorage.getItem(USER_NAME_KEY);
      if (storedName) {
        setUserName(storedName);
      } else {
        // Generate a simple anonymous username if none exists
        const anonymousName = `User${Math.floor(Math.random() * 10000)}`;
        setUserName(anonymousName);
        localStorage.setItem(USER_NAME_KEY, anonymousName);
      }
    } catch (error) {
      console.error('Error loading user name:', error);
      // Fallback to anonymous name
      const anonymousName = `User${Math.floor(Math.random() * 10000)}`;
      setUserName(anonymousName);
    }
  };

  const fetchMessages = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await fetch('/api/community/messages?limit=50');
      if (response.ok) {
        const data = await response.json();
        setMessages(
          data.messages.map((msg: any) => ({
            id: msg.id.toString(),
            userName: msg.username,
            message: msg.message,
            timestamp: new Date(msg.timestamp),
          }))
        );
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };


  const sendMessage = async () => {
    if (!messageInput.trim() || !userName || sending) {
      return;
    }

    try {
      setSending(true);
      
      // Optimistically add message to UI
      const optimisticMessage: Message = {
        id: 'temp-' + Date.now().toString(),
        userName: userName,
        message: messageInput.trim(),
        timestamp: new Date(),
      };
      
      setMessages([...messages, optimisticMessage]);
      const currentInput = messageInput;
      setMessageInput('');

      // Send to API
      const response = await fetch('/api/community/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: userName,
          message: currentInput.trim(),
        }),
      });

      if (response.ok) {
        // Refresh messages to get the real data from the server
        await fetchMessages(false);
      } else {
        // Revert on error
        setMessages(messages);
        setMessageInput(currentInput);
        console.error('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Revert on error
      setMessages(messages);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <GradientBackground>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <div
          style={{
            textAlign: 'center',
            padding: '20px',
            borderBottom: `1px solid ${colors.cardBorder}`,
          }}
        >
          <Users size={32} color={colors.coral} style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: colors.textPrimary, marginBottom: '4px' }}>
            Community
          </h1>
          <p style={{ fontSize: '14px', color: colors.textSecondary }}>
            Share your journey with others
          </p>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '20px 20px 10px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: colors.textSecondary }}>
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px', color: colors.textSecondary }}>
              No messages yet. Be the first to share!
            </div>
          ) : null}
          {messages.map((message) => {
            const isOwnMessage = message.userName === userName;

            return (
              <div
                key={message.id}
                style={{
                  maxWidth: '80%',
                  padding: '12px',
                  borderRadius: '16px',
                  marginBottom: '12px',
                  alignSelf: isOwnMessage ? 'flex-end' : 'flex-start',
                  marginLeft: isOwnMessage ? 'auto' : '0',
                  backgroundColor: isOwnMessage ? colors.coral : colors.cardBackground,
                  border: isOwnMessage ? 'none' : `1px solid ${colors.cardBorder}`,
                }}
              >
                {!isOwnMessage && (
                  <p style={{ fontSize: '12px', fontWeight: 600, color: colors.coral, marginBottom: '4px' }}>
                    {message.userName}
                  </p>
                )}
                <p style={{ fontSize: '15px', color: isOwnMessage ? colors.white : colors.textPrimary, lineHeight: '20px' }}>
                  {message.message}
                </p>
                <p style={{ fontSize: '11px', color: isOwnMessage ? 'rgba(255,255,255,0.7)' : colors.textSecondary, marginTop: '4px', textAlign: 'right' }}>
                  {formatTime(message.timestamp)}
                </p>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            padding: '10px 20px 90px',
            borderTop: `1px solid ${colors.cardBorder}`,
            gap: '10px',
            backgroundColor: colors.white,
          }}
        >
          <textarea
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            style={{
              flex: 1,
              backgroundColor: colors.cardBackground,
              borderRadius: '24px',
              padding: '12px 16px',
              fontSize: '15px',
              color: colors.textPrimary,
              maxHeight: '100px',
              border: `1px solid ${colors.cardBorder}`,
              outline: 'none',
              resize: 'none',
            }}
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!messageInput.trim() || sending}
            style={{
              backgroundColor: colors.coral,
              width: '44px',
              height: '44px',
              borderRadius: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: messageInput.trim() && !sending ? 'pointer' : 'not-allowed',
              opacity: messageInput.trim() && !sending ? 1 : 0.5,
              boxShadow: `0 2px 4px ${colors.coral}40`,
            }}
          >
            <Send size={20} color={colors.white} />
          </button>
        </div>

      </div>
      <Navigation />
    </GradientBackground>
  );
}

