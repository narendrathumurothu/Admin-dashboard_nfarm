import React, { useState, useEffect, useCallback } from 'react';

const BASE_URL = 'http://localhost:4000';

const PAGES = { dashboard: '📊 Dashboard', vendors: '👨‍🌾 Farmers', firms: '🏡 Firms', products: '📦 Products', orders: '📋 Orders' };

const ADS = [
  { emoji: '🌾', title: 'Fresh from Farm!',       desc: 'Direct farm-to-table products',  bg: 'linear-gradient(135deg, #14532d, #22c55e)', tag: 'NFarm'   },
  { emoji: '🥦', title: 'Organic Vegetables',     desc: '100% natural, no pesticides',    bg: 'linear-gradient(135deg, #166534, #4ade80)', tag: 'Organic' },
  { emoji: '🍎', title: 'Fresh Fruits Daily',     desc: 'Delivered fresh every morning',  bg: 'linear-gradient(135deg, #991b1b, #f87171)', tag: 'Fresh'   },
  { emoji: '🌽', title: 'Support Local Farmers',  desc: 'Buy directly from farmers',      bg: 'linear-gradient(135deg, #92400e, #fbbf24)', tag: 'Local'   },
  { emoji: '🥛', title: 'Pure Dairy Products',    desc: 'Fresh milk & dairy daily',       bg: 'linear-gradient(135deg, #1e40af, #60a5fa)', tag: 'Dairy'   },
];

const badge = (status) => {
  const map = {
    'Pending':          { bg: '#fefce8', color: '#ca8a04', icon: '⏳' },
    'Confirmed':        { bg: '#eff6ff', color: '#2563eb', icon: '✅' },
    'Out for Delivery': { bg: '#f0f9ff', color: '#0284c7', icon: '🚚' },
    'Delivered':        { bg: '#f0fdf4', color: '#16a34a', icon: '🎉' },
    'Cancelled':        { bg: '#fef2f2', color: '#dc2626', icon: '❌' },
  };
  const s = map[status] || { bg: '#f3f4f6', color: '#6b7280', icon: '•' };
  return (
    <span style={{ background: s.bg, color: s.color, padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
      {s.icon} {status}
    </span>
  );
};

// ─── Ad Banner ────────────────────────────────────────────────────────────────
const AdBanner = () => {
  const [current, setCurrent]     = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true);
      setTimeout(() => { setCurrent(prev => (prev + 1) % ADS.length); setAnimating(false); }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const ad = ADS[current];
  return (
    <div style={{ background: ad.bg, borderRadius: 16, padding: '16px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, opacity: animating ? 0 : 1, transform: animating ? 'translateY(-4px)' : 'translateY(0)', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -20, top: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
      <div style={{ position: 'absolute', right: 40, bottom: -30, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
      <p style={{ fontSize: 40, margin: 0, zIndex: 1 }}>{ad.emoji}</p>
      <div style={{ flex: 1, zIndex: 1 }}>
        <p style={{ color: 'white', fontWeight: 800, fontSize: 16, margin: 0 }}>{ad.title}</p>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, margin: '4px 0 0' }}>{ad.desc}</p>
      </div>
      <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, zIndex: 1 }}>{ad.tag}</span>
      <div style={{ display: 'flex', gap: 4, zIndex: 1 }}>
        {ADS.map((_, i) => (
          <div key={i} onClick={() => setCurrent(i)} style={{ width: i === current ? 16 : 6, height: 6, borderRadius: 3, cursor: 'pointer', background: i === current ? 'white' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s' }} />
        ))}
      </div>
    </div>
  );
};

// ─── Login ────────────────────────────────────────────────────────────────────
const Login = ({ onLogin }) => {
  const [form, setForm]           = useState({ email: '', password: '' });
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);
  const [adIndex, setAdIndex]     = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password States
  const [isForgot, setIsForgot]               = useState(false);
  const [forgotStep, setForgotStep]           = useState(1);
  const [forgotEmail, setForgotEmail]         = useState('');
  const [forgotOtp, setForgotOtp]             = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotTimer, setForgotTimer]         = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setAdIndex(prev => (prev + 1) % ADS.length), 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (forgotTimer <= 0) return;
    const t = setInterval(() => setForgotTimer(prev => prev - 1), 1000);
    return () => clearInterval(t);
  }, [forgotTimer]);

  const formatTimer = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const res  = await fetch(`${BASE_URL}/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (res.ok) { localStorage.setItem('adminToken', data.token); localStorage.setItem('adminName', data.admin.username); onLogin(data.token); }
      else setError(data.message || 'Login failed!');
    } catch { setError('Server not connected!'); }
    setLoading(false);
  };

  const handleForgotSendOTP = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setSuccess('');
    try {
      const res  = await fetch(`${BASE_URL}/admin/forgot-password/send-otp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail }) });
      const data = await res.json();
      if (res.ok) { setForgotStep(2); setForgotTimer(600); setSuccess(`✅ OTP sent to ${forgotEmail}!`); }
      else setError(data.message || 'Failed!');
    } catch { setError('Server not connected!'); }
    setLoading(false);
  };

  const handleForgotVerifyOTP = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setSuccess('');
    try {
      const res  = await fetch(`${BASE_URL}/admin/forgot-password/verify-otp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail, otp: forgotOtp }) });
      const data = await res.json();
      if (res.ok) { setForgotStep(3); setSuccess('✅ OTP verified!'); }
      else setError(data.message || 'Invalid OTP!');
    } catch { setError('Server not connected!'); }
    setLoading(false);
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setError('Passwords do not match!'); return; }
    setLoading(true); setError(''); setSuccess('');
    try {
      const res  = await fetch(`${BASE_URL}/admin/forgot-password/reset`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail, newPassword }) });
      const data = await res.json();
      if (res.ok) {
        setSuccess('✅ Password reset successfully! Please login.');
        setIsForgot(false); setForgotStep(1); setForgotEmail(''); setForgotOtp(''); setNewPassword(''); setConfirmPassword('');
      } else setError(data.message || 'Failed!');
    } catch { setError('Server not connected!'); }
    setLoading(false);
  };

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, border: '1.5px solid #e5e7eb', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const btnStyle   = { width: '100%', padding: '14px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'system-ui, sans-serif' }}>

      {/* Left — Ad Panel */}
      <div style={{ flex: 1, background: ADS[adIndex].bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, transition: 'background 0.8s ease', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, left: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', bottom: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <p style={{ fontSize: 80, margin: '0 0 24px', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}>{ADS[adIndex].emoji}</p>
        <h1 style={{ color: 'white', fontSize: 32, fontWeight: 900, textAlign: 'center', margin: '0 0 12px' }}>{ADS[adIndex].title}</h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, textAlign: 'center', margin: '0 0 32px' }}>{ADS[adIndex].desc}</p>
        <div style={{ display: 'flex', gap: 8 }}>
          {ADS.map((_, i) => (
            <div key={i} style={{ width: i === adIndex ? 24 : 8, height: 8, borderRadius: 4, background: i === adIndex ? 'white' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s', cursor: 'pointer' }} onClick={() => setAdIndex(i)} />
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: 24, left: 0, right: 0, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>🌾 NFarm — Farm to Table</p>
        </div>
      </div>

      {/* Right — Login / Forgot Password */}
      <div style={{ width: 420, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48, boxShadow: '-8px 0 32px rgba(0,0,0,0.1)' }}>
        <div style={{ width: '100%' }}>

          {isForgot ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <p style={{ fontSize: 40, margin: 0 }}>🔐</p>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#14532d', margin: '8px 0 4px' }}>Forgot Password</h2>
                <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>
                  {forgotStep === 1 ? 'Enter your admin email' : forgotStep === 2 ? 'Enter OTP sent to email' : 'Set new password'}
                </p>
              </div>

              {/* Step Indicators */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
                {[1, 2, 3].map(step => (
                  <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: forgotStep >= step ? '#16a34a' : '#e5e7eb', color: forgotStep >= step ? 'white' : '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{step}</div>
                    {step < 3 && <div style={{ width: 24, height: 2, background: forgotStep > step ? '#16a34a' : '#e5e7eb' }} />}
                  </div>
                ))}
              </div>

              {error   && <div style={{ background: '#fef2f2', borderRadius: 12, padding: '10px 16px', marginBottom: 16 }}><p style={{ color: '#dc2626', fontSize: 13, margin: 0 }}>❌ {error}</p></div>}
              {success && <div style={{ background: '#f0fdf4', borderRadius: 12, padding: '10px 16px', marginBottom: 16 }}><p style={{ color: '#16a34a', fontSize: 13, margin: 0 }}>{success}</p></div>}

              {/* Step 1: Email */}
              {forgotStep === 1 && (
                <form onSubmit={handleForgotSendOTP}>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>📧 Admin Email</label>
                    <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="Enter admin email" required style={inputStyle} />
                  </div>
                  <button type="submit" disabled={loading} style={btnStyle}>{loading ? '⏳ Sending...' : '📧 Send OTP'}</button>
                </form>
              )}

              {/* Step 2: OTP */}
              {forgotStep === 2 && (
                <form onSubmit={handleForgotVerifyOTP}>
                  <div style={{ background: '#f0fdf4', borderRadius: 12, padding: 12, marginBottom: 16, textAlign: 'center' }}>
                    <p style={{ color: '#374151', fontSize: 13, margin: 0 }}>OTP sent to <strong>{forgotEmail}</strong></p>
                    {forgotTimer > 0 && <p style={{ color: '#16a34a', fontWeight: 700, fontSize: 13, margin: '4px 0 0' }}>⏰ {formatTimer(forgotTimer)}</p>}
                    {forgotTimer === 0 && <p style={{ color: '#dc2626', fontSize: 13, margin: '4px 0 0' }}>⚠️ OTP expired!</p>}
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>🔐 Enter OTP</label>
                    <input type="text" value={forgotOtp} onChange={e => setForgotOtp(e.target.value)} placeholder="Enter 6-digit OTP" maxLength={6} required style={{ ...inputStyle, textAlign: 'center', fontSize: 24, fontWeight: 700, letterSpacing: 8 }} />
                  </div>
                  <button type="submit" disabled={loading || forgotTimer === 0} style={btnStyle}>{loading ? '⏳ Verifying...' : '✅ Verify OTP'}</button>
                </form>
              )}

              {/* Step 3: New Password — showPassword used here ✅ */}
              {forgotStep === 3 && (
                <form onSubmit={handleForgotReset}>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>🔒 New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" required style={inputStyle} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: 12, top: 12, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                        {showPassword ? '🙈' : '👁️'}
                      </button>
                    </div>
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>✅ Confirm Password</label>
                    <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" required style={inputStyle} />
                  </div>
                  <button type="submit" disabled={loading} style={btnStyle}>{loading ? '⏳ Resetting...' : '🔐 Reset Password'}</button>
                </form>
              )}

              <button onClick={() => { setIsForgot(false); setForgotStep(1); setForgotEmail(''); setForgotOtp(''); setNewPassword(''); setConfirmPassword(''); setError(''); setSuccess(''); }}
                style={{ width: '100%', padding: '12px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 12 }}>
                ← Back to Login
              </button>
            </>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <p style={{ fontSize: 48, margin: 0 }}>🌾</p>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: '#14532d', margin: '8px 0 4px' }}>NFarm Admin</h1>
                <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Admin Panel Login</p>
              </div>
              {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 16px', marginBottom: 16 }}><p style={{ color: '#dc2626', fontSize: 13, margin: 0 }}>❌ {error}</p></div>}
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>📧 Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="admin@nfarm.com" required style={inputStyle} />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>🔒 Password</label>
                  <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Enter password" required style={inputStyle} />
                </div>
                <div style={{ textAlign: 'right', marginBottom: 20 }}>
                  <button type="button" onClick={() => { setIsForgot(true); setError(''); }}
                    style={{ background: 'none', border: 'none', color: '#16a34a', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    🔐 Forgot Password?
                  </button>
                </div>
                <button type="submit" disabled={loading} style={btnStyle}>{loading ? '⏳ Logging in...' : '🔐 Login to Admin Panel'}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ emoji, label, value, color }) => (
  <div style={{ background: 'white', borderRadius: 16, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
    <p style={{ fontSize: 32, marginBottom: 8 }}>{emoji}</p>
    <p style={{ fontSize: 28, fontWeight: 800, color, margin: 0 }}>{value}</p>
    <p style={{ fontSize: 13, color: '#6b7280', margin: '4px 0 0' }}>{label}</p>
  </div>
);

// ─── Dashboard ────────────────────────────────────────────────────────────────
const Dashboard = ({ token }) => {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE_URL}/admin/stats`, { headers: { 'admin-token': token } })
      .then(r => r.json()).then(setStats).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><p style={{ fontSize: 48 }}>⏳</p><p style={{ color: '#6b7280' }}>Loading stats...</p></div>;

  return (
    <div>
      <AdBanner />
      <h2 style={{ fontSize: 22, fontWeight: 800, color: '#14532d', marginBottom: 20 }}>📊 Dashboard Overview</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard emoji="👨‍🌾" label="Total Farmers"  value={stats?.totalVendors  || 0} color="#16a34a" />
        <StatCard emoji="🏡" label="Total Firms"     value={stats?.totalFirms    || 0} color="#2563eb" />
        <StatCard emoji="📦" label="Total Products"  value={stats?.totalProducts || 0} color="#7c3aed" />
        <StatCard emoji="📋" label="Total Orders"    value={stats?.totalOrders   || 0} color="#ea580c" />
        <StatCard emoji="⏳" label="Pending Orders"  value={stats?.pendingOrders || 0} color="#dc2626" />
        <StatCard emoji="🎉" label="Delivered"       value={stats?.delivered     || 0} color="#0891b2" />
        <StatCard emoji="💰" label="Total Revenue"   value={`₹${stats?.totalRevenue || 0}`} color="#ca8a04" />
      </div>
      <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontWeight: 700, color: '#14532d', marginBottom: 12 }}>🌾 Welcome to NFarm Admin Panel</h3>
        <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.6 }}>ఇక్కడ నుండి మీరు Farmers verify చేయవచ్చు, Products manage చేయవచ్చు, Orders monitor చేయవచ్చు మరియు మొత్తం NFarm platform manage చేయవచ్చు.</p>
      </div>
    </div>
  );
};

// ─── Vendors Page ─────────────────────────────────────────────────────────────
const VendorsPage = ({ token }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`${BASE_URL}/admin/vendors`, { headers: { 'admin-token': token } });
    const data = await res.json();
    setVendors(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this farmer?')) return;
    await fetch(`${BASE_URL}/admin/vendors/${id}`, { method: 'DELETE', headers: { 'admin-token': token } });
    fetchVendors();
  };

  const filtered = vendors.filter(v => v.username?.toLowerCase().includes(search.toLowerCase()) || v.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <AdBanner />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#14532d' }}>👨‍🌾 Farmers ({vendors.length})</h2>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search farmers..." style={{ padding: '10px 16px', borderRadius: 12, border: '1.5px solid #e5e7eb', fontSize: 14, outline: 'none', width: 220 }} />
      </div>
      {loading ? <p style={{ textAlign: 'center', color: '#6b7280' }}>⏳ Loading...</p> : (
        <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                {['#', 'Username', 'Email', 'Phone', 'Location', 'Firms', 'Action'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#16a34a' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((v, i) => (
                <tr key={v._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#6b7280' }}>{i + 1}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14 }}>{v.username?.charAt(0).toUpperCase()}</div>
                      <div>
                        <p style={{ fontWeight: 600, color: '#111827', margin: 0, fontSize: 13 }}>{v.username}</p>
                        <p style={{ color: '#6b7280', margin: 0, fontSize: 11 }}>{v.FarmerName}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>{v.email}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>{v.PhoneNumber}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>{v.Address}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>{v.firm?.length || 0} firms</td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => handleDelete(v._id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p style={{ textAlign: 'center', color: '#6b7280', padding: 24 }}>No farmers found!</p>}
        </div>
      )}
    </div>
  );
};

// ─── Firms Page ───────────────────────────────────────────────────────────────
const FirmsPage = ({ token }) => {
  const [firms, setFirms]     = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFirms = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`${BASE_URL}/admin/firms`, { headers: { 'admin-token': token } });
    const data = await res.json();
    setFirms(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchFirms(); }, [fetchFirms]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this firm?')) return;
    await fetch(`${BASE_URL}/admin/firms/${id}`, { method: 'DELETE', headers: { 'admin-token': token } });
    fetchFirms();
  };

  return (
    <div>
      <AdBanner />
      <h2 style={{ fontSize: 22, fontWeight: 800, color: '#14532d', marginBottom: 20 }}>🏡 Firms ({firms.length})</h2>
      {loading ? <p style={{ textAlign: 'center', color: '#6b7280' }}>⏳ Loading...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {firms.map((firm) => (
            <div key={firm._id} style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <div style={{ height: 120, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {firm.image ? <img src={`${BASE_URL}/uploads/${firm.image}`} alt={firm.firmName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <p style={{ fontSize: 48 }}>🌾</p>}
              </div>
              <div style={{ padding: 16 }}>
                <p style={{ fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>{firm.firmName}</p>
                <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 4px' }}>📍 {firm.area}</p>
                <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 4px' }}>🌿 {firm.category}</p>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '0 0 12px' }}>👨‍🌾 {firm.vendor?.username || 'Unknown'}</p>
                <button onClick={() => handleDelete(firm._id)} style={{ width: '100%', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '8px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>🗑️ Delete Firm</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && firms.length === 0 && <p style={{ textAlign: 'center', color: '#6b7280', padding: 24 }}>No firms found!</p>}
    </div>
  );
};

// ─── Products Page ────────────────────────────────────────────────────────────
const ProductsPage = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`${BASE_URL}/admin/products`, { headers: { 'admin-token': token } });
    const data = await res.json();
    setProducts(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await fetch(`${BASE_URL}/admin/products/${id}`, { method: 'DELETE', headers: { 'admin-token': token } });
    fetchProducts();
  };

  const filtered = products.filter(p => p.productName?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <AdBanner />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#14532d' }}>📦 Products ({products.length})</h2>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search products..." style={{ padding: '10px 16px', borderRadius: 12, border: '1.5px solid #e5e7eb', fontSize: 14, outline: 'none', width: 220 }} />
      </div>
      {loading ? <p style={{ textAlign: 'center', color: '#6b7280' }}>⏳ Loading...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {filtered.map((product) => (
            <div key={product._id} style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <div style={{ height: 140, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                {product.image ? <img src={`${BASE_URL}/uploads/${product.image}`} alt={product.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <p style={{ fontSize: 48 }}>📦</p>}
                <span style={{ position: 'absolute', top: 8, right: 8, background: 'white', color: '#16a34a', fontWeight: 700, fontSize: 12, padding: '4px 8px', borderRadius: 999 }}>₹{product.price}</span>
              </div>
              <div style={{ padding: 14 }}>
                <p style={{ fontWeight: 700, color: '#111827', margin: '0 0 4px', fontSize: 14 }}>{product.productName}</p>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '0 0 2px' }}>🌿 {product.category}</p>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '0 0 2px' }}>🌱 {product.farmingMethod}</p>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '0 0 12px' }}>🏡 {product.firm?.firmName || 'Unknown'}</p>
                <button onClick={() => handleDelete(product._id)} style={{ width: '100%', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '8px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>🗑️ Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && filtered.length === 0 && <p style={{ textAlign: 'center', color: '#6b7280', padding: 24 }}>No products found!</p>}
    </div>
  );
};

// ─── Orders Page ──────────────────────────────────────────────────────────────
const OrdersPage = ({ token }) => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('All');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const res  = await fetch(`${BASE_URL}/admin/orders`, { headers: { 'admin-token': token } });
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatus = async (id, status) => {
    await fetch(`${BASE_URL}/admin/orders/${id}/status`, { method: 'PUT', headers: { 'admin-token': token, 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    fetchOrders();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    await fetch(`${BASE_URL}/admin/orders/${id}`, { method: 'DELETE', headers: { 'admin-token': token } });
    fetchOrders();
  };

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  return (
    <div>
      <AdBanner />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#14532d' }}>📋 Orders ({orders.length})</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['All', 'Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer', background: filter === f ? '#16a34a' : '#f3f4f6', color: filter === f ? 'white' : '#374151' }}>{f}</button>
          ))}
        </div>
      </div>
      {loading ? <p style={{ textAlign: 'center', color: '#6b7280' }}>⏳ Loading...</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((order) => (
            <div key={order._id} style={{ background: 'white', borderRadius: 16, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 700, color: '#111827', margin: '0 0 4px' }}>Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 2px' }}>👤 {order.name} • 📱 {order.phone}</p>
                  <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 2px' }}>📍 {order.address}</p>
                  <p style={{ color: '#6b7280', fontSize: 12, margin: 0 }}>💳 {order.paymentMethod}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 800, color: '#16a34a', fontSize: 18, margin: '0 0 8px' }}>₹{order.totalAmount}</p>
                  {badge(order.status)}
                </div>
              </div>
              <div style={{ margin: '12px 0', padding: '12px', background: '#f9fafb', borderRadius: 12 }}>
                {order.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#374151', marginBottom: 4 }}>
                    <span>📦 {item.productName} × {item.qty}</span>
                    <span style={{ fontWeight: 600 }}>₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled'].map(s => (
                  <button key={s} onClick={() => handleStatus(order._id, s)} disabled={order.status === s}
                    style={{ padding: '6px 12px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 600, cursor: order.status === s ? 'default' : 'pointer',
                      background: order.status === s ? '#e5e7eb' : s === 'Cancelled' ? '#fef2f2' : s === 'Out for Delivery' ? '#f0f9ff' : '#f0fdf4',
                      color: order.status === s ? '#9ca3af' : s === 'Cancelled' ? '#dc2626' : s === 'Out for Delivery' ? '#0284c7' : '#16a34a' }}>
                    {s === 'Pending' ? '⏳' : s === 'Confirmed' ? '✅' : s === 'Out for Delivery' ? '🚚' : s === 'Delivered' ? '🎉' : '❌'} {s}
                  </button>
                ))}
                <button onClick={() => handleDelete(order._id)} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer', background: '#fef2f2', color: '#dc2626', marginLeft: 'auto' }}>🗑️ Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && filtered.length === 0 && <p style={{ textAlign: 'center', color: '#6b7280', padding: 24 }}>No orders found!</p>}
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [token, setToken]           = useState(localStorage.getItem('adminToken') || '');
  const [activePage, setActivePage] = useState('dashboard');
  const adminName                   = localStorage.getItem('adminName') || 'Admin';

  const handleLogout = () => { localStorage.removeItem('adminToken'); localStorage.removeItem('adminName'); setToken(''); };

  if (!token) return <Login onLogin={setToken} />;

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard token={token} />;
      case 'vendors':   return <VendorsPage token={token} />;
      case 'firms':     return <FirmsPage token={token} />;
      case 'products':  return <ProductsPage token={token} />;
      case 'orders':    return <OrdersPage token={token} />;
      default:          return <Dashboard token={token} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ width: 220, background: '#14532d', display: 'flex', flexDirection: 'column', padding: '24px 0' }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ fontSize: 32, margin: 0 }}>🌾</p>
          <p style={{ color: 'white', fontWeight: 800, fontSize: 18, margin: '4px 0 0' }}>NFarm Admin</p>
          <p style={{ color: '#86efac', fontSize: 12, margin: '2px 0 0' }}>👋 {adminName}</p>
        </div>
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {Object.entries(PAGES).map(([key, label]) => (
            <button key={key} onClick={() => setActivePage(key)}
              style={{ width: '100%', textAlign: 'left', padding: '11px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', marginBottom: 4, fontSize: 13, fontWeight: 600, background: activePage === key ? 'rgba(255,255,255,0.15)' : 'transparent', color: activePage === key ? 'white' : '#86efac' }}>
              {label}
            </button>
          ))}
        </nav>
        <div style={{ padding: '16px 12px' }}>
          <button onClick={handleLogout} style={{ width: '100%', padding: '11px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'rgba(220,38,38,0.2)', color: '#fca5a5', fontSize: 13, fontWeight: 600 }}>🚪 Logout</button>
        </div>
      </div>
      <div style={{ flex: 1, padding: 28, overflowY: 'auto' }}>{renderPage()}</div>
    </div>
  );
}