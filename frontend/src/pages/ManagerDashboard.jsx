import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

/* ── Nav items — add more here as features grow ── */
const NAV_ITEMS = [
  { id: 'team', label: 'Team', icon: '👥' },
  { id: 'projects', label: 'Projects', icon: '📁' },
  { id: 'planning', label: 'Planning', icon: '🧠' },
];

export default function ManagerDashboard() {
  const [selfInfo, setSelfInfo]         = useState(null);
  const [devs, setDevs]                 = useState([]);
  const [projects, setProjects]         = useState([]);
  
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showProjPanel, setShowProjPanel] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  
  // Drill-down project view state
  const [viewingProject, setViewingProject] = useState(null);
  const [loadingProject, setLoadingProject] = useState(false);

  // Planning & Estimation states
  const [planProjectId, setPlanProjectId] = useState('');
  const [planReqs, setPlanReqs] = useState('');
  const [planDeadline, setPlanDeadline] = useState('');
  const [planPriority, setPlanPriority] = useState('MEDIUM');
  const [planConstraints, setPlanConstraints] = useState('');
  const [estimating, setEstimating] = useState(false);
  const [estimationResult, setEstimationResult] = useState(null);

  const [loading, setLoading]           = useState(true);
  const [activeNav, setActiveNav]       = useState('team');
  const [sidebarOpen, setSidebarOpen]   = useState(true);

  // Add dev form
  const [devName, setDevName]     = useState('');
  const [email, setEmail]         = useState('');
  const [skills, setSkills]       = useState('');
  const [experience, setExperience] = useState('');
  const [available, setAvailable] = useState('AVAILABLE');

  // Project form states
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projStatus, setProjStatus] = useState('ACTIVE');
  const [projType, setProjType] = useState('INTERNAL');
  const [projDevs, setProjDevs] = useState([]); // array of IDs
  const [projIntegrations, setProjIntegrations] = useState([]);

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
      const [selfRes, devsRes, projRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/operations/get/self`, noCache),
        axios.get(`${API_BASE_URL}/api/operations/get/devs`, noCache),
        axios.get(`${API_BASE_URL}/get/project`, noCache),
      ]);
      if (selfRes.status === 'fulfilled') setSelfInfo(selfRes.value.data);
      if (devsRes.status === 'fulfilled') setDevs(devsRes.value.data);
      if (projRes.status === 'fulfilled') setProjects(projRes.value.data);
      if (selfRes.status === 'rejected' && (selfRes.reason?.response?.status === 401 || selfRes.reason?.response?.status === 403)) navigate('/login');
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectDetails = async (id) => {
    setLoadingProject(true);
    try {
      const noCache = { headers: { Authorization: `Bearer ${token}`, 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' } };
      const res = await axios.get(`${API_BASE_URL}/get/project/${id}`, noCache);
      setViewingProject(res.data);
    } catch (err) {
      alert('Failed to fetch project details.');
    } finally {
      setLoadingProject(false);
    }
  };

  const handleAddDev = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/operations/create/developers`,
        [{ name: devName, email, skills: skills.split(',').map(s => s.trim()), experience: parseFloat(experience), available }],
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDevName(''); setEmail(''); setSkills(''); setExperience(''); setAvailable('AVAILABLE');
      setShowAddPanel(false);
      fetchData();
    } catch (err) {
      alert('Failed to add developer: ' + (err.response?.data || err.message));
    }
  };

  const handleChangeStatus = async (devId, current) => {
    const next = current === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      await axios.put(`${API_BASE_URL}/api/operations/change/dev/status/${devId}?available=${next}`, null,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch { alert('Failed to update status'); }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const payload = {
        name: projName,
        description: projDesc,
        projectStatus: projStatus,
        projectType: projType,
        developerIds: projDevs.length > 0 ? projDevs : null,
        integrations: projIntegrations.length > 0 ? projIntegrations.map(int => ({
           provider: int.provider,
           baseUrl: int.baseUrl || null,
           authType: int.authType || null,
           clientId: int.clientId || null,
           clientSecret: int.clientSecret || null,
           apiKey: int.apiKey || null,
           accessToken: int.accessToken || null,
           refreshToken: int.refreshToken || null,
           scope: int.scope || null,
           config: int.config || null
        })) : null
      };
      
      if (editingProject) {
        await axios.put(`${API_BASE_URL}/update/project`, { ...payload, projectId: editingProject.id }, { headers });
        if (viewingProject && viewingProject.id === editingProject.id) {
           fetchProjectDetails(editingProject.id); // Refresh detail view if it's open
        }
      } else {
        await axios.post(`${API_BASE_URL}/create/project`, payload, { headers });
      }
      
      setShowProjPanel(false);
      fetchData();
    } catch (err) {
      alert('Failed to save project: ' + (err.response?.data || err.message));
    }
  };

  const handleRunEstimation = async (e) => {
    e.preventDefault();
    if (!planProjectId) return alert('Please select a project first.');
    setEstimating(true);
    setEstimationResult(null);
    try {
      const payload = {
        projectId: parseInt(planProjectId),
        requirements: planReqs,
        deadline: planDeadline,
        priority: planPriority,
        constraints: planConstraints
      };
      const res = await axios.post(`${API_BASE_URL}/estimate/project`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Simulate some fake wait time for the "AI" feel
      setTimeout(() => {
        setEstimating(false);
        setEstimationResult(res.data || 'Estimation input received successfully.');
      }, 1500);
    } catch (err) {
      setEstimating(false);
      alert('Estimation failed: ' + (err.response?.data || err.message));
    }
  };

  const addIntegration = () => {
    setProjIntegrations([...projIntegrations, { provider: 'GITHUB', baseUrl: '', accessToken: '' }]);
  };
  
  const updateIntegration = (index, field, value) => {
    const newInts = [...projIntegrations];
    newInts[index][field] = value;
    setProjIntegrations(newInts);
  };
  
  const removeIntegration = (index) => {
    setProjIntegrations(projIntegrations.filter((_, i) => i !== index));
  };

  const handleLogout = () => { localStorage.removeItem('token'); navigate('/login'); };

  const available_count   = devs.filter(d => d.availability === 'AVAILABLE').length;
  const unavailable_count = devs.filter(d => d.availability !== 'AVAILABLE').length;

  return (
    <>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        {/* ── Top Bar ────────────────────────────────── */}
        <header className="g-card" style={{
          borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none',
          padding: '0 1.5rem', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', height: '56px', flexShrink: 0, zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Hamburger toggle */}
            <button
              onClick={() => setSidebarOpen(o => !o)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '8px', color: 'var(--text-2)', fontSize: '1.1rem', lineHeight: 1 }}
            >☰</button>

            {/* Logo */}
            <div style={{
              width: '32px', height: '32px', borderRadius: '9px',
              background: 'var(--grad-vibrancy)',
              boxShadow: '0 4px 12px rgba(124,58,237,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="16" height="16" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="6"  r="3" fill="white" fillOpacity="0.95"/>
                <circle cx="6"  cy="21" r="3" fill="white" fillOpacity="0.95"/>
                <circle cx="22" cy="21" r="3" fill="white" fillOpacity="0.95"/>
                <line x1="14" y1="9" x2="6"  y2="18" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="14" y1="9" x2="22" y2="18" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="6" y1="21" x2="22" y2="21" stroke="white" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.3px', color: 'var(--text-1)' }}>
              Orch<span className="grad-text">Ops</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {selfInfo && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-1)' }}>{selfInfo.username}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Manager</div>
              </div>
            )}
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'var(--grad-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '0.82rem', color: '#fff',
            }}>
              {selfInfo?.username?.[0]?.toUpperCase() ?? '?'}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign Out</button>
          </div>
        </header>

        {/* ── Body (Sidebar + Content) ────────────────── */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* ── Sidebar ─────────────────────────────── */}
          <aside style={{
            width: sidebarOpen ? '220px' : '0px',
            overflow: 'hidden',
            flexShrink: 0,
            transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
            background: 'rgba(255,255,255,0.28)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(255,255,255,0.45)',
            display: 'flex',
            flexDirection: 'column',
            padding: sidebarOpen ? '1.25rem 0.75rem' : '0',
          }}>
            {/* Section label */}
            <p style={{
              fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-3)',
              textTransform: 'uppercase', letterSpacing: '0.6px',
              padding: '0 0.5rem', marginBottom: '0.5rem', whiteSpace: 'nowrap',
            }}>Workspace</p>

            {/* Nav links */}
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveNav(item.id); setViewingProject(null); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '0.6rem 0.75rem',
                  borderRadius: '10px', border: 'none', cursor: 'pointer',
                  background: activeNav === item.id ? 'rgba(79,70,229,0.12)' : 'transparent',
                  color: activeNav === item.id ? 'var(--indigo)' : 'var(--text-2)',
                  fontWeight: activeNav === item.id ? 700 : 500,
                  fontSize: '0.88rem',
                  transition: 'background 0.15s, color 0.15s',
                  whiteSpace: 'nowrap',
                  textAlign: 'left',
                }}
                onMouseOver={e => { if (activeNav !== item.id) e.currentTarget.style.background = 'rgba(255,255,255,0.5)'; }}
                onMouseOut={e => { if (activeNav !== item.id) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
                <span>{item.label}</span>
                {activeNav === item.id && (
                  <div style={{ marginLeft: 'auto', width: '4px', height: '4px', borderRadius: '50%', background: 'var(--indigo)' }} />
                )}
              </button>
            ))}

            {/* Spacer + version */}
            <div style={{ flex: 1 }} />
            <p style={{ fontSize: '0.68rem', color: 'var(--text-3)', padding: '0 0.5rem', whiteSpace: 'nowrap' }}>
              OrchOps · Manager Portal
            </p>
          </aside>

          {/* ── Main Content ──────────────────────────── */}
          <main style={{ flex: 1, padding: '1.75rem 2rem', overflowY: 'auto' }}>

            {activeNav === 'team' && (
              <>
                {/* Greeting */}
                <div className="fade-up" style={{ marginBottom: '1.25rem' }}>
                  <h1 style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.4px', color: 'var(--text-1)', lineHeight: 1.2 }}>
                    Good {getTimeOfDay()},{' '}
                    <span className="grad-text">{selfInfo ? selfInfo.username : '…'}</span> 👋
                  </h1>
                  <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                    Here's what's happening with your team today.
                  </p>
                </div>

                {/* Stat Cards */}
                <div className="fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                  <StatCard label="Total"       value={devs.length}       icon="👥" color="var(--grad-primary)" />
                  <StatCard label="Available"   value={available_count}   icon="✅" color="var(--grad-mint)" />
                  <StatCard label="Unavailable" value={unavailable_count} icon="🔴" color="var(--grad-danger)" />
                </div>

                {/* Developer Roster */}
                <div className="g-card fade-up-2">
                  <div style={{
                    padding: '1.1rem 1.4rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255,255,255,0.45)',
                  }}>
                    <div>
                      <h2 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-1)' }}>Developer Roster</h2>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: '2px' }}>{devs.length} member{devs.length !== 1 ? 's' : ''}</p>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowAddPanel(true)}>+ Add Developer</button>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div>
                    ) : devs.length === 0 ? (
                      <div style={{ padding: '3rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🧑‍💻</div>
                        <p style={{ fontWeight: 700, color: 'var(--text-2)', marginBottom: '0.4rem' }}>No developers yet</p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>Click "Add Developer" to onboard your first team member.</p>
                      </div>
                    ) : (
                      <table className="tbl">
                        <thead>
                          <tr>
                            <th>#</th><th>Name</th><th>Email</th><th>Experience</th><th>Skills</th><th>Status</th><th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {devs.map((dev, idx) => (
                            <tr key={dev.id ?? idx}>
                              <td style={{ color: 'var(--text-3)', fontWeight: 600 }}>{idx + 1}</td>
                              <td style={{ fontWeight: 700 }}>{dev.name}</td>
                              <td style={{ color: 'var(--text-2)' }}>{dev.email}</td>
                              <td style={{ color: 'var(--text-2)' }}>{dev.experience} yrs</td>
                              <td>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                  {dev.skills?.map((s, i) => (
                                    <span key={i} style={{
                                      padding: '2px 8px', borderRadius: '999px',
                                      background: 'rgba(79,70,229,0.1)', color: 'var(--indigo)',
                                      fontSize: '0.75rem', fontWeight: 700,
                                    }}>{s}</span>
                                  ))}
                                </div>
                              </td>
                              <td>
                                <span className={`pill ${dev.availability === 'AVAILABLE' ? 'pill-active' : 'pill-disabled'}`}>
                                  {dev.availability === 'AVAILABLE' ? 'Available' : 'Unavailable'}
                                </span>
                              </td>
                              <td>
                                <button
                                  className={`btn btn-sm ${dev.availability === 'AVAILABLE' ? 'btn-danger' : 'btn-mint'}`}
                                  onClick={() => handleChangeStatus(dev.id, dev.availability)}
                                >
                                  {dev.availability === 'AVAILABLE' ? 'Mark Busy' : 'Mark Free'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </>
            )}

            {activeNav === 'projects' && (
              <>
                {viewingProject ? (
                    // Detailed Project View
                    <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                       <div>
                          <button className="btn btn-ghost btn-sm" onClick={() => setViewingProject(null)} style={{ padding: '0', background: 'transparent', color: 'var(--indigo)' }}>← Back to Projects</button>
                       </div>

                       <div className="g-card" style={{ padding: '1.75rem 2rem', position: 'relative' }}>
                          <button className="btn btn-ghost btn-sm" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', borderColor: 'var(--indigo)', color: 'var(--indigo)' }} onClick={() => {
                              setEditingProject(viewingProject);
                              setProjName(viewingProject.name);
                              setProjDesc(viewingProject.description || '');
                              setProjStatus(viewingProject.status);
                              setProjType(viewingProject.projectType);
                              setProjDevs(viewingProject.developers ? viewingProject.developers.map(d => d.id) : []); 
                              setProjIntegrations(viewingProject.integrations || []); 
                              setShowProjPanel(true);
                          }}>Edit Project</button>
                          
                          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-1)' }}>{viewingProject.name}</h1>
                          <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1px', marginTop: '0.2rem' }}>{viewingProject.key}</p>
                          
                          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                             <span className="pill pill-active" style={{ fontSize: '0.85rem' }}>{viewingProject.status}</span>
                             <span className="pill" style={{ background: 'rgba(79,70,229,0.1)', color: 'var(--indigo)', fontSize: '0.85rem' }}>{viewingProject.projectType}</span>
                          </div>

                          <div style={{ marginTop: '1.5rem', fontSize: '1rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
                             {viewingProject.description || 'No description provided.'}
                          </div>
                       </div>

                       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                          <div className="g-card" style={{ padding: '1.5rem' }}>
                             <h3 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.4)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Assigned Developers ({viewingProject.developers?.length || 0})</h3>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {(!viewingProject.developers || viewingProject.developers.length === 0) && <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No developers assigned.</p>}
                                {viewingProject.developers?.map(d => (
                                    <div key={d.id} className="g-panel" style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div>
                                           <div style={{ fontWeight: 700, color: 'var(--text-1)' }}>{d.name}</div>
                                           <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{d.email}</div>
                                        </div>
                                        <span className={`pill ${d.availability === 'AVAILABLE' ? 'pill-active' : 'pill-disabled'}`} style={{ fontSize: '0.7rem' }}>
                                            {d.availability === 'AVAILABLE' ? 'Free' : 'Busy'}
                                        </span>
                                    </div>
                                ))}
                             </div>
                          </div>

                          <div className="g-card" style={{ padding: '1.5rem' }}>
                             <h3 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.4)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Integrations ({viewingProject.integrations?.length || 0})</h3>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {(!viewingProject.integrations || viewingProject.integrations.length === 0) && <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No integrations configured.</p>}
                                {viewingProject.integrations?.map((int, idx) => (
                                    <div key={idx} className="g-panel" style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 800, color: 'var(--indigo)', marginBottom: '0.3rem' }}>{int.provider}</div>
                                        {int.baseUrl && <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}><strong>URL:</strong> {int.baseUrl}</div>}
                                        {int.clientId && <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}><strong>Client:</strong> {int.clientId}</div>}
                                        <div style={{ fontSize: '0.75rem', color: 'var(--mint)', marginTop: '0.5rem', fontWeight: 700 }}>✓ Secrets Connected</div>
                                    </div>
                                ))}
                             </div>
                          </div>
                       </div>
                    </div>
                ) : (
                    // Master Projects View
                    <>
                      <div className="fade-up" style={{ marginBottom: '1.25rem' }}>
                        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.4px', color: 'var(--text-1)', lineHeight: 1.2 }}>
                          Projects
                        </h1>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                          Manage your team's active projects and third-party integrations.
                        </p>
                      </div>

                      <div className="g-card fade-up-2">
                        <div style={{
                          padding: '1.1rem 1.4rem',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          borderBottom: '1px solid rgba(255,255,255,0.45)',
                        }}>
                          <div>
                            <h2 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-1)' }}>All Projects</h2>
                          </div>
                          <button className="btn btn-primary btn-sm" onClick={() => {
                              setEditingProject(null);
                              setProjName(''); setProjDesc(''); setProjStatus('ACTIVE'); setProjType('INTERNAL');
                              setProjDevs([]); setProjIntegrations([]);
                              setShowProjPanel(true);
                          }}>+ Create Project</button>
                        </div>

                        <div style={{ padding: '1.5rem', display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                          {projects.map(p => (
                              <div key={p.id} className="g-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', cursor: 'pointer', transition: 'transform 0.15s, background 0.15s' }}
                                   onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                                   onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
                                   onClick={() => fetchProjectDetails(p.id)}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-1)' }}>{p.name} <br/><span style={{ color: 'var(--text-3)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '1px' }}>{p.key}</span></span>
                                    <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px', fontSize: '0.7rem' }} onClick={(e) => {
                                        e.stopPropagation(); // prevent card click
                                        setEditingProject(p);
                                        setProjName(p.name);
                                        setProjDesc(p.description || '');
                                        setProjStatus(p.status);
                                        setProjType(p.projectType);
                                        setProjDevs([]); // Clear so they can re-select or omit
                                        setProjIntegrations([]); 
                                        setShowProjPanel(true);
                                    }}>Edit</button>
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginTop: '0.5rem' }}>{p.description || 'No description provided.'}</div>
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem' }}>
                                    <span className="pill pill-active">{p.status}</span>
                                    <span className="pill" style={{ background: 'rgba(79,70,229,0.1)', color: 'var(--indigo)' }}>{p.projectType}</span>
                                </div>
                              </div>
                          ))}
                          {projects.length === 0 && !loading && (
                              <div style={{ gridColumn: '1 / -1', padding: '2rem', textAlign: 'center', color: 'var(--text-3)' }}>
                                 No projects found. Click "Create Project" to start one!
                              </div>
                          )}
                        </div>
                      </div>
                    </>
                )}
              </>
            )}
            
            {activeNav === 'planning' && (
              <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '800px', margin: '0 auto', padding: '2rem 0' }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'inline-block', padding: '10px', background: 'rgba(79,70,229,0.15)', borderRadius: '16px', marginBottom: '1rem', border: '1px solid rgba(79,70,229,0.3)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--indigo)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                       <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                    </svg>
                  </div>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.5px', color: 'var(--text-1)', lineHeight: 1.2 }}>
                    Orchestration <span className="grad-text">Engine</span>
                  </h1>
                  <p style={{ color: 'var(--text-3)', fontSize: '0.95rem', marginTop: '0.5rem', maxWidth: '500px', margin: '0.5rem auto 0' }}>
                    Define the parameters of your project and let OrchOps cross-reference your resources, dependencies, and integrations to orchestrate a plan.
                  </p>
                </div>

                {!estimationResult && !estimating ? (
                  <form className="g-card" style={{ width: '100%', padding: '2.5rem', position: 'relative', overflow: 'hidden' }} onSubmit={handleRunEstimation}>
                    {/* Glowing orb behind the form */}
                    <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '200px', height: '200px', background: 'var(--indigo)', filter: 'blur(100px)', opacity: 0.15, pointerEvents: 'none' }} />
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', position: 'relative', zIndex: 1 }}>
                      <div className="field">
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 700 }}>Target Project</label>
                        <select className="inp no-icon" style={{ padding: '0.8rem', fontSize: '1rem', background: 'rgba(255,255,255,0.4)', borderColor: 'rgba(79,70,229,0.2)' }} value={planProjectId} onChange={e => setPlanProjectId(e.target.value)} required>
                          <option value="">-- Select a Project to Orchestrate --</option>
                          {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 700 }}>Scope & Requirements</label>
                        <textarea className="inp no-icon" style={{ minHeight: '120px', padding: '1rem', fontSize: '0.95rem', background: 'rgba(255,255,255,0.4)' }} placeholder="Describe what needs to be built, expected outcomes, and core deliverables..." value={planReqs} onChange={e => setPlanReqs(e.target.value)} required />
                      </div>

                      <div className="grid-2">
                        <div className="field">
                          <label style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 700 }}>Target Deadline</label>
                          <input type="date" className="inp no-icon" style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.4)' }} value={planDeadline} onChange={e => setPlanDeadline(e.target.value)} required />
                        </div>
                        <div className="field">
                          <label style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 700 }}>Execution Priority</label>
                          <select className="inp no-icon" style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.4)' }} value={planPriority} onChange={e => setPlanPriority(e.target.value)}>
                            <option value="LOW">Low - Best Effort</option>
                            <option value="MEDIUM">Medium - Standard</option>
                            <option value="HIGH">High - Accelerated</option>
                            <option value="CRITICAL">Critical - Drop Everything</option>
                          </select>
                        </div>
                      </div>

                      <div className="field">
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-2)', fontWeight: 700 }}>Hard Constraints (Optional)</label>
                        <textarea className="inp no-icon" style={{ minHeight: '80px', padding: '1rem', background: 'rgba(255,255,255,0.4)' }} placeholder="e.g. Cannot add new developers, requires strict compliance..." value={planConstraints} onChange={e => setPlanConstraints(e.target.value)} />
                      </div>
                    </div>

                    <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center' }}>
                      <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', background: 'var(--grad-vibrancy)', border: 'none', boxShadow: '0 8px 20px rgba(124,58,237,0.3)', width: '100%' }}>
                        Initialize Orchestration
                      </button>
                    </div>
                  </form>
                ) : estimating ? (
                  <div className="g-card fade-up" style={{ width: '100%', padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                     <div className="spinner" style={{ margin: '0 auto 2rem', width: '50px', height: '50px', border: '3px solid rgba(79,70,229,0.1)', borderTopColor: 'var(--indigo)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                     <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-1)', marginBottom: '0.5rem' }}>Analyzing Vectors...</h2>
                     <p style={{ color: 'var(--text-3)' }}>Cross-referencing Developer Roster and Integration telemetry.</p>
                     <div style={{ width: '60%', height: '4px', background: 'rgba(79,70,229,0.1)', borderRadius: '4px', margin: '2rem auto 0', overflow: 'hidden' }}>
                        <div style={{ width: '50%', height: '100%', background: 'var(--indigo)', animation: 'slide 1.5s infinite ease-in-out' }} />
                        <style>{`@keyframes slide { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }`}</style>
                     </div>
                  </div>
                ) : (
                  <div className="g-card fade-up" style={{ width: '100%', padding: '3rem', position: 'relative', overflow: 'hidden', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                     <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'var(--grad-mint)' }} />
                     
                     <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mint)' }}>
                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <div>
                           <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-1)' }}>Telemetry Captured</h2>
                           <p style={{ color: 'var(--mint)', fontWeight: 600, fontSize: '0.85rem' }}>System acknowledged estimation parameters.</p>
                        </div>
                     </div>
                     
                     <div className="g-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.4)' }}>
                        <p style={{ color: 'var(--text-2)', lineHeight: 1.6, fontSize: '0.95rem', fontWeight: 700 }}>
                           {estimationResult}
                        </p>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.4)', paddingTop: '1rem' }}>
                           The dataset has been successfully serialized. Further orchestration logic and AI constraints evaluation will be processed by your external LLM pipeline.
                        </p>
                     </div>
                     
                     <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
                        <button className="btn btn-ghost" onClick={() => { setEstimationResult(null); setPlanReqs(''); setPlanConstraints(''); }}>
                           Start Another Orchestration
                        </button>
                     </div>
                  </div>
                )}
              </div>
            )}

          </main>
        </div>
      </div>

      {/* ── Add Developer Modal ───────────────────── */}
      {showAddPanel && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(10,15,30,0.35)', backdropFilter: 'blur(6px)',
        }} onClick={() => setShowAddPanel(false)}>
          <div className="g-card fade-up" style={{ width: '440px', maxWidth: '95vw' }} onClick={e => e.stopPropagation()}>
            <div style={{
              padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.45)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-1)' }}>Add Developer</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '2px' }}>Onboard a new team member</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddPanel(false)} style={{ padding: '0.3rem 0.7rem' }}>✕</button>
            </div>

            <form onSubmit={handleAddDev} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label>Full Name</label>
                <input className="inp no-icon" placeholder="Jane Smith" value={devName} onChange={e => setDevName(e.target.value)} required />
              </div>
              <div className="field">
                <label>Email</label>
                <input className="inp no-icon" type="email" placeholder="jane@company.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="field">
                <label>Skills <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(comma separated)</span></label>
                <input className="inp no-icon" placeholder="React, Java, Docker" value={skills} onChange={e => setSkills(e.target.value)} required />
              </div>
              <div className="field">
                <label>Experience (Years)</label>
                <input className="inp no-icon" type="number" step="0.1" min="0" placeholder="e.g. 3.5" value={experience} onChange={e => setExperience(e.target.value)} required />
              </div>
              <div className="field">
                <label>Initial Status</label>
                <select className="inp no-icon" value={available} onChange={e => setAvailable(e.target.value)}>
                  <option value="AVAILABLE">Available</option>
                  <option value="UNAVAILABLE">Unavailable</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddPanel(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Add to Team</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Project Create/Edit Modal ───────────────────── */}
      {showProjPanel && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,15,30,0.35)', backdropFilter: 'blur(6px)' }} onClick={() => setShowProjPanel(false)}>
          <div className="g-card fade-up" style={{ width: '640px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                 <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>{editingProject ? 'Edit Project' : 'Create Project'}</h2>
                 {editingProject && <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: '2px' }}>Modifying {editingProject.name}</p>}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowProjPanel(false)} style={{ padding: '0.3rem 0.7rem' }}>✕</button>
            </div>
            
            <form onSubmit={handleSaveProject} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label>Project Name</label>
                <input className="inp no-icon" value={projName} onChange={e => setProjName(e.target.value)} required disabled={!!editingProject} />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea className="inp no-icon" value={projDesc} onChange={e => setProjDesc(e.target.value)} required style={{ minHeight: '80px', resize: 'vertical' }} />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>Status</label>
                  <select className="inp no-icon" value={projStatus} onChange={e => setProjStatus(e.target.value)}>
                    <option value="ACTIVE">Active</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div className="field">
                  <label>Type</label>
                  <select className="inp no-icon" value={projType} onChange={e => setProjType(e.target.value)}>
                    <option value="INTERNAL">Internal</option>
                    <option value="SOFTWARE">Software</option>
                    <option value="SERVICE">Service</option>
                    <option value="LIBRARY">Library</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              
              <div className="field">
                <label>Assign Developers</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.2rem' }}>
                  {devs.map(d => {
                    const isSelected = projDevs.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setProjDevs(projDevs.filter(id => id !== d.id));
                          } else {
                            setProjDevs([...projDevs, d.id]);
                          }
                        }}
                        style={{
                          padding: '0.45rem 0.9rem',
                          borderRadius: '999px',
                          border: `1px solid ${isSelected ? 'rgba(79,70,229,0.8)' : 'rgba(255,255,255,0.7)'}`,
                          background: isSelected ? 'rgba(79,70,229,0.15)' : 'rgba(255,255,255,0.3)',
                          color: isSelected ? 'var(--indigo)' : 'var(--text-2)',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                        onMouseOver={e => !isSelected && (e.currentTarget.style.background = 'rgba(255,255,255,0.6)')}
                        onMouseOut={e => !isSelected && (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
                      >
                        {isSelected && <span style={{ fontSize: '0.7rem' }}>✓</span>}
                        {d.name}
                      </button>
                    );
                  })}
                  {devs.length === 0 && <span style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>No developers available to assign.</span>}
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.4)', paddingTop: '1.2rem', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-1)' }}>Integrations</h3>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addIntegration}>+ Add Integration</button>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {projIntegrations.map((int, i) => (
                    <div key={i} className="g-panel" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                        <select className="inp no-icon" style={{ width: '220px', padding: '0.4rem', fontSize: '0.85rem' }} value={int.provider} onChange={e => updateIntegration(i, 'provider', e.target.value)}>
                          <option value="GITHUB">GitHub</option>
                          <option value="JIRA">Jira</option>
                          <option value="GOOGLE_DOCS">Google Docs</option>
                        </select>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeIntegration(i)} style={{ color: 'var(--rose)', borderColor: 'var(--rose)' }}>Remove</button>
                      </div>
                      
                      {/* Dynamic fields based on provider */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
                        
                        {int.provider === 'JIRA' && (
                           <>
                             <div className="field">
                                <label>Jira Base URL</label>
                                <input className="inp no-icon" placeholder="https://your-domain.atlassian.net" value={int.baseUrl || ''} onChange={e => updateIntegration(i, 'baseUrl', e.target.value)} required/>
                             </div>
                             <div className="field">
                                <label>Username / Email</label>
                                <input className="inp no-icon" placeholder="admin@company.com" value={int.clientId || ''} onChange={e => updateIntegration(i, 'clientId', e.target.value)} required/>
                             </div>
                             <div className="field">
                                <label>API Token</label>
                                <input type="password" className="inp no-icon" placeholder="••••••••••••••" value={int.apiKey || ''} onChange={e => updateIntegration(i, 'apiKey', e.target.value)} required/>
                             </div>
                           </>
                        )}

                        {int.provider === 'GITHUB' && (
                           <>
                             <div className="field">
                                <label>GitHub API URL</label>
                                <input className="inp no-icon" placeholder="https://api.github.com" value={int.baseUrl || ''} onChange={e => updateIntegration(i, 'baseUrl', e.target.value)} required/>
                             </div>
                             <div className="field">
                                <label>Personal Access Token</label>
                                <input type="password" className="inp no-icon" placeholder="ghp_..." value={int.accessToken || ''} onChange={e => updateIntegration(i, 'accessToken', e.target.value)} required/>
                             </div>
                           </>
                        )}

                        {int.provider === 'GOOGLE_DOCS' && (
                           <>
                             <div className="field">
                                <label>Client ID</label>
                                <input className="inp no-icon" placeholder="12345.apps.googleusercontent.com" value={int.clientId || ''} onChange={e => updateIntegration(i, 'clientId', e.target.value)} required/>
                             </div>
                             <div className="field">
                                <label>Client Secret</label>
                                <input type="password" className="inp no-icon" placeholder="••••••••••••••" value={int.clientSecret || ''} onChange={e => updateIntegration(i, 'clientSecret', e.target.value)} required/>
                             </div>
                             <div className="field">
                                <label>Refresh Token</label>
                                <input type="password" className="inp no-icon" placeholder="1//0e..." value={int.refreshToken || ''} onChange={e => updateIntegration(i, 'refreshToken', e.target.value)} required/>
                             </div>
                           </>
                        )}
                        
                      </div>
                    </div>
                  ))}
                  {projIntegrations.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>No integrations configured. Add one above.</p>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowProjPanel(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>{editingProject ? 'Save Changes' : 'Create Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="g-card" style={{ padding: '1.1rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: color }} />
      </div>
      <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-1)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-3)', marginTop: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
