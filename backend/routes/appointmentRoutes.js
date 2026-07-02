const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  updatePaymentStatus,
  writePrescription,
  getMyPrescriptions,
  uploadMedicalReport,
  getMedicalReports,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/book', protect, authorizeRoles('patient'), bookAppointment);
router.get('/', protect, getMyAppointments);
router.put('/:id/status', protect, authorizeRoles('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/payment', protect, authorizeRoles('patient', 'admin'), updatePaymentStatus);
router.post('/:id/prescription', protect, authorizeRoles('doctor'), writePrescription);
router.get('/prescriptions', protect, getMyPrescriptions);
router.post('/reports/upload', protect, authorizeRoles('patient'), upload.single('report'), uploadMedicalReport);
router.get('/reports', protect, getMedicalReports);

module.exports = router;
