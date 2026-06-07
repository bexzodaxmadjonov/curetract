import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Icon } from '../components/Icons';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard').then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted">Loading dashboard…</div>;
  if (!stats) return <div className="alert alert-error">Failed to load dashboard.</div>;

  const maxPatients = Math.max(...stats.patientsPerDoctor.map(d => d.patientCount), 1);
  const sevMax = Math.max(...Object.values(stats.severityCounts), 1);

  return (
    <div>
      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Icon name="doctors" size={22} /></div>
          <div><div className="stat-value">{stats.totals.doctors}</div><div className="stat-label">Total Doctors</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Icon name="patients" size={22} /></div>
          <div><div className="stat-value">{stats.totals.patients}</div><div className="stat-label">Registered Patients</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><Icon name="diseases" size={22} /></div>
          <div><div className="stat-value">{stats.totals.diseases}</div><div className="stat-label">Diagnoses Recorded</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><Icon name="alert" size={22} /></div>
          <div><div className="stat-value">{stats.severityCounts.Severe}</div><div className="stat-label">Severe Cases</div></div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Patients per doctor */}
        <div className="card">
          <div className="card-header"><span className="card-title">Patients per Doctor</span></div>
          <div className="card-body">
            {stats.patientsPerDoctor.map(d => (
              <div key={d.doctorName} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{d.doctorName}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.specialty}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{
                    width: `${(d.patientCount / maxPatients) * 100}%`,
                    background: 'var(--primary)'
                  }} />
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{d.patientCount} patient{d.patientCount !== 1 ? 's' : ''}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Severity distribution */}
          <div className="card">
            <div className="card-header"><span className="card-title">Diagnosis Severity</span></div>
            <div className="card-body severity-bar">
              {[['Mild', 'var(--mild)', 'badge-mild'], ['Moderate', 'var(--moderate)', 'badge-moderate'], ['Severe', 'var(--severe)', 'badge-severe']].map(([sev, color, cls]) => (
                <div key={sev} className="bar-row">
                  <span className={`badge ${cls}`} style={{ width: 72, justifyContent: 'center' }}>{sev}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(stats.severityCounts[sev] / sevMax) * 100}%`, background: color }} />
                  </div>
                  <span className="bar-count">{stats.severityCounts[sev]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent patients */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Patients</span>
              <button className="btn btn-sm btn-outline" onClick={() => navigate('/patients')}>View All</button>
            </div>
            <div className="card-body" style={{ padding: '12px 16px' }}>
              {stats.recentPatients.map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}
                  className="row-hover" onClick={() => navigate(`/patients/${p.id}`)}
                  style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 6px', borderBottom: '1px solid var(--border)', borderRadius: 6 }}>
                  <div className="user-avatar" style={{ width: 30, height: 30, fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)' }}>
                    {p.firstName[0]}{p.lastName[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{p.firstName} {p.lastName}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.gender} · {new Date(p.dob).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
