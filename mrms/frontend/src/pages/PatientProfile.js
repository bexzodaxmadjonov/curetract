import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Icon, SeverityBadge } from '../components/Icons';
import Modal from '../components/Modal';

const EMPTY_DIS = { icdCode: '', description: '', severity: '', notes: '' };

export default function PatientProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isClinical } = useAuth();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selectedDis, setSelectedDis] = useState(null);
  const [form, setForm] = useState(EMPTY_DIS);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const fetchPatient = () => {
    setLoading(true);
    api.get(`/patients/${id}`)
      .then(r => setPatient(r.data))
      .catch(() => navigate('/patients'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPatient(); }, [id]);

  const openAddDis = () => { setForm(EMPTY_DIS); setErrors({}); setModal('add'); };
  const openEditDis = d => { setForm({ icdCode: d.icdCode, description: d.description, severity: d.severity, notes: d.notes }); setSelectedDis(d); setErrors({}); setModal('edit'); };
  const openDeleteDis = d => { setSelectedDis(d); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelectedDis(null); };

  const validate = () => {
    const e = {};
    if (!form.icdCode.trim()) e.icdCode = 'ICD code required';
    if (!form.description.trim()) e.description = 'Description required';
    if (!form.severity) e.severity = 'Severity required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSaveDis = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (modal === 'add') await api.post('/diseases', { ...form, patientId: id });
      else await api.put(`/diseases/${selectedDis.id}`, form);
      setAlert({ type: 'success', msg: modal === 'add' ? 'Diagnosis added.' : 'Diagnosis updated.' });
      closeModal(); fetchPatient();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Save failed.' });
    } finally { setSaving(false); }
  };

  const handleDeleteDis = async () => {
    setSaving(true);
    try {
      await api.delete(`/diseases/${selectedDis.id}`);
      setAlert({ type: 'success', msg: 'Diagnosis deleted.' });
      closeModal(); fetchPatient();
    } catch { setAlert({ type: 'error', msg: 'Delete failed.' }); }
    finally { setSaving(false); }
  };

  const calcAge = dob => Math.floor((Date.now() - new Date(dob)) / (1000 * 60 * 60 * 24 * 365.25));

  if (loading) return <div className="text-muted">Loading patient profile…</div>;
  if (!patient) return null;

  return (
    <div>
      <a className="back-link" onClick={() => navigate('/patients')} style={{ cursor: 'pointer' }}>
        <Icon name="arrowLeft" size={14} /> Back to Patients
      </a>

      {alert && <div className={`alert alert-${alert.type}`} onClick={() => setAlert(null)} style={{ cursor: 'pointer' }}>{alert.msg}</div>}

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {patient.firstName[0]}{patient.lastName[0]}
        </div>
        <div>
          <div className="profile-name">{patient.firstName} {patient.lastName}</div>
          <div className="profile-meta">
            {patient.dob ? `${calcAge(patient.dob)} years old` : ''} {patient.gender ? `· ${patient.gender}` : ''} · Patient ID: {patient.id.slice(0, 8).toUpperCase()}
          </div>
          <div style={{ marginTop: 8 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: '3px 12px', fontSize: 12, color: '#fff' }}>
              {patient.diseases?.length || 0} diagnosis record{patient.diseases?.length !== 1 ? 'es' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        {/* Left: Patient details + Assigned Doctor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Personal Info */}
          <div className="card">
            <div className="card-header"><span className="card-title">Personal Information</span></div>
            <div className="card-body">
              <div className="form-grid" style={{ gap: 0 }}>
                {[
                  ['Date of Birth', patient.dob ? new Date(patient.dob).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'],
                  ['Gender', patient.gender || '—'],
                  ['Email', patient.email || '—'],
                  ['Phone', patient.phone || '—'],
                  ['Address', patient.address || '—'],
                  ['Registered', new Date(patient.createdAt).toLocaleDateString()],
                ].map(([label, value]) => (
                  <div key={label} className="info-row">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Assigned Doctor */}
          <div className="card">
            <div className="card-header"><span className="card-title">Assigned Doctor</span></div>
            <div className="card-body">
              {patient.doctor ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="user-avatar" style={{ width: 48, height: 48, fontSize: 16, background: 'var(--primary)', color: '#fff' }}>
                    {patient.doctor.name.split(' ').filter(w => w !== 'Dr.').map(w => w[0]).slice(0, 2).join('')}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{patient.doctor.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{patient.doctor.specialty} · {patient.doctor.department}</div>
                    {patient.doctor.email && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{patient.doctor.email}</div>}
                    {patient.doctor.phone && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{patient.doctor.phone}</div>}
                  </div>
                </div>
              ) : (
                <div className="text-muted" style={{ fontSize: 13 }}>No doctor assigned to this patient.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Diagnoses */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Diagnoses ({patient.diseases?.length || 0})</span>
            <button className="btn btn-sm btn-primary" onClick={openAddDis} style={{display: isClinical ? 'inline-flex' : 'none'}}><Icon name="plus" size={13} /> Add</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {!patient.diseases?.length ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <Icon name="activity" size={32} />
                <p>No diagnoses recorded</p>
                <span>Add the first diagnosis for this patient.</span>
              </div>
            ) : (
              <div>
                {patient.diseases.map((d, i) => (
                  <div key={d.id} style={{
                    padding: '14px 18px',
                    borderBottom: i < patient.diseases.length - 1 ? '1px solid var(--border)' : 'none'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--bg)', padding: '2px 7px', borderRadius: 4, fontWeight: 700, color: 'var(--primary)' }}>{d.icdCode}</span>
                          <SeverityBadge severity={d.severity} />
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{d.description}</div>
                        {d.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{d.notes}</div>}
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                          Diagnosed: {new Date(d.diagnosedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex-gap" style={{ flexShrink: 0 }}>
                        <button className="btn btn-sm btn-ghost" onClick={() => openEditDis(d)}><Icon name="edit" size={12} /></button>
                        {isAdmin && <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => openDeleteDis(d)}><Icon name="trash" size={12} /></button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Diagnosis Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Diagnosis' : 'Edit Diagnosis'} onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveDis} disabled={saving}>{saving ? 'Saving…' : 'Save Diagnosis'}</button>
          </>}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">ICD Code<span className="req">*</span></label>
              <input className={`form-control${errors.icdCode ? ' error' : ''}`} value={form.icdCode}
                onChange={e => setForm(f => ({ ...f, icdCode: e.target.value }))} placeholder="e.g. I10, J06.9" />
              {errors.icdCode && <span className="form-error">{errors.icdCode}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Severity<span className="req">*</span></label>
              <select className={`form-control${errors.severity ? ' error' : ''}`} value={form.severity}
                onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
                <option value="">Select</option>
                <option>Mild</option><option>Moderate</option><option>Severe</option>
              </select>
              {errors.severity && <span className="form-error">{errors.severity}</span>}
            </div>
            <div className="form-group full">
              <label className="form-label">Description<span className="req">*</span></label>
              <input className={`form-control${errors.description ? ' error' : ''}`} value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. Essential hypertension" />
              {errors.description && <span className="form-error">{errors.description}</span>}
            </div>
            <div className="form-group full">
              <label className="form-label">Clinical Notes</label>
              <textarea className="form-control" rows={3} value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Treatment notes, medication, follow-up instructions…" style={{ resize: 'vertical' }} />
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Diagnosis Confirm */}
      {modal === 'delete' && (
        <Modal title="Delete Diagnosis" onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDeleteDis} disabled={saving}>{saving ? 'Deleting…' : 'Delete'}</button>
          </>}>
          <p className="confirm-text">
            Delete diagnosis <strong>{selectedDis?.icdCode} — {selectedDis?.description}</strong>?<br />
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}
