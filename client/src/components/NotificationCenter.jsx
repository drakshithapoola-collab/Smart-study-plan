
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { reminderStatus } from '../services/dates';

const NOTIFICATIONS_KEY = 'smart-study-notifications';
const SEEN_KEY = 'smart-study-notification-seen';
const SNAPSHOT_KEY = 'smart-study-status-snapshot';

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState(() =>
    readStorage(NOTIFICATIONS_KEY, [])
  );
  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState(() =>
    'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [permissionMessage, setPermissionMessage] = useState('');

  useEffect(() => {
    let active = true;

    const checkSessions = async () => {
      try {
        const sessions = await api('/sessions');
        if (!active || !Array.isArray(sessions)) return;

        const seen = readStorage(SEEN_KEY, []);
        const previous = readStorage(SNAPSHOT_KEY, null);
        const nextSnapshot = {};

        const addNotification = (session, type, message) => {
          const key = `${session._id}-${type}-${session.studyDate}-${session.reminderTime}`;
          if (seen.includes(key)) return;

          seen.push(key);

          const item = {
            id: key,
            title: type,
            message,
            topic: session.topic || session.subject || 'Study session',
            time: new Date().toLocaleString(),
            read: false,
          };

          setNotifications((current) => {
            const updated = [item, ...current].slice(0, 50);
            localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
            return updated;
          });

          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`Smart Study Planner: ${type}`, {
                body: `${item.topic} - ${message}`,
                tag: key,
              });
            } catch (error) {
              console.error('Browser notification failed:', error);
            }
          }
        };

        for (const session of sessions) {
          nextSnapshot[session._id] = session.status;
          const previousStatus = previous?.[session._id];

          if (previous && previousStatus === 'Pending' && session.status === 'Completed') {
            addNotification(
              session,
              'Completed',
              'Your study session has been completed successfully.'
            );
            continue;
          }

          if (session.status !== 'Pending') continue;

          const status = reminderStatus(session, new Date());

          if (status === 'Upcoming') {
            const start = new Date(
              `${session.studyDate.slice(0, 10)}T${session.reminderTime}:00`
            );
            const minutesLeft = Math.ceil((start.getTime() - Date.now()) / 60000);

            if (minutesLeft > 0 && minutesLeft <= 10) {
              addNotification(
                session,
                'Upcoming',
                `Your study session starts in ${minutesLeft} minute(s).`
              );
            }
          } else if (status === 'Due Now') {
            addNotification(session, 'Due Now', 'Your study session is starting now.');
          } else if (status === 'Overdue') {
            addNotification(
              session,
              'Overdue',
              'Your scheduled study time has ended. This session is still pending.'
            );
          }
        }

        if (!active) return;

        localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(nextSnapshot));
        localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-500)));
      } catch (error) {
        console.error('Notification check failed:', error);
      }
    };

    checkSessions();
    const timer = setInterval(checkSessions, 15000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const enableNotifications = async () => {
    setPermissionMessage('');

    if (!('Notification' in window)) {
      setPermission('unsupported');
      setPermissionMessage('Your browser does not support notifications.');
      return;
    }

    if (!window.isSecureContext) {
      setPermissionMessage('Notifications require HTTPS or localhost.');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        setPermissionMessage('Browser notifications enabled successfully!');
        new Notification('Smart Study Planner', {
          body: 'Browser notifications are now enabled.',
        });
      } else if (result === 'denied') {
        setPermissionMessage('Permission denied. Allow notifications in browser site settings.');
      } else {
        setPermissionMessage('Permission was not granted. Please try again.');
      }
    } catch (error) {
      console.error('Permission request failed:', error);
      setPermissionMessage('Could not enable notifications. Check your browser settings.');
    }
  };

  const markAllRead = () => {
    const updated = notifications.map((item) => ({ ...item, read: true }));
    setNotifications(updated);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([]));
  };

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-bell"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-panel">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <small>{unreadCount} unread</small>
            </div>
            <button
              type="button"
              className="notification-close"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
            >
              ×
            </button>
          </div>

          {permission === 'default' && (
            <button
              type="button"
              className="notification-enable"
              onClick={enableNotifications}
            >
              Enable browser notifications
            </button>
          )}

          {permission === 'granted' && (
            <p className="notification-note">Browser notifications are enabled.</p>
          )}

          {permission === 'denied' && (
            <p className="notification-note">
              Notifications are blocked. Allow them in your browser site settings.
            </p>
          )}

          {permission === 'unsupported' && (
            <p className="notification-note">
              Browser notifications are not supported.
            </p>
          )}

          {permissionMessage && (
            <p className="notification-note">{permissionMessage}</p>
          )}

          <div className="notification-actions">
            <button type="button" onClick={markAllRead}>Mark all read</button>
            <button type="button" onClick={clearNotifications}>Clear all</button>
          </div>

          <div className="notification-list">
            {!notifications.length ? (
              <p className="empty">No notifications yet.</p>
            ) : (
              notifications.map((item) => (
                <div
                  className={`notification-item ${item.read ? '' : 'unread'}`}
                  key={item.id}
                >
                  <strong>{item.title}</strong>
                  <p>{item.topic}</p>
                  <small>{item.message}</small>
                  <small>{item.time}</small>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
