const router = require('express').Router();
const { readDB } = require('../middleware/db');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, (req, res) => {
  const doctors = readDB('doctors.json');
  const patients = readDB('patients.json');
  const diseases = readDB('diseases.json');

  const severityCounts = { Mild: 0, Moderate: 0, Severe: 0 };
  diseases.forEach(d => { if (severityCounts[d.severity] !== undefined) severityCounts[d.severity]++; });

  const departmentCounts = {};
  doctors.forEach(d => {
    departmentCounts[d.department] = (departmentCounts[d.department] || 0) + 1;
  });

  // Patients per doctor
  const patientsPerDoctor = doctors.map(d => ({
    doctorName: d.name,
    specialty: d.specialty,
    patientCount: patients.filter(p => p.doctorId === d.id).length
  }));

  // Recent activity (last 5 patients)
  const recentPatients = [...patients]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  res.json({
    totals: {
      doctors: doctors.length,
      patients: patients.length,
      diseases: diseases.length
    },
    severityCounts,
    departmentCounts,
    patientsPerDoctor,
    recentPatients
  });
});

module.exports = router;
