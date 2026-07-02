const express = require('express');
const router = express.Router();
const {
  getAdminDashboardStats,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getPatients,
  getDepartments,
  createDepartment,
  deleteDepartment,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, authorizeRoles('admin'), getAdminDashboardStats);
router.post('/doctors', protect, authorizeRoles('admin'), createDoctor);
router.put('/doctors/:id', protect, authorizeRoles('admin', 'doctor'), updateDoctor);
router.delete('/doctors/:id', protect, authorizeRoles('admin'), deleteDoctor);
router.get('/patients', protect, authorizeRoles('admin', 'doctor'), getPatients);

// Department management
router.get('/departments', getDepartments);
router.post('/departments', protect, authorizeRoles('admin'), createDepartment);
router.delete('/departments/:id', protect, authorizeRoles('admin'), deleteDepartment);

module.exports = router;
