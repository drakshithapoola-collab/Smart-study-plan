import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SessionCard from '../components/SessionCard';
import { useAuth } from '../context/AuthContext';
import { useSessions } from '../services/useSessions';
import { localToday, reminderStatus } from '../services/dates';

export default function Dashboard() {
  const { user } = useAuth();
  const [day, setDay] = useState(localToday());
  const { sessions, loading, error, now, toggle, remove } = useSessions(`/sessions/today?date=${day}`);

  // Switch to the new day if the page stays open past midnight
  useEffect(() => setDay(localToday(now)), [now]);

  const done = sessions.filter((s) => s.status === 'Completed');
  const minutes = done.reduce((sum, s) => sum + s.duration, 0);
  const percent = sessions.length ? Math.round((done.length / sessions.length) * 100) : 0;
  const count = (label) => sessions.filter((s) => reminderStatus(s, now) === label).length;
  const stats = [
    ['Sessions today', sessions.length],
    ['Completed', done.length],
    ['Pending', sessions.length - done.length],
    ['Minutes completed', minutes],
  ];

  if (loading) return <p className="empty">Loading your day…</p>;
  return (
    <>
      <h1>Welcome, {user.name}</h1>
      {error && <p className="error">{error}</p>}
      <section className="hero">
        <div className="row"><h2>Today’s progress</h2><strong>{percent}%</strong></div>
        <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
          <div style={{ width: `${percent}%` }} />
        </div>
        <p>
          Reminders: {count('Due Now')} due now, {count('Overdue')} overdue, {count('Upcoming')} upcoming
        </p>
      </section>
      <div className="grid stats">
        {stats.map(([label, value]) => (
          <div className="panel" key={label}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <h2>Today’s sessions</h2>
      {!sessions.length && <p className="empty">Nothing planned today. <Link to="/add">Add a session</Link></p>}
      <div className="grid">
        {sessions.map((s) => <SessionCard key={s._id} session={s} now={now} onToggle={toggle} onDelete={remove} />)}
      </div>
    </>
  );
}
