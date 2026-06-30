import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [tab, setTab] = useState('details');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [pwdForm, setPwdForm] = useState({ password: '', confirm: '' });

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwdForm.password !== pwdForm.confirm) { toast.error('Passwords do not match'); return; }
    if (pwdForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      await updateProfile({ password: pwdForm.password });
      toast.success('Password updated successfully');
      setPwdForm({ password: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="profile-page container">
      <div className="profile-header">
        <div className="profile-avatar">{user.name?.[0]?.toUpperCase()}</div>
        <div>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
      </div>

      <div className="profile-tabs">
        <button className={`profile-tab${tab === 'details' ? ' active' : ''}`} onClick={() => setTab('details')}>Profile Details</button>
        <button className={`profile-tab${tab === 'password' ? ' active' : ''}`} onClick={() => setTab('password')}>Change Password</button>
      </div>

      {tab === 'details' && (
        <div className="card profile-card">
          <h2>Personal Information</h2>
          <form onSubmit={handleDetailsSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input value={user.email} disabled />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit mobile number" />
            </div>
            <button type="submit" className="btn btn-filled" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card profile-card">
          <h2>Change Password</h2>
          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={pwdForm.password} onChange={e => setPwdForm(f => ({ ...f, password: e.target.value }))} required placeholder="At least 6 characters" />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" value={pwdForm.confirm} onChange={e => setPwdForm(f => ({ ...f, confirm: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-filled" disabled={saving}>
              {saving ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
