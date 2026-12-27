import { useEffect, useRef, useState } from 'react';
import { Award, ImagePlus, Loader2, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { compressImageFile } from '../utils/imageHelpers';
import { getInitials } from '../utils/timeAgo';

export default function ProfileModal({ isOpen, onClose, onSaved, onLoggedOut }) {
  const { user, updateUser, logout } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      setDisplayName(user.displayName || '');
      setBio(user.bio || '');
      setAvatar(user.avatar || '');
      setError('');
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  async function handleAvatarFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageFile(file, { maxWidth: 400, quality: 0.8 });
      setAvatar(dataUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      e.target.value = '';
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.updateProfile({ displayName, bio, avatar });
      updateUser(res.user);
      onSaved?.('Profile updated!');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    onLoggedOut?.('Signed out.');
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Your Profile</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div className="post-avatar" style={{ width: 62, height: 62, fontSize: 22 }}>
            {avatar ? <img src={avatar} alt={displayName} /> : getInitials(user.displayName)}
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{user.displayName}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>@{user.username}</div>
            <div style={{ marginTop: 5, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`tier-badge tier-badge--${(user.tier || 'Silver').toLowerCase()}`}>
                <span className="tier-level-dot">{user.level || 2}</span>
                <Award size={12} />
                <span>{user.tier || 'Silver'}</span>
              </span>
              <span style={{ fontSize: 12, color: 'var(--accent-yellow)', fontWeight: 700 }}>
                {user.points} Pts
              </span>
            </div>
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom: 16 }}>
          <div className="mini-stat-card">
            <div className="mini-stat-value">{user.followersCount || 0}</div>
            <div className="mini-stat-label">Followers</div>
          </div>
          <div className="mini-stat-card">
            <div className="mini-stat-value">{user.followingCount || 0}</div>
            <div className="mini-stat-label">Following</div>
          </div>
          <div className="mini-stat-card">
            <div className="mini-stat-value">{user.profileCompletion || 30}%</div>
            <div className="mini-stat-label">Complete</div>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSave}>
          <div className="form-group">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarFile}
            />
            <button
              type="button"
              className="upload-chip-btn"
              onClick={() => fileRef.current?.click()}
            >
              <ImagePlus size={15} />
              <span>Change Avatar Photo</span>
            </button>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-name">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              className="form-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-bio">
              Bio
            </label>
            <textarea
              id="prof-bio"
              className="form-textarea"
              style={{ minHeight: 74 }}
              placeholder="Tell the community about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving && <Loader2 size={16} className="spin" />}
              <span>Save Changes</span>
            </button>

            <button type="button" className="secondary-btn" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
