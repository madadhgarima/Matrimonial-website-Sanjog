import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CHAT_CONTACTS } from '../data/initialData.js';
import { useMatrimonial } from '../hooks/useMatrimonial.js';
import { useToast } from '../hooks/useToast.js';
import { resolveAssetPath } from '../utils/assets.js';
import '../styles/message.css';

function MessagesPage() {
  const { threads, sendMessage, userProfile } = useMatrimonial();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const initialContactParam = searchParams.get('contact');
  const [activeContact, setActiveContact] = useState(() => {
    if (initialContactParam) {
      const match = CHAT_CONTACTS.find(
        (c) => c.name.toLowerCase() === initialContactParam.toLowerCase()
      );
      return match ? match.name : initialContactParam;
    }
    return CHAT_CONTACTS[0].name;
  });

  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (initialContactParam) {
      const match = CHAT_CONTACTS.find(
        (c) => c.name.toLowerCase() === initialContactParam.toLowerCase()
      );
      setActiveContact(match ? match.name : initialContactParam);
    }
  }, [initialContactParam]);

  const activeThread = threads[activeContact] || [];
  const activeContactInfo = CHAT_CONTACTS.find((c) => c.name === activeContact) || {
    name: activeContact,
    profileId: '1',
    image: 'images/profile1.jpg',
    status: 'Verified Member'
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeContact, activeThread.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendMessage(activeContact, messageInput);
    setMessageInput('');
  };

  const handleRequestCall = () => {
    showToast(`Introductory call request sent to ${activeContact}! 📞`, 'success');
  };

  const userPhoto = resolveAssetPath(userProfile?.photo || 'images/default-avatar.svg');

  return (
    <main className="main-content container">
      <div className="chat-container">
        {/* Left Sidebar: Recent Conversations */}
        <aside className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Recent Conversations</h3>
          </div>
          <div className="chat-conversation-list">
            {CHAT_CONTACTS.map((contact) => {
              const isSelected = activeContact === contact.name;
              const contactMsgs = threads[contact.name] || [];
              const lastMsg = contactMsgs[contactMsgs.length - 1];

              return (
                <div
                  key={contact.name}
                  className={`conversation-item${isSelected ? ' active' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveContact(contact.name)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveContact(contact.name);
                    }
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img
                      src={resolveAssetPath(contact.image)}
                      alt={contact.name}
                      style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '14px', color: 'var(--text-dark)' }}>{contact.name}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {lastMsg?.time || contact.lastTime}
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: '12.5px',
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          marginTop: '2px'
                        }}
                      >
                        {lastMsg?.text || 'Start a respectful conversation...'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Main Chat Pane */}
        <section className="chat-main">
          <div className="chat-header">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <img
                src={resolveAssetPath(activeContactInfo.image)}
                alt={activeContactInfo.name}
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--primary)'
                }}
              />
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-dark)' }}>
                  {activeContactInfo.name}
                </h4>
                <span style={{ fontSize: '12px', color: 'var(--success)', fontWeight: 500 }}>
                  ● {activeContactInfo.status}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to={`/profile/${activeContactInfo.profileId}`} className="btn btn-outline btn-sm">
                View Biodata
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleRequestCall}>
                📞 Request Call
              </button>
            </div>
          </div>

          <div className="chat-messages">
            {activeThread.length === 0 ? (
              <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                No messages yet with {activeContact}. Send a respectful introduction below.
              </div>
            ) : (
              activeThread.map((msg, idx) => (
                <div
                  key={msg.id || idx}
                  className={`chat-bubble-row ${msg.type}`}
                  style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}
                >
                  {msg.type === 'received' ? (
                    <>
                      <img
                        src={resolveAssetPath(activeContactInfo.image)}
                        alt={activeContactInfo.name}
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          flexShrink: 0,
                          border: '2px solid #fff',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}
                      />
                      <div className="bubble received">
                        {msg.text}
                        <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>
                          {msg.time}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bubble sent">
                        {msg.text}
                        <div
                          style={{
                            fontSize: '10.5px',
                            color: 'rgba(255,255,255,0.8)',
                            textAlign: 'right',
                            marginTop: '4px'
                          }}
                        >
                          {msg.time} ✔✔
                        </div>
                      </div>
                      <img
                        src={userPhoto}
                        alt="You"
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          flexShrink: 0,
                          border: '2px solid #fff',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}
                      />
                    </>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-bar" onSubmit={handleSend}>
            <input
              type="text"
              name="chat_text"
              className="form-input"
              placeholder="Type a respectful message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              style={{ flex: 1 }}
              required
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0 24px' }}>
              Send ✈
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default MessagesPage;
