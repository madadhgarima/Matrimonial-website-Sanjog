import React from 'react';
import { Link } from 'react-router-dom';
import { useMatrimonial } from '../hooks/useMatrimonial.js';

function NotificationsPage() {
  const { notifications, shareNotificationChart, dismissNotification, markAllNotificationsRead } = useMatrimonial();

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  return (
    <main className="main-content container">
      <div
        style={{
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--text-dark)' }}>
            Recent Notifications
          </h2>
          <div className="wedding-divider left"></div>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Stay updated with connections, profile views, and verification status.
            {unreadCount > 0 && (
              <strong style={{ color: 'var(--primary)', marginLeft: '6px' }}>({unreadCount} unread)</strong>
            )}
          </p>
        </div>

        {unreadCount > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={markAllNotificationsRead}>
            ✔ Mark All as Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '48px 20px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔔</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-dark)', marginBottom: '6px' }}>
            All Caught Up
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '18px' }}>
            You have no pending notifications right now.
          </p>
          <Link to="/find-matches" className="btn btn-primary btn-sm">
            Discover New Matches
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {notifications.map((notif) => (
            <article
              key={notif.id}
              className={`notification-card${notif.isUnread ? ' unread' : ''}`}
            >
              <span style={{ fontSize: '2rem' }}>{notif.icon}</span>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-dark)', marginBottom: '3px' }}>
                  {notif.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{notif.description}</p>
                <span
                  style={{
                    fontSize: '11.5px',
                    color: notif.isUnread ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: notif.isUnread ? 500 : 400
                  }}
                >
                  {notif.time}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {notif.actionType === 'reply' && (
                  <Link to={notif.targetRoute || '/messages'} className="btn btn-primary btn-sm">
                    {notif.actionLabel}
                  </Link>
                )}
                {notif.actionType === 'badge' && (
                  <span className="badge badge-verified">{notif.actionLabel}</span>
                )}
                {notif.actionType === 'view_match' && (
                  <Link to={notif.targetRoute || '/profile/5'} className="btn btn-outline btn-sm">
                    {notif.actionLabel}
                  </Link>
                )}
                {notif.actionType === 'share_chart' && (
                  <button
                    type="button"
                    className={`btn btn-secondary btn-sm${notif.chartShared ? ' btn-interest-sent' : ''}`}
                    onClick={() => shareNotificationChart(notif.id)}
                    disabled={notif.chartShared}
                  >
                    {notif.actionLabel}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  aria-label="Dismiss notification"
                  title="Dismiss"
                  onClick={() => dismissNotification(notif.id)}
                  style={{ padding: '6px 10px' }}
                >
                  ✕
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default NotificationsPage;
