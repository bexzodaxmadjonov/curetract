import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/Icons';
import Modal from '../components/Modal';

const EMPTY = { name: '', specialty: '', department: '', email: '', phone: '' };
const SPECIALTIES = ['General Practice', 'Cardiology', 'Neurology', 'Dermatology', 'Orthopaedics', 'Oncology', 'Paediatrics', 'Psychiatry', 'Radiology', 'Surgery'];

export default function Doctors() {
  const { isAdmin, isClinical } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const fetchDoctors = useCallback(() => {
    setLoading(true);
    api.get(`/doctors${search ? `?q=${search}` : ''}`)
      .then(r => setDoctors(r.data))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const openAdd = () => { setForm(EMPTY); setErrors({}); setModal('add'); };
  const openEdit = doc => { setForm({ name: doc.name, specialty: doc.specialty, department: doc.department, email: doc.email, phone: doc.phone }); setSelected(doc); setErrors({}); setModal('edit'); };
  const openDelete = doc => { setSelected(doc); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.specialty) e.specialty = 'Specialty is required';
    if (!form.department.trim()) e.department = 'Department is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (modal === 'add') await api.post('/doctors', form);
      else await api.put(`/doctors/${selected.id}`, form);
      setAlert({ type: 'success', msg: modal === 'add' ? 'Doctor added successfully.' : 'Doctor updated.' });
      closeModal(); fetchDoctors();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Save failed.' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/doctors/${selected.id}`);
      setAlert({ type: 'success', msg: 'Doctor deleted.' });
      closeModal(); fetchDoctors();
    } catch { setAlert({ type: 'error', msg: 'Delete failed.' }); }
    finally { setSaving(false); }
  };

  return (
    <div>
      {alert && <div className={`alert alert-${alert.type}`} onClick={() => setAlert(null)} style={{ cursor: 'pointer' }}>{alert.msg}</div>}

      <div className="page-header">
        <div>
          <div className="page-title">Doctors</div>
          <div className="page-sub">{doctors.length} doctor{doctors.length !== 1 ? 's' : ''} registered</div>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openAdd}><Icon name="plus" size={15} /> Add Doctor</button>}
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={14} />
              <input placeholder="Search by name, specialty or department…" value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="table-wrap">
          {loading ? <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>
            : doctors.length === 0 ? (
              <div className="empty-state">
                <Icon name="doctors" size={40} />
                <p>No doctors found</p>
                <span>Try adjusting your search or add a new doctor.</span>
              </div>
            ) : (
              <table>
                <thead><tr>
                  <th>Name</th><th>Specialty</th><th>Department</th><th>Contact</th><th>Joined</th>
                  {isAdmin && <th>Actions</th>}
                </tr></thead>
                <tbody>
                  {doctors.map(doc => (
                    <tr key={doc.id}>
                      <td><strong>{doc.name}</strong></td>
                      <td><span className="badge badge-blue">{doc.specialty}</span></td>
                      <td>{doc.department}</td>
                      <td>
                        <div style={{ fontSize: 12 }}>{doc.email}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{doc.phone}</div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(doc.createdAt).toLocaleDateString()}</td>
                      {isAdmin && (
                        <td>
                          <div className="flex-gap">
                            <button className="btn btn-sm btn-ghost" onClick={() => openEdit(doc)}><Icon name="edit" size={13} /></button>
                            <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => openDelete(doc)}><Icon name="trash" size={13} /></button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add New Doctor' : 'Edit Doctor'} onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Doctor'}</button>
          </>}>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Full Name<span className="req">*</span></label>
              <input className={`form-control${errors.name ? ' error' : ''}`} value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dr. First Last" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Specialty<span className="req">*</span></label>
              <select className={`form-control${errors.specialty ? ' error' : ''}`} value={form.specialty}
                onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}>
                <option value="">Select specialty</option>
                {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
              </select>
              {errors.specialty && <span className="form-error">{errors.specialty}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Department<span className="req">*</span></label>
              <input className={`form-control${errors.department ? ' error' : ''}`} value={form.department}
                onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. Cardiology" />
              {errors.department && <span className="form-error">{errors.department}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="doctor@caretrack.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+998 90 000 0000" />
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {modal === 'delete' && (
        <Modal title="Delete Doctor" onClose={closeModal}
          footer={<>
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>{saving ? 'Deleting…' : 'Delete'}</button>
          </>}>
          <p className="confirm-text">
            Are you sure you want to delete <strong>{selected?.name}</strong>?<br />
            Their patients will be unassigned but not deleted.
          </p>
        </Modal>
      )}
    </div>
  );
}
