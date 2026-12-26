import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MessageSquare, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';

const QUICK_REPLIES = [
  'Is this bed still available?',
  'Can I schedule a visit this weekend?',
  'Are electricity and meals included?',
];

export const MessagesPage: React.FC = () => {
  const { user, conversations, sendMessage, markConversationRead } = useApp();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string | null>(conversations[0]?.id || null);
  const [draft, setDraft] = useState('');
  const [mobileShowPane, setMobileShowPane] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === activeId) || null;

  useEffect(() => {
    if (activeId) markConversationRead(activeId);
  }, [activeId, markConversationRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length]);

  if (!user) {
    return (
      <div className="container" style={{ padding: '72px 24px' }}>
        <div className="empty-state">
          <div className="empty-icon">
            <MessageSquare size={26} />
          </div>
          <h2 style={{ marginBottom: 6 }}>Sign in to view your messages</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
            Chat directly with verified property owners and roommate matches.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>
            Sign in now
          </button>
        </div>
      </div>
    );
  }

  const handleSend = (text = draft) => {
    if (!activeConv || !text.trim()) return;
    sendMessage(activeConv.id, text);
    setDraft('');
  };

  return (
    <div className="container" style={{ paddingBottom: 32 }}>
      <div className="messages-shell">
        {/* Sidebar */}
        <aside className={`chat-sidebar ${mobileShowPane ? 'hide-on-mobile' : ''}`}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Messages</h2>
            <p className="text-xs text-muted">{conversations.length} active conversations</p>
          </div>

          <div className="chat-list">
            {conversations.map((conv) => {
              const last = conv.messages[conv.messages.length - 1];
              const isActive = conv.id === activeId;
              return (
                <button
                  key={conv.id}
                  className={`chat-thread-btn ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setActiveId(conv.id);
                    setMobileShowPane(true);
                  }}
                >
                  <span className="user-avatar lg" style={{ width: 42, height: 42, fontSize: '0.86rem', flexShrink: 0, background: isActive ? 'var(--brand-600)' : 'var(--bg-ink)' }}>
                    {getInitials(conv.participantName)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row-between" style={{ gap: 6 }}>
                      <span className="font-semibold text-sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {conv.participantName}
                      </span>
                      <span className="text-xs text-muted">{last?.timestamp || ''}</span>
                    </div>
                    <div className="text-xs text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
                      {last?.text || conv.participantRole}
                    </div>
                  </div>
                  {conv.unreadCount > 0 && <span className="nav-badge">{conv.unreadCount}</span>}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Pane */}
        <section className={`chat-pane ${!mobileShowPane ? 'hide-on-mobile' : ''}`}>
          {activeConv ? (
            <>
              <div className="chat-header">
                <div className="row" style={{ gap: 10 }}>
                  <button
                    className="icon-btn mobile-toggle"
                    style={{ width: 34, height: 34, border: 'none' }}
                    onClick={() => setMobileShowPane(false)}
                    aria-label="Back to threads"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <span className="user-avatar" style={{ width: 38, height: 38, background: 'var(--brand-600)' }}>
                    {getInitials(activeConv.participantName)}
                  </span>
                  <div>
                    <div className="font-bold text-sm">{activeConv.participantName}</div>
                    <div className="text-xs text-muted">{activeConv.participantRole}</div>
                  </div>
                </div>
                {activeConv.listingId && (
                  <Link to={`/property/${activeConv.listingId}`} className="btn btn-outline btn-sm">
                    View stay <ExternalLink size={13} />
                  </Link>
                )}
              </div>

              <div className="chat-messages">
                {activeConv.messages.length === 0 ? (
                  <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <p className="text-sm">Start the conversation with {activeConv.participantName}.</p>
                  </div>
                ) : (
                  activeConv.messages.map((m) => {
                    const isMine = m.senderId === user.id;
                    return (
                      <div key={m.id} className={`bubble ${isMine ? 'mine' : 'theirs'}`}>
                        <div>{m.text}</div>
                        <span className="bubble-time">{m.timestamp}</span>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              <div className="chat-composer">
                <div className="row wrap" style={{ gap: 6 }}>
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      className="chip outline"
                      style={{ padding: '4px 10px', fontSize: '0.73rem' }}
                      onClick={() => handleSend(qr)}
                    >
                      {qr}
                    </button>
                  ))}
                </div>
                <form
                  className="row"
                  style={{ gap: 10 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                >
                  <input
                    className="input"
                    style={{ borderRadius: 999 }}
                    placeholder="Write a message..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '12px 18px' }}
                    disabled={!draft.trim()}
                    aria-label="Send message"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
              <MessageSquare size={42} strokeWidth={1.5} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
              <p className="font-semibold">Select a conversation</p>
              <p className="text-xs">Choose a chat on the left to reply.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
