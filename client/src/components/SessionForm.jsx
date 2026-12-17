import { useState } from 'react';
import { localToday } from '../services/dates';

export default function SessionForm({ initial, submitLabel, onSubmit }) {
  const [form, setForm] = useState(
    initial || { subject: '', topic: '', studyDate: localToday(), duration: 60, reminderTime: '18:00', status: 'Pending' }
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const field = (name) => ({
    name, id: name, value: form[name], required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.topic.trim()) return setError('Subject and topic cannot be blank');
    if (!(Number(form.duration) > 0)) return setError('Duration must be greater than 0');
    setSaving(true);
    try {
      await onSubmit({ ...form, duration: Number(form.duration) });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="panel form" onSubmit={submit}>
      {error && <p className="error">{error}</p>}
      <label>Subject<input {...field('subject')} /></label>
      <label>Topic<input {...field('topic')} /></label>
      <label>Study date<input type="date" {...field('studyDate')} /></label>
      <label>Duration (minutes)<input type="number" min="1" {...field('duration')} /></label>
      <label>Reminder time<input type="time" {...field('reminderTime')} /></label>
      {initial && (
        <label>Status
          <select {...field('status')}><option>Pending</option><option>Completed</option></select>
        </label>
      )}
      <button className="btn" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
