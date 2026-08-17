import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { API_BASE_URL } from '../config';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  
  // Auth state
  const [step, setStep] = useState(1); // 1 = credentials, 2 = OTP
  const [username, setUsername] = useState('Manager');
  const [password, setPassword] = useState('123');
  const [otp, setOtp] = useState('123456'); // Autofilled for testing
  
  // Enterprise fields
  const [name, setName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [description, setDescription] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/api/user/login`, { username, password });
      // On success, we switch to OTP step
      setStep(2);
    } catch (err) {
      alert('Login failed: ' + (err.response?.data || err.message));
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/api/user/verify-otp`, { username, otp });
      const token = res.data.token;
      localStorage.setItem('token', token);
      
      const decoded = jwtDecode(token);
      if (decoded.scope.includes('ROLE_ADMIN')) {
        navigate('/admin');
      } else if (decoded.scope.includes('ROLE_MANAGER')) {
        navigate('/manager');
      } else {
        alert('Unknown role');
      }
    } catch (err) {
      alert('OTP verification failed: ' + (err.response?.data || err.message));
    }
  };

  const handleCreateEnterprise = async (e) => {
    e.preventDefault();
    try {
      // 1. Create the enterprise
      await axios.post(`${API_BASE_URL}/api/user/create/enterprise`, {
        name,
        adminName,
        description
      });
      
      // 2. Create the admin user
      await axios.post(`${API_BASE_URL}/api/user/create/admin`, {
        adminName: adminName,
        password: adminPassword,
        email: adminEmail,
        companyName: name
      });
      
      // Transition smoothly to login page and autofill credentials
      setUsername(adminName);
      setPassword(adminPassword);
      setIsLogin(true);
      setStep(1);
    } catch (err) {
      let errorMsg = err.message;
      if (err.response?.data) {
         if (typeof err.response.data === 'string') {
             errorMsg = err.response.data;
         } else if (err.response.data.message) {
             errorMsg = err.response.data.message;
         } else {
             errorMsg = JSON.stringify(err.response.data);
         }
      }
      alert('Creation failed: ' + errorMsg);
    }
  };

  return (
    <>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>

      <div className="page-center">
        <div className="g-card" style={{ width: '400px' }}>
          <div className="mac-bar">
            {isLogin ? 'OrchOps Sign In' : 'Create Enterprise'}
          </div>
          
          <div style={{ padding: '2rem' }}>
            {isLogin ? (
              step === 1 ? (
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* ── Seeder Quick-Fill Chips ─── */}
                  <div>
                    <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                      ⚡ Quick Fill (Seeded Data)
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {[
                        { label: 'Admin · 123', user: 'Admin', pass: '123' },
                        { label: 'Manager · 123', user: 'Manager', pass: '123' },
                      ].map(preset => (
                        <button
                          key={preset.user}
                          type="button"
                          onClick={() => { setUsername(preset.user); setPassword(preset.pass); }}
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
                    <div className="input-wrap">
                      <input className="inp no-icon" value={username} onChange={e => setUsername(e.target.value)} required />
                    </div>
                  </div>
                  <div className="field">
                    <label>Password</label>
                    <div className="input-wrap">
                      <input className="inp no-icon" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '1rem' }}>
                    Sign In
                  </button>
                  
                  <p style={{ fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(false); }} style={{ color: 'var(--indigo)' }}>
                      Create a new Enterprise
                    </a>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', textAlign: 'center', marginBottom: '1rem' }}>
                    An OTP has been sent to your registered email address.
                  </p>
                  <div className="field">
                    <label>Enter 6-digit OTP</label>
                    <div className="input-wrap">
                      <input className="inp no-icon" value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} required />
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '1rem' }}>
                    Verify OTP
                  </button>
                  
                  <p style={{ fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); setStep(1); }} style={{ color: 'var(--indigo)' }}>
                      Back to Login
                    </a>
                  </p>
                </form>
              )
            ) : (
              <form onSubmit={handleCreateEnterprise} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="field">
                  <label>Enterprise Name</label>
                  <div className="input-wrap">
                    <input className="inp no-icon" value={name} onChange={e => setName(e.target.value)} required />
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <div className="input-wrap">
                    <input className="inp no-icon" value={description} onChange={e => setDescription(e.target.value)} required />
                  </div>
                </div>
                <div className="field">
                  <label>Admin Username</label>
                  <div className="input-wrap">
                    <input className="inp no-icon" value={adminName} onChange={e => setAdminName(e.target.value)} required />
                  </div>
                </div>
                <div className="field">
                  <label>Admin Email</label>
                  <div className="input-wrap">
                    <input className="inp no-icon" type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} required />
                  </div>
                </div>
                <div className="field">
                  <label>Admin Password</label>
                  <div className="input-wrap">
                    <input className="inp no-icon" type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required />
                  </div>
                </div>
                
                <button type="submit" className="btn btn-vibrancy btn-full" style={{ marginTop: '1rem' }}>
                  Create Enterprise
                </button>
                
                <p style={{ fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>
                  <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(true); setStep(1); }} style={{ color: 'var(--indigo)' }}>
                    Back to Login
                  </a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
