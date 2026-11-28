import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useToast } from '../../context/ToastContext';
import { timeAgo } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadNotifications = () => {
    notificationService
      .getNotifications({ page: 0, size: 30 })
      .then((res) => setNotifications(res.data?.content || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    await notificationService.markAsRead(id);
    loadNotifications();
  };

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    toast.success('All notifications marked as read');
    loadNotifications();
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Updates on your job applications, interviews, and postings</p>
        </div>
        {notifications.length > 0 && (
          <button className="btn btn-outline btn-sm" onClick={handleMarkAll}>
            <CheckCheck size={15} /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="No notifications to display right now." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                borderLeft: n.isRead ? '1px solid var(--slate-200)' : '4px solid var(--blue-600)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{n.title}</div>
                <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', margin: '0.2rem 0' }}>{n.message}</p>
                <span style={{ fontSize: '0.78rem', color: 'var(--slate-400)' }}>{timeAgo(n.createdAt)}</span>
              </div>
              {!n.isRead && (
                <button className="btn btn-outline btn-sm" onClick={() => handleMarkRead(n.id)}>
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
