import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('userId');
    const role = localStorage.getItem('userRole'); // we may need to store role on login

    if (!token) {
      setError('Not authenticated');
      setLoading(false);
      return;
    }

    // For quick role check without extra fetch; fallback: fetch /api/auth/me
    if (role !== 'admin') {
      // Fetch current user to verify role
      axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          if (res.data.user.role !== 'admin') {
            setError('Access denied. Admins only.');
            setLoading(false);
            return;
          }
          setUser(res.data.user);
          loadData(token);
        })
        .catch(() => {
          setError('Failed to verify admin role');
          setLoading(false);
        });
    } else {
      // We already have admin role (maybe from previous login)
      setUser({ id: userStr, role });
      loadData(token);
    }
  }, []);

  const loadData = async (token) => {
    try {
      const [templatesRes, usersRes] = await Promise.all([
        axios.get('/api/admin/templates', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setTemplates(templatesRes.data.templates);
      setUsers(usersRes.data.users);
    } catch (err) {
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Delete this template?')) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`/api/admin/templates/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setTemplates(templates.filter(t => t._id !== id));
    } catch (err) {
      alert('Failed to delete template: ' + (err.response?.data?.message || err.message));
    }
  };

  const deleteUser = async (id, email) => {
    if (id === user.id) {
      alert('Cannot delete yourself');
      return;
    }
    if (!confirm(`Delete user ${email}?`)) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`/api/admin/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(users.filter(u => u._id !== id));
    } catch (err) {
      alert('Failed to delete user: ' + (err.response?.data?.message || err.message));
    }
  };

  const toggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const token = localStorage.getItem('token');
    try {
      const res = await axios.put(`/api/admin/users/${id}/role`, { role: newRole }, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(users.map(u => u._id === id ? res.data.user : u));
    } catch (err) {
      alert('Failed to update role: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) return <p>Loading admin dashboard...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Admin Dashboard</h1>
      <div style={{ marginBottom: '2rem' }}>
        <h2>Statistics</h2>
        <p>Total Templates: {templates.length}</p>
        <p>Total Users: {users.length}</p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h2>Templates</h2>
        {templates.length === 0 ? (
          <p>No templates yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Owner</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Public</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Created</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {templates.map(t => (
                <tr key={t._id}>
                  <td style={{ padding: '0.5rem' }}>{t.name}</td>
                  <td style={{ padding: '0.5rem' }}>{t.userId ? t.userId.substring(0,8) + '...' : '-'}</td>
                  <td style={{ padding: '0.5rem' }}>{t.isPublic ? 'Yes' : 'No'}</td>
                  <td style={{ padding: '0.5rem' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <button onClick={() => deleteTemplate(t._id)} style={{ color: 'red', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <h2>Users</h2>
        {users.length === 0 ? (
          <p>No users.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Role</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Joined</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ padding: '0.5rem' }}>{u.name}</td>
                  <td style={{ padding: '0.5rem' }}>{u.email}</td>
                  <td style={{ padding: '0.5rem' }}>{u.role}</td>
                  <td style={{ padding: '0.5rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <button onClick={() => toggleRole(u._id, u.role)} style={{ marginRight: '0.5rem', cursor: 'pointer' }}>
                      Toggle Role
                    </button>
                    <button onClick={() => deleteUser(u._id, u.email)} style={{ color: 'red', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
