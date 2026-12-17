const pad = (n) => String(n).padStart(2, '0');

// Today's date in the browser's local time, as YYYY-MM-DD
export const localToday = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function reminderStatus(s, now = new Date()) {
  if (s.status === 'Completed') return 'Completed';
  // No "Z" at the end, so this is read as local time
  const start = new Date(`${s.studyDate.slice(0, 10)}T${s.reminderTime}:00`);
  if (now < start) return 'Upcoming';
  // Due Now lasts for the session's duration, then it becomes Overdue
  const end = new Date(start.getTime() + s.duration * 60000);
  return now <= end ? 'Due Now' : 'Overdue';
}
