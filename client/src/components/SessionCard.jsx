import { Link } from 'react-router-dom';
import { reminderStatus } from '../services/dates';

export default function SessionCard({ session: s, now, onToggle, onDelete }) {
  const reminder = reminderStatus(s, now);
  const tone = reminder.toLowerCase().replace(' ', '-');
  const done = s.status === 'Completed';
  return (
    <article className={`session ${tone}`}>
      <div className="row">
        <h3>{s.subject}</h3>
        <span className={`badge ${done ? 'completed' : 'pending'}`}>{s.status}</span>
      </div>
      <p>{s.topic}</p>
      <small>
        {new Date(`${s.studyDate.slice(0, 10)}T00:00`).toLocaleDateString()} at {s.reminderTime}, {s.duration} min
      </small>
      {!done && <span className={`badge ${tone}`}>{reminder}</span>}
      <div className="actions">
        <button className="btn" onClick={() => onToggle(s)}>{done ? 'Mark pending' : 'Mark completed'}</button>
        <Link className="btn light" to={`/edit/${s._id}`}>Edit</Link>
        <button className="btn danger" onClick={() => onDelete(s)}>Delete</button>
      </div>
    </article>
  );
}
