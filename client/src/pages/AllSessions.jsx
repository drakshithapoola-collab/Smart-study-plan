import { useState } from 'react';
import SessionCard from '../components/SessionCard';
import { useSessions } from '../services/useSessions';

export default function AllSessions() {
  const { sessions, loading, error, now, toggle, remove } = useSessions('/sessions');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('All');
  const shown = sessions.filter(
    (s) => (!date || s.studyDate.startsWith(date)) && (status === 'All' || s.status === status)
  );

  return (
    <>
      <h1>All study sessions</h1>
      <div className="panel filters">
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option><option>Pending</option><option>Completed</option>
          </select>
        </label>
        <button className="btn light" onClick={() => { setDate(''); setStatus('All'); }}>Clear filters</button>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="empty">Loading sessions…</p>}
      {!loading && !shown.length && <p className="empty">No sessions to show. Add one or clear the filters.</p>}
      <div className="grid">
        {shown.map((s) => <SessionCard key={s._id} session={s} now={now} onToggle={toggle} onDelete={remove} />)}
      </div>
    </>
  );
}
