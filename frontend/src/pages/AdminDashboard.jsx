import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

export default function AdminDashboard() {
  const [enterprise, setEnterprise]   = useState(null);
  const [managers, setManagers]       = useState([]);
  const [selfInfo, setSelfInfo]       = useState(null);
  const [loading, setLoading]         = useState(true);
  const [showAddPanel, setShowAddPanel] = useState(false);

  // Add manager form
  const [managerName, setManagerName] = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');

  const navigate = useNavigate();
  const token    = localStorage.getItem('token');

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const noCache = { headers: { Authorization: `Bearer ${token}`, 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' } };
      const [entRes, mgrRes, selfRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/operations/get/enterprise/info`, noCache),
        axios.get(`${API_BASE_URL}/api/operations/get/managers`,        noCache),
        axios.get(`${API_BASE_URL}/api/operations/get/admin/self`,      noCache),
      ]);
      setEnterprise(entRes.data);
      setManagers(mgrRes.data);
      setSelfInfo(selfRes.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleAddManager = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/operations/create/managers`,
        { managerName, email, password },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setManagerName(''); setEmail(''); setPassword('');
      setShowAddPanel(false);
      fetchData();
    } catch (err) {
      alert('Failed to add manager: ' + (err.response?.data || err.message));
    }
  };

  const handleToggleManager = async (id, currentlyEnabled) => {
    try {
      await axios.put(`${API_BASE_URL}/api/operations/toggle/manager/${id}`, null,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (err) {
      alert('Failed to update manager status: ' + (err.response?.data || err.message));
    }
  };

  const handleLogout = () => { localStorage.removeItem('token'); navigate('/login'); };

  return (
    <>
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        {/* ── Top Navigation Bar ─────────────────────── */}
        <header className="g-card" style={{
          borderRadius: 0,
          borderLeft: 'none', borderRight: 'none', borderTop: 'none',
          padding: '0 2rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: '60px', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Logo */}
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'var(--grad-vibrancy)',
              boxShadow: '0 4px 14px rgba(124,58,237,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="6"  r="3" fill="white" fillOpacity="0.95"/>
                <circle cx="6"  cy="21" r="3" fill="white" fillOpacity="0.95"/>
                <circle cx="22" cy="21" r="3" fill="white" fillOpacity="0.95"/>
                <line x1="14" y1="9"  x2="6"  y2="18" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="14" y1="9"  x2="22" y2="18" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="6"  y1="21" x2="22" y2="21" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.3px', color: 'var(--text-1)' }}>
              Orch<span className="grad-text">Ops</span>
            </span>
            <div style={{ width: '1px', height: '20px', background: 'rgba(0,0,0,0.12)', margin: '0 4px' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-3)' }}>Admin Console</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {selfInfo && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-1)' }}>{selfInfo.username}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{enterprise?.companyName} · Admin</div>
              </div>
            )}
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'var(--grad-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '0.9rem', color: '#fff',
            }}>
              {selfInfo?.username?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign Out</button>
          </div>
        </header>

        {/* ── Main Content ───────────────────────────── */}
        <main style={{ flex: 1, padding: '2rem', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>

          {/* Greeting + Enterprise Banner */}
          <div className="fade-up" style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--text-1)', lineHeight: 1.2 }}>
              Good {getTimeOfDay()},{' '}
              <span className="grad-text">{selfInfo?.username ?? 'Admin'}</span> 👋
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
              Managing <strong>{enterprise?.companyName ?? '—'}</strong> · Admin Console
            </p>
          </div>

          {/* ── Stat Cards ──────────────────────────── */}
          <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <StatCard label="Total Managers" value={managers.length} icon="👔" color="var(--grad-primary)" />
            <StatCard label="Active Roles"   value={managers.length > 0 ? managers.length : 0} icon="🔑" color="var(--grad-vibrancy)" />
          </div>

          {/* ── Enterprise Info Card ─────────────────── */}
          {enterprise && (
            <div className="g-card fade-up" style={{ marginBottom: '1.5rem' }}>
              <div style={{
                padding: '1.25rem 1.5rem',
                display: 'flex', alignItems: 'center', gap: '1.25rem',
                borderBottom: '1px solid rgba(255,255,255,0.45)',
              }}>
                <div style={{
                  width: '52px', height: '52px', borderRadius: '14px',
                  background: 'var(--grad-vibrancy)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', flexShrink: 0,
                  boxShadow: '0 6px 18px rgba(124,58,237,0.3)',
                }}>🏢</div>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-1)' }}>{enterprise.companyName}</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-3)', marginTop: '3px' }}>{enterprise.description}</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Managers Table Card ──────────────────── */}
          <div className="g-card fade-up-2">
            {/* Card header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255,255,255,0.45)',
            }}>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-1)' }}>Manager Roster</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '2px' }}>{managers.length} manager{managers.length !== 1 ? 's' : ''} in your organisation</p>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddPanel(true)}>
                + Add Manager
              </button>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              {loading ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div>
              ) : managers.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>👔</div>
                  <p style={{ fontWeight: 700, color: 'var(--text-2)', marginBottom: '0.4rem' }}>No managers yet</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>Click "+ Add Manager" to invite your first manager.</p>
                </div>
              ) : (
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Member Since</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {managers.map((mgr, idx) => (
                      <tr key={mgr.id ?? idx}>
                        <td style={{ color: 'var(--text-3)', fontWeight: 600 }}>{idx + 1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                              width: '30px', height: '30px', borderRadius: '50%',
                              background: 'var(--grad-primary)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.75rem', fontWeight: 800, color: '#fff', flexShrink: 0,
                            }}>
                              {mgr.username?.[0]?.toUpperCase()}
                            </div>
                            <span style={{ fontWeight: 700 }}>{mgr.username}</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-2)' }}>{mgr.email}</td>
                        <td>
                          <span style={{
                            padding: '3px 10px', borderRadius: '999px',
                            background: 'rgba(79,70,229,0.1)', color: 'var(--indigo)',
                            fontSize: '0.75rem', fontWeight: 700,
                          }}>
                            {mgr.role?.replace('ROLE_', '') ?? 'MANAGER'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>
                          {mgr.createdAt ? new Date(mgr.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                        <td>
                          <span className={`pill ${mgr.enabled ? 'pill-active' : 'pill-disabled'}`}>
                            {mgr.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`btn btn-sm ${mgr.enabled ? 'btn-danger' : 'btn-mint'}`}
                            onClick={() => handleToggleManager(mgr.id, mgr.enabled)}
                          >
                            {mgr.enabled ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* ── Add Manager Modal ──────────────────────── */}
      {showAddPanel && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(10,15,30,0.35)',
          backdropFilter: 'blur(6px)',
        }} onClick={() => setShowAddPanel(false)}>
          <div className="g-card fade-up" style={{ width: '440px', maxWidth: '95vw' }} onClick={e => e.stopPropagation()}>
            {/* Modal header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid rgba(255,255,255,0.45)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-1)' }}>Add Manager</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '2px' }}>Create a new manager account</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddPanel(false)} style={{ padding: '0.3rem 0.7rem' }}>✕</button>
            </div>

            <form onSubmit={handleAddManager} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* ── Seeder Quick-Fill Chips ─── */}
              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                  ⚡ Quick Fill (Seeded Data)
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[
                    { label: 'Manager · 123', name: 'Manager', email: 'manager@sample.com', pass: '123' },
                    { label: 'Manager2 · 123', name: 'Manager2', email: 'manager2@sample.com', pass: '123' },
                  ].map(preset => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => { setManagerName(preset.name); setEmail(preset.email); setPassword(preset.pass); }}
                      style={{
                        padding: '0.35rem 0.85rem',
                        borderRadius: '999px',
                        border: '1px solid rgba(79,70,229,0.3)',
                        background: 'rgba(79,70,229,0.08)',
                        color: 'var(--indigo)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                      }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(79,70,229,0.16)'}
                      onMouseOut={e => e.currentTarget.style.background = 'rgba(79,70,229,0.08)'}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>Username</label>
                <input className="inp no-icon" placeholder="manager-username" value={managerName} onChange={e => setManagerName(e.target.value)} required />
              </div>
              <div className="field">
                <label>Email</label>
                <input className="inp no-icon" type="email" placeholder="manager@company.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="field">
                <label>Password</label>
                <input className="inp no-icon" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddPanel(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Create Manager</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Helper Components ──────────────────────── */
function StatCard({ label, value, icon, color }) {
  return (
    <div className="g-card" style={{ padding: '1.25rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '1.4rem' }}>{icon}</span>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
      </div>
      <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-1)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-3)', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
