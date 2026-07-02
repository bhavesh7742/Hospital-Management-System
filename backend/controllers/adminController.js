const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Department = require('../models/Department');
const mockDb = require('../config/mockDb');
const bcrypt = require('bcryptjs');

// @desc    Get Admin Dashboard Statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getAdminDashboardStats = async (req, res) => {
  try {
    if (mockDb.useMock) {
      const totalDoctors = mockDb.doctors.length;
      const totalPatients = mockDb.patients.length;
      const totalAppointments = mockDb.appointments.length;

      // Revenue: sum of fees for completed appointments
      let totalRevenue = 0;
      mockDb.appointments.forEach(appt => {
        if (appt.status === 'completed') {
          const doc = mockDb.doctors.find(d => d._id.toString() === appt.doctor.toString());
          if (doc) {
            totalRevenue += doc.fees;
          }
        }
      });

      // Status distribution
      const statusCounts = {
        pending: mockDb.appointments.filter(a => a.status === 'pending').length,
        approved: mockDb.appointments.filter(a => a.status === 'approved').length,
        completed: mockDb.appointments.filter(a => a.status === 'completed').length,
        cancelled: mockDb.appointments.filter(a => a.status === 'cancelled').length,
      };

      // Doctor distribution by department
      const deptDistributionMap = {};
      mockDb.doctors.forEach(doc => {
        deptDistributionMap[doc.department] = (deptDistributionMap[doc.department] || 0) + 1;
      });
      const departmentDistribution = Object.keys(deptDistributionMap).map(key => ({
        name: key,
        value: deptDistributionMap[key],
      }));

      // Recent 5 appointments populated
      const recentAppointments = mockDb.appointments
        .slice(-5)
        .reverse()
        .map(appt => {
          const patientUser = mockDb.users.find(u => u._id.toString() === appt.patient.toString());
          const doctorProfile = mockDb.doctors.find(d => d._id.toString() === appt.doctor.toString());
          let doctorUser = null;
          if (doctorProfile) {
            doctorUser = mockDb.users.find(u => u._id.toString() === doctorProfile.user.toString());
          }
          return {
            ...appt,
            patient: patientUser ? { name: patientUser.name } : null,
            doctor: doctorProfile ? {
              department: doctorProfile.department,
              user: doctorUser ? { name: doctorUser.name } : null
            } : null
          };
        });

      return res.status(200).json({
        success: true,
        stats: {
          totalDoctors,
          totalPatients,
          totalAppointments,
          totalRevenue,
          statusCounts,
          departmentDistribution,
          recentAppointments,
        }
      });
    } else {
      // MongoDB Flow
      const totalDoctors = await Doctor.countDocuments({});
      const totalPatients = await Patient.countDocuments({});
      const totalAppointments = await Appointment.countDocuments({});

      // Calculate revenue
      const completedAppointments = await Appointment.find({ status: 'completed' }).populate('doctor');
      const totalRevenue = completedAppointments.reduce((acc, curr) => {
        return acc + (curr.doctor ? curr.doctor.fees : 0);
      }, 0);

      // Status distribution
      const pending = await Appointment.countDocuments({ status: 'pending' });
      const approved = await Appointment.countDocuments({ status: 'approved' });
      const completed = await Appointment.countDocuments({ status: 'completed' });
      const cancelled = await Appointment.countDocuments({ status: 'cancelled' });

      // Department distribution
      const aggResult = await Doctor.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } }
      ]);
      const departmentDistribution = aggResult.map(item => ({
        name: item._id,
        value: item.count
      }));

      // Recent appointments
      const recentAppointments = await Appointment.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('patient', 'name')
        .populate({
          path: 'doctor',
          populate: { path: 'user', select: 'name' }
        });

      res.status(200).json({
        success: true,
        stats: {
          totalDoctors,
          totalPatients,
          totalAppointments,
          totalRevenue,
          statusCounts: { pending, approved, completed, cancelled },
          departmentDistribution,
          recentAppointments,
        },
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch dashboard stats' });
  }
};

// @desc    Create a new Doctor
// @route   POST /api/admin/doctors
// @access  Private (Admin only)
const createDoctor = async (req, res) => {
  const { name, email, password, phone, gender, department, specialization, experience, fees, biography, slots } = req.body;

  try {
    if (!name || !email || !password || !department || !specialization || !experience || !fees) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (mockDb.useMock) {
      const emailExists = mockDb.users.some(u => u.email === email.toLowerCase());
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const userId = new mongoose.Types.ObjectId().toString();
      const doctorId = new mongoose.Types.ObjectId().toString();

      const newUser = {
        _id: userId,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'doctor',
        phone: phone || '',
        gender: gender || 'Male',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const newDoctor = {
        _id: doctorId,
        user: userId,
        department,
        specialization,
        experience: Number(experience),
        fees: Number(fees),
        biography: biography || '',
        slots: slots || ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDb.users.push(newUser);
      mockDb.doctors.push(newDoctor);

      return res.status(201).json({
        success: true,
        message: 'Doctor created successfully',
        data: {
          ...newDoctor,
          user: { _id: userId, name: newUser.name, email: newUser.email }
        }
      });
    } else {
      // MongoDB Flow
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email already registered' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: 'doctor',
        phone,
        gender,
      });

      const doctor = await Doctor.create({
        user: user._id,
        department,
        specialization,
        experience,
        fees,
        biography,
        slots,
      });

      res.status(201).json({ success: true, message: 'Doctor created successfully', data: doctor });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, doctor creation failed' });
  }
};

// @desc    Update Doctor profile details
// @route   PUT /api/admin/doctors/:id
// @access  Private (Admin or Doctor)
const updateDoctor = async (req, res) => {
  const { id } = req.params;
  const { name, phone, gender, department, specialization, experience, fees, biography, slots, status } = req.body;

  try {
    if (mockDb.useMock) {
      // id can be doctor ID or User ID
      const doctorIndex = mockDb.doctors.findIndex(d => d._id.toString() === id || d.user.toString() === id);
      if (doctorIndex === -1) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      const doc = mockDb.doctors[doctorIndex];
      const userIndex = mockDb.users.findIndex(u => u._id.toString() === doc.user.toString());

      if (userIndex !== -1) {
        if (name !== undefined) mockDb.users[userIndex].name = name;
        if (phone !== undefined) mockDb.users[userIndex].phone = phone;
        if (gender !== undefined) mockDb.users[userIndex].gender = gender;
        mockDb.users[userIndex].updatedAt = new Date();
      }

      if (department !== undefined) doc.department = department;
      if (specialization !== undefined) doc.specialization = specialization;
      if (experience !== undefined) doc.experience = Number(experience);
      if (fees !== undefined) doc.fees = Number(fees);
      if (biography !== undefined) doc.biography = biography;
      if (slots !== undefined) doc.slots = slots;
      if (status !== undefined) doc.status = status;
      doc.updatedAt = new Date();

      return res.status(200).json({
        success: true,
        message: 'Doctor profile updated successfully',
        data: doc
      });
    } else {
      // MongoDB Flow
      let doctor = await Doctor.findById(id);
      if (!doctor) {
        // Try locating by user ID
        doctor = await Doctor.findOne({ user: id });
        if (!doctor) {
          return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        }
      }

      const user = await User.findById(doctor.user);
      if (user) {
        if (name !== undefined) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (gender !== undefined) user.gender = gender;
        await user.save();
      }

      if (department !== undefined) doctor.department = department;
      if (specialization !== undefined) doctor.specialization = specialization;
      if (experience !== undefined) doctor.experience = experience;
      if (fees !== undefined) doctor.fees = fees;
      if (biography !== undefined) doctor.biography = biography;
      if (slots !== undefined) doctor.slots = slots;
      if (status !== undefined) doctor.status = status;
      await doctor.save();

      res.status(200).json({ success: true, message: 'Doctor profile updated successfully', data: doctor });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, update failed' });
  }
};

// @desc    Delete a Doctor
// @route   DELETE /api/admin/doctors/:id
// @access  Private (Admin only)
const deleteDoctor = async (req, res) => {
  const { id } = req.params;

  try {
    if (mockDb.useMock) {
      const doctorIndex = mockDb.doctors.findIndex(d => d._id.toString() === id || d.user.toString() === id);
      if (doctorIndex === -1) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      const doctor = mockDb.doctors[doctorIndex];
      // Set doctor status to inactive or delete
      mockDb.doctors.splice(doctorIndex, 1);

      const userIndex = mockDb.users.findIndex(u => u._id.toString() === doctor.user.toString());
      if (userIndex !== -1) {
        mockDb.users.splice(userIndex, 1);
      }

      return res.status(200).json({ success: true, message: 'Doctor profile deleted successfully' });
    } else {
      // MongoDB Flow
      const doctor = await Doctor.findById(id);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      // Delete User record & Doctor record
      await User.findByIdAndDelete(doctor.user);
      await Doctor.findByIdAndDelete(id);

      res.status(200).json({ success: true, message: 'Doctor profile deleted successfully' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, deletion failed' });
  }
};

// @desc    Get all patients
// @route   GET /api/admin/patients
// @access  Private (Admin or Doctor)
const getPatients = async (req, res) => {
  try {
    if (mockDb.useMock) {
      const populatedPatients = mockDb.patients.map(p => {
        const user = mockDb.users.find(u => u._id.toString() === p.user.toString());
        return {
          ...p,
          user: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone, gender: user.gender } : null
        };
      });

      return res.status(200).json({ success: true, count: populatedPatients.length, data: populatedPatients });
    } else {
      // MongoDB Flow
      const patients = await Patient.find({}).populate('user', 'name email phone gender avatar');
      res.status(200).json({ success: true, count: patients.length, data: patients });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch patients' });
  }
};

// @desc    Get all departments
// @route   GET /api/departments
// @access  Public
const getDepartments = async (req, res) => {
  try {
    if (mockDb.useMock) {
      return res.status(200).json({ success: true, count: mockDb.departments.length, data: mockDb.departments });
    } else {
      // MongoDB Flow
      const departments = await Department.find({});
      res.status(200).json({ success: true, count: departments.length, data: departments });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch departments' });
  }
};

// @desc    Create a department
// @route   POST /api/admin/departments
// @access  Private (Admin only)
const createDepartment = async (req, res) => {
  const { name, description, icon } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide department name' });
    }

    if (mockDb.useMock) {
      const nameExists = mockDb.departments.some(d => d.name.toLowerCase() === name.toLowerCase());
      if (nameExists) {
        return res.status(400).json({ success: false, message: 'Department already exists' });
      }

      const newDept = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        description: description || '',
        icon: icon || 'Activity',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDb.departments.push(newDept);

      return res.status(201).json({ success: true, message: 'Department created successfully', data: newDept });
    } else {
      // MongoDB Flow
      const nameExists = await Department.findOne({ name });
      if (nameExists) {
        return res.status(400).json({ success: false, message: 'Department already exists' });
      }

      const department = await Department.create({ name, description, icon });
      res.status(201).json({ success: true, message: 'Department created successfully', data: department });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, department creation failed' });
  }
};

// @desc    Delete a department
// @route   DELETE /api/admin/departments/:id
// @access  Private (Admin only)
const deleteDepartment = async (req, res) => {
  const { id } = req.params;

  try {
    if (mockDb.useMock) {
      const deptIndex = mockDb.departments.findIndex(d => d._id.toString() === id.toString() || d.id === id);
      if (deptIndex === -1) {
        return res.status(404).json({ success: false, message: 'Department not found' });
      }

      mockDb.departments.splice(deptIndex, 1);
      return res.status(200).json({ success: true, message: 'Department deleted successfully' });
    } else {
      // MongoDB Flow
      const department = await Department.findById(id);
      if (!department) {
        return res.status(404).json({ success: false, message: 'Department not found' });
      }

      await Department.findByIdAndDelete(id);
      res.status(200).json({ success: true, message: 'Department deleted successfully' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, department deletion failed' });
  }
};

module.exports = {
  getAdminDashboardStats,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getPatients,
  getDepartments,
  createDepartment,
  deleteDepartment,
};
