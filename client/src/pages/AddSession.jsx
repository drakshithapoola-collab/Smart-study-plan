import { useNavigate } from 'react-router-dom';
import SessionForm from '../components/SessionForm';
import { api } from '../services/api';

export default function AddSession() {
  const navigate = useNavigate();
  const save = async (data) => {
    await api('/sessions', 'POST', data);
    navigate('/sessions');
  };
  return (
    <>
      <h1>Add study session</h1>
      <SessionForm submitLabel="Save session" onSubmit={save} />
    </>
  );
}
