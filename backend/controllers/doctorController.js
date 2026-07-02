const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const mockDb = require('../config/mockDb');

// @desc    Get all doctors (optionally filter by department)
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  const { department } = req.query;

  try {
    if (mockDb.useMock) {
      let filteredDoctors = [...mockDb.doctors];
      if (department) {
        filteredDoctors = filteredDoctors.filter(d => d.department.toLowerCase() === department.toLowerCase());
      }

      // Map user details
      const populatedDoctors = filteredDoctors.map(doc => {
        const user = mockDb.users.find(u => u._id.toString() === doc.user.toString());
        return {
          ...doc,
          user: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone, gender: user.gender } : null
        };
      });

      return res.status(200).json({ success: true, count: populatedDoctors.length, data: populatedDoctors });
    } else {
      // MongoDB Flow
      const query = { status: 'active' };
      if (department) {
        query.department = new RegExp(department, 'i');
      }

      const doctors = await Doctor.find(query).populate('user', 'name email phone gender avatar');
      res.status(200).json({ success: true, count: doctors.length, data: doctors });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch doctors' });
  }
};

// @desc    Get a single doctor's details
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res) => {
  const { id } = req.params;

  try {
    if (mockDb.useMock) {
      const doctor = mockDb.doctors.find(d => d._id.toString() === id || d.user.toString() === id);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }
      const user = mockDb.users.find(u => u._id.toString() === doctor.user.toString());
      return res.status(200).json({
        success: true,
        data: {
          ...doctor,
          user: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone, gender: user.gender } : null
        }
      });
    } else {
      // MongoDB Flow
      const doctor = await Doctor.findById(id).populate('user', 'name email phone gender avatar');
      if (!doctor) {
        // Try finding by user ID
        const doctorByUser = await Doctor.findOne({ user: id }).populate('user', 'name email phone gender avatar');
        if (!doctorByUser) {
          return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        }
        return res.status(200).json({ success: true, data: doctorByUser });
      }
      res.status(200).json({ success: true, data: doctor });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch doctor' });
  }
};

// @desc    Update Doctor Schedule Availability Slots
// @route   PUT /api/doctors/slots
// @access  Private (Doctor only)
const updateDoctorSlots = async (req, res) => {
  const { slots } = req.body;

  try {
    if (!slots || !Array.isArray(slots)) {
      return res.status(400).json({ success: false, message: 'Please provide an array of slots' });
    }

    if (mockDb.useMock) {
      const doctorIndex = mockDb.doctors.findIndex(d => d.user.toString() === req.user._id.toString());
      if (doctorIndex === -1) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      mockDb.doctors[doctorIndex].slots = slots;
      mockDb.doctors[doctorIndex].updatedAt = new Date();

      return res.status(200).json({
        success: true,
        message: 'Slots updated successfully',
        data: mockDb.doctors[doctorIndex]
      });
    } else {
      // MongoDB Flow
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      doctor.slots = slots;
      await doctor.save();

      res.status(200).json({ success: true, message: 'Slots updated successfully', data: doctor });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to update availability' });
  }
};

// @desc    Get Doctor Dashboard Statistics & Today's Appointments
// @route   GET /api/doctors/dashboard
// @access  Private (Doctor only)
const getDoctorDashboard = async (req, res) => {
  try {
    let doctorProfileId;

    if (mockDb.useMock) {
      const doctor = mockDb.doctors.find(d => d.user.toString() === req.user._id.toString());
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorProfileId = doctor._id.toString();

      // Get appointments assigned to this doctor
      const appointments = mockDb.appointments.filter(a => a.doctor.toString() === doctorProfileId);

      const totalAppointments = appointments.length;
      const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
      const completedAppointments = appointments.filter(a => a.status === 'completed').length;
      const cancelledAppointments = appointments.filter(a => a.status === 'cancelled').length;

      // Unique patients treated
      const uniquePatients = [...new Set(appointments.map(a => a.patient.toString()))].length;

      // Earnings: sum of doctor fees for completed appointments
      const totalEarnings = completedAppointments * doctor.fees;

      // Today's appointments (format date as YYYY-MM-DD or simple match)
      const todayStr = new Date().toISOString().split('T')[0];
      const todayAppointments = appointments.filter(a => a.date === todayStr);

      // Populate today's appointments patient user details
      const populatedTodayAppointments = todayAppointments.map(app => {
        const patientUser = mockDb.users.find(u => u._id.toString() === app.patient.toString());
        return {
          ...app,
          patient: patientUser ? { _id: patientUser._id, name: patientUser.name, email: patientUser.email } : null
        };
      });

      return res.status(200).json({
        success: true,
        stats: {
          totalAppointments,
          pendingAppointments,
          completedAppointments,
          cancelledAppointments,
          uniquePatients,
          totalEarnings
        },
        todayAppointments: populatedTodayAppointments
      });
    } else {
      // MongoDB Flow
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorProfileId = doctor._id;

      const appointments = await Appointment.find({ doctor: doctorProfileId });

      const totalAppointments = appointments.length;
      const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
      const completedAppointments = appointments.filter(a => a.status === 'completed').length;
      const cancelledAppointments = appointments.filter(a => a.status === 'cancelled').length;

      // Unique patient count
      const uniquePatients = await Appointment.distinct('patient', { doctor: doctorProfileId }).then(p => p.length);

      // Earnings
      const totalEarnings = completedAppointments * doctor.fees;

      // Today's appointments
      const todayStr = new Date().toISOString().split('T')[0];
      const todayAppointments = await Appointment.find({
        doctor: doctorProfileId,
        date: todayStr
      }).populate('patient', 'name email phone gender');

      res.status(200).json({
        success: true,
        stats: {
          totalAppointments,
          pendingAppointments,
          completedAppointments,
          cancelledAppointments,
          uniquePatients,
          totalEarnings
        },
        todayAppointments,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch dashboard stats' });
  }
};

// @desc    Get Doctor's Patient Records
// @route   GET /api/doctors/patients
// @access  Private (Doctor only)
const getDoctorPatients = async (req, res) => {
  try {
    let doctorProfileId;

    if (mockDb.useMock) {
      const doctor = mockDb.doctors.find(d => d.user.toString() === req.user._id.toString());
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorProfileId = doctor._id.toString();

      // Find all appointments for this doctor
      const appointments = mockDb.appointments.filter(a => a.doctor.toString() === doctorProfileId);
      const patientIds = [...new Set(appointments.map(a => a.patient.toString()))];

      // Build patient profiles
      const patientsData = patientIds.map(patId => {
        const user = mockDb.users.find(u => u._id.toString() === patId);
        const patientDetails = mockDb.patients.find(p => p.user.toString() === patId) || {};
        const patientAppointments = appointments.filter(a => a.patient.toString() === patId);

        return {
          _id: patId,
          name: user ? user.name : 'Unknown Patient',
          email: user ? user.email : '',
          phone: user ? user.phone : '',
          gender: user ? user.gender : '',
          bloodGroup: patientDetails.bloodGroup || '',
          address: patientDetails.address || '',
          medicalHistory: patientDetails.medicalHistory || [],
          appointmentsCount: patientAppointments.length,
          lastVisit: patientAppointments.length > 0 ? patientAppointments[patientAppointments.length - 1].date : null
        };
      });

      return res.status(200).json({ success: true, count: patientsData.length, data: patientsData });
    } else {
      // MongoDB Flow
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      doctorProfileId = doctor._id;

      // Find all unique patients who booked this doctor
      const patientUserIds = await Appointment.distinct('patient', { doctor: doctorProfileId });

      const patientsData = [];
      for (const patId of patientUserIds) {
        const user = await User.findById(patId);
        const patientDetails = await Patient.findOne({ user: patId });
        const appts = await Appointment.find({ doctor: doctorProfileId, patient: patId }).sort({ createdAt: -1 });

        if (user) {
          patientsData.push({
            _id: patId,
            name: user.name,
            email: user.email,
            phone: user.phone,
            gender: user.gender,
            bloodGroup: patientDetails ? patientDetails.bloodGroup : '',
            address: patientDetails ? patientDetails.address : '',
            medicalHistory: patientDetails ? patientDetails.medicalHistory : [],
            appointmentsCount: appts.length,
            lastVisit: appts.length > 0 ? appts[0].date : null
          });
        }
      }

      res.status(200).json({ success: true, count: patientsData.length, data: patientsData });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch patient records' });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  updateDoctorSlots,
  getDoctorDashboard,
  getDoctorPatients,
};
