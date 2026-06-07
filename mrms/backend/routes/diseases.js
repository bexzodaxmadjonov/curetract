const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../middleware/db');
const { authenticate, adminOnly, clinicalOnly } = require('../middleware/auth');

// All roles can view diagnoses
router.get('/', authenticate, (req, res) => {
  let diseases = readDB('diseases.json');
  const patients = readDB('patients.json');
  const { q, patientId, severity } = req.query;
  if (q) { const s = q.toLowerCase(); diseases = diseases.filter(d => d.description.toLowerCase().includes(s) || d.icdCode.toLowerCase().includes(s)); }
  if (patientId) diseases = diseases.filter(d => d.patientId === patientId);
  if (severity) diseases = diseases.filter(d => d.severity === severity);
  res.json(diseases.map(d => {
    const patient = patients.find(p => p.id === d.patientId);
    return { ...d, patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown' };
  }));
});

router.get('/:id', authenticate, (req, res) => {
  const disease = readDB('diseases.json').find(d => d.id === req.params.id);
  if (!disease) return res.status(404).json({ message: 'Disease record not found' });
  const patient = readDB('patients.json').find(p => p.id === disease.patientId) || null;
  res.json({ ...disease, patient });
});

// Admin + Clinician only — Receptionists cannot add/edit diagnoses
router.post('/', authenticate, clinicalOnly, (req, res) => {
  const { patientId, icdCode, description, severity, notes } = req.body;
  if (!patientId || !icdCode || !description || !severity)
    return res.status(400).json({ message: 'Patient, ICD code, description and severity are required' });
  if (!readDB('patients.json').find(p => p.id === patientId))
    return res.status(400).json({ message: 'Patient not found' });
  const diseases = readDB('diseases.json');
  const newDisease = { id: uuidv4(), patientId, icdCode, description, severity, notes: notes || '', diagnosedAt: new Date().toISOString() };
  diseases.push(newDisease);
  writeDB('diseases.json', diseases);
  res.status(201).json(newDisease);
});

router.put('/:id', authenticate, clinicalOnly, (req, res) => {
  const diseases = readDB('diseases.json');
  const idx = diseases.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Disease record not found' });
  diseases[idx] = { ...diseases[idx], ...req.body, id: diseases[idx].id, patientId: diseases[idx].patientId, diagnosedAt: diseases[idx].diagnosedAt };
  writeDB('diseases.json', diseases);
  res.json(diseases[idx]);
});

// Admin only
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  let diseases = readDB('diseases.json');
  if (!diseases.find(d => d.id === req.params.id)) return res.status(404).json({ message: 'Disease record not found' });
  writeDB('diseases.json', diseases.filter(d => d.id !== req.params.id));
  res.json({ message: 'Disease record deleted' });
});

module.exports = router;
