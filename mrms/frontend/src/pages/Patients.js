import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/Icons';
import Modal from '../components/Modal';

const EMPTY = { firstName: '', lastName: '', dob: '', gender: '', email: '', phone: '', address: '', doctorId: '' };

export default function Patients() {
  const { isAdmin, isClinical, isReceptionist } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDoc, setFilterDoc] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const fetchAll = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (filterDoc) params.set('doctorId', filterDoc);
    Promise.all([
      api.get(`/patients?${params}`),
      api.get('/doctors')
    ]).then(([pRes, dRes]) => {
      setPatients(pRes.data);
      setDoctors(dRes.data);
    }).finally(() => setLoading(false));
  }, [search, filterDoc]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setForm(EMPTY); setErrors({}); setModal('add'); };
  const openEdit = p => { setForm({ firstName: p.firstName, lastName: p.lastName, dob: p.dob, gender: p.gender, email: p.email, phone: p.phone, address: p.address, doctorId: p.doctorId || '' }); setSelected(p); setErrors({}); setModal('edit'); };
  const openDelete = p => { setSelected(p); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.dob) e.dob = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (modal === 'add') await api.post('/patients', form);
      else await api.put(`/patients/${selected.id}`, form);
      setAlert({ type: 'success', msg: modal === 'add' ? 'Patient registered.' : 'Patient updated.' });
      closeModal(); fetchAll();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Save failed.' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/patients/${selected.id}`);
      setAlert({ type: 'success', msg: 'Patient and linked diagnoses deleted.' });
      closeModal(); fetchAll();
    } catch { setAlert({ type: 'error', msg: 'Delete failed.' }); }
    finally { setSaving(false); }
  };

  const calcAge = dob => {
    const diff = Date.now() - new Date(dob);
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  const FormModal = () => (
    <Modal title={modal === 'add' ? 'Register New Patient' : 'Edit Patient'} onClose={closeModal}
      footer={<>
        <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Patient'}</button>
      </>}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">First Name<span className="req">*</span></label>
          <input className={`form-control${errors.firstName ? ' error' : ''}`} value={form.firstName}
            onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
          {errors.firstName && <span className="form-error">{errors.firstName}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Last Name<span className="req">*</span></label>
          <input className={`form-control${errors.lastName ? ' error' : ''}`} value={form.lastName}
            onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
          {errors.lastName && <span className="form-error">{errors.lastName}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Date of Birth<span className="req">*</span></label>
          <input className={`form-control${errors.dob ? ' error' : ''}`} type="date" value={form.dob}
            onChange={e => setForm(f => ({ ...f, dob: e.target.value }))} />
          {errors.dob && <span className="form-error">{errors.dob}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Gender</label>
          <select className="form-control" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
            <option value="">Select</option>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-control" type="email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input className="form-control" value={form.phone}
            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        </div>
        <div className="form-group full">
          <label className="form-label">Address</label>
          <input className="form-control" value={form.address}
            onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
        </div>
        <div className="form-group full">
          <label className="form-label">Assigned Doctor</label>
          <select className="form-control" value={form.doctorId} onChange={e => setForm(f => ({ ...f, doctorId: e.target.value }))}>
            <option value="">Unassigned</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`} onClick={() => setAlert(null)} style={{ cursor: 'pointer' }}>{alert.msg}</div>}

      <div className="page-header">
        <div>
          <div className="page-title">Patients</div>
          <div className="page-sub">{patients.length} patient{patients.length !== 1 ? 's' : ''} found</div>
        </div>
        {(isAdmin || isReceptionist) && <button className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={15} /> Register Patient</button>}
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={14} />
              <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select value={filterDoc} onChange={e => setFilterDoc(e.target.value)}>
              <option value="">All Doctors</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
        </div>
        <div className="table-wrap">
          {loading ? <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
            : patients.length === 0 ? (
              <div className="empty-state">
                <Icon name="patients" size={40} />
                <p>No patients found</p>
                <span>Try adjusting filters or register a new patient.</span>
              </div>
            ) : (
              <table>
                <thead><tr>
                  <th>Patient</th><th>Age / Gender</th><th>Assigned Doctor</th><th>Contact</th><th>Registered</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="user-avatar" style={{ width: 32, height: 32, fontSize: 12, background: 'var(--primary-light)', color: 'var(--primary)' }}>
                            {p.firstName[0]}{p.lastName[0]}
                          </div>
                          <strong>{p.firstName} {p.lastName}</strong>
                        </div>
                      </td>
                      <td>{p.dob ? calcAge(p.dob) : '—'} yrs · {p.gender || '—'}</td>
                      <td>{p.doctorName !== 'Unassigned'
                        ? <span className="badge badge-blue">{p.doctorName}</span>
                        : <span className="text-muted">Unassigned</span>}
                      </td>
                      <td style={{ fontSize: 12 }}>{p.phone || p.email || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex-gap">
                          <button className="btn btn-sm btn-outline" onClick={() => navigate(`/patients/${p.id}`)}><Icon name="eye" size={12} /> View</button>
                          {isClinical && <button className="btn btn-sm btn-ghost" onClick={() => openEdit(p)}><Icon name="edit" size={12} /></button>}
                          {isAdmin && <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => openDelete(p)}><Icon name="trash" size={12} /></button>}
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
        <Modal title="Delete Patient" onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>{saving ? 'Deleting…' : 'Delete'}</button>
          </>}>
          <p className="confirm-text">
            Delete <strong>{selected?.firstName} {selected?.lastName}</strong>?<br />
            All linked diagnoses will also be permanently deleted.
          </p>
        </Modal>
      )}
    </div>
  );
}
