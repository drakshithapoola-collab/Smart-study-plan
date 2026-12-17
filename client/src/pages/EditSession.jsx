import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SessionForm from '../components/SessionForm';
import { api } from '../services/api';

export default function EditSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/sessions/${id}`)
      .then((s) => setSession({ ...s, studyDate: s.studyDate.slice(0, 10) }))
      .catch((e) => setError(e.message));
  }, [id]);

  const update = async (data) => {
    await api(`/sessions/${id}`, 'PUT', data);
    navigate('/sessions');
  };

  return (
    <>
      <h1>Edit study session</h1>
      {error && <p className="error">{error}</p>}
      {!session && !error && <p className="empty">Loading session…</p>}
      {session && <SessionForm initial={session} submitLabel="Update session" onSubmit={update} />}
    </>
  );
}
