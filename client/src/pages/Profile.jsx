
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api('/auth/profile');
        if (data.user) {
          setName(data.user.name || '');
          setEmail(data.user.email || '');
          setProfilePhoto(data.user.profilePhoto || '');
          updateUser(data.user);
        }
      } catch (err) {
        setError(err.message);
      }
    }

    loadProfile();
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be below 5 MB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 400;

        let width = image.width;
        let height = image.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, width, height);

        const compressedPhoto = canvas.toDataURL('image/jpeg', 0.7);

        setProfilePhoto(compressedPhoto);
        setError('');
      };

      image.onerror = () => setError('Unable to process this image.');
      image.src = event.target.result;
    };

    reader.onerror = () => setError('Unable to read this image.');
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const data = await api('/auth/profile', 'PUT', {
        name,
        email,
        profilePhoto,
      });

      updateUser(data.user);

      setMessage(data.message || 'Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (newPassword.length < 6) {
      setError('New password must contain at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setPasswordLoading(true);

    try {
      const data = await api('/auth/change-password', 'PUT', {
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setMessage(data.message || 'Password changed successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>My Profile</h1>
      <p>Manage your personal information and account security.</p>

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      <section className="card">
        <h2>Personal Information</h2>

        <form onSubmit={handleProfileSave}>
          <div style={{ marginBottom: '20px' }}>
            <img
              src={
                profilePhoto ||
                'https://placehold.co/120x120?text=Profile'
              }
              alt="Profile"
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                objectFit: 'cover',
                display: 'block',
                marginBottom: '12px',
              }}
            />

            <label htmlFor="profilePhoto">Profile Photo</label>
            <br />
            <input
              id="profilePhoto"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
            />
          </div>

          <div className="field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </section>

      <section className="card" style={{ marginTop: '24px' }}>
        <h2>Change Password</h2>

        <form onSubmit={handlePasswordChange}>
          <div className="field">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button
            className="btn"
            type="submit"
            disabled={passwordLoading}
          >
            {passwordLoading ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
