const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  updateDoctorSlots,
  getDoctorDashboard,
  getDoctorPatients,
} = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getDoctors);
router.get('/dashboard', protect, authorizeRoles('doctor'), getDoctorDashboard);
router.get('/patients', protect, authorizeRoles('doctor'), getDoctorPatients);
router.put('/slots', protect, authorizeRoles('doctor'), updateDoctorSlots);
router.get('/:id', getDoctorById);

module.exports = router;
