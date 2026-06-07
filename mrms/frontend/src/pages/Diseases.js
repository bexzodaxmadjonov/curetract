import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Icon, SeverityBadge } from '../components/Icons';
import Modal from '../components/Modal';

export default function Diseases() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [diseases, setDiseases] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [filterSev, setFilterSev] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ icdCode: '', description: '', severity: '', notes: '', patientId: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const fetchAll = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (filterSev) params.set('severity', filterSev);
    Promise.all([
      api.get(`/diseases?${params}`),
      api.get('/patients')
    ]).then(([dRes, pRes]) => {
      setDiseases(dRes.data);
      setPatients(pRes.data);
    }).finally(() => setLoading(false));
  }, [search, filterSev]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setForm({ icdCode: '', description: '', severity: '', notes: '', patientId: '' }); setErrors({}); setModal('add'); };
  const openEdit = d => { setForm({ icdCode: d.icdCode, description: d.description, severity: d.severity, notes: d.notes, patientId: d.patientId }); setSelected(d); setErrors({}); setModal('edit'); };
  const openDelete = d => { setSelected(d); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const validate = () => {
    const e = {};
    if (!form.patientId) e.patientId = 'Patient required';
    if (!form.icdCode.trim()) e.icdCode = 'ICD code required';
    if (!form.description.trim()) e.description = 'Description required';
    if (!form.severity) e.severity = 'Severity required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (modal === 'add') await api.post('/diseases', form);
      else await api.put(`/diseases/${selected.id}`, form);
      setAlert({ type: 'success', msg: modal === 'add' ? 'Diagnosis added.' : 'Diagnosis updated.' });
      closeModal(); fetchAll();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Save failed.' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/diseases/${selected.id}`);
      setAlert({ type: 'success', msg: 'Diagnosis deleted.' });
      closeModal(); fetchAll();
    } catch { setAlert({ type: 'error', msg: 'Delete failed.' }); }
    finally { setSaving(false); }
  };

  const FormModal = () => (
    <Modal title={modal === 'add' ? 'Add Diagnosis' : 'Edit Diagnosis'} onClose={closeModal}
      footer={<>
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      </>}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Patient<span className="req">*</span></label>
          <select className={`form-control${errors.patientId ? ' error' : ''}`} value={form.patientId}
            onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))}
            disabled={modal === 'edit'}>
            <option value="">Select patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
          </select>
          {errors.patientId && <span className="form-error">{errors.patientId}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">ICD Code<span className="req">*</span></label>
          <input className={`form-control${errors.icdCode ? ' error' : ''}`} value={form.icdCode}
            onChange={e => setForm(f => ({ ...f, icdCode: e.target.value }))} placeholder="e.g. I10" />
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
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          {errors.description && <span className="form-error">{errors.description}</span>}
        </div>
        <div className="form-group full">
          <label className="form-label">Clinical Notes</label>
          <textarea className="form-control" rows={3} value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{ resize: 'vertical' }} />
        </div>
      </div>
    </Modal>
  );

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`} onClick={() => setAlert(null)} style={{ cursor: 'pointer' }}>{alert.msg}</div>}

      <div className="page-header">
        <div>
          <div className="page-title">Diagnoses</div>
          <div className="page-sub">{diseases.length} record{diseases.length !== 1 ? 's' : ''} found</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={15} /> Add Diagnosis</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={14} />
              <input placeholder="Search by ICD code or description…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select value={filterSev} onChange={e => setFilterSev(e.target.value)}>
              <option value="">All Severities</option>
              <option>Mild</option><option>Moderate</option><option>Severe</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
            : diseases.length === 0 ? (
              <div className="empty-state">
                <Icon name="activity" size={40} />
                <p>No diagnoses found</p>
                <span>Adjust filters or add a new diagnosis record.</span>
              </div>
            ) : (
              <table>
                <thead><tr>
                  <th>ICD Code</th><th>Description</th><th>Severity</th><th>Patient</th><th>Notes</th><th>Diagnosed</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {diseases.map(d => (
                    <tr key={d.id}>
                      <td><span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 4 }}>{d.icdCode}</span></td>
                      <td style={{ maxWidth: 220 }}><strong>{d.description}</strong></td>
                      <td><SeverityBadge severity={d.severity} /></td>
                      <td>
                        <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/patients/${d.patientId}`)}>
                          <Icon name="user" size={12} /> {d.patientName}
                        </button>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 200 }}>
                        {d.notes ? (d.notes.length > 60 ? d.notes.slice(0, 60) + '…' : d.notes) : '—'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(d.diagnosedAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex-gap">
                          <button className="btn btn-sm btn-ghost" onClick={() => openEdit(d)}><Icon name="edit" size={12} /></button>
                          {isAdmin && <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => openDelete(d)}><Icon name="trash" size={12} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>

      {(modal === 'add' || modal === 'edit') && <FormModal />}

      {modal === 'delete' && (
        <Modal title="Delete Diagnosis" onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>{saving ? 'Deleting…' : 'Delete'}</button>
          </>}>
          <p className="confirm-text">
            Delete <strong>{selected?.icdCode} — {selected?.description}</strong>?<br />
            This action cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}
