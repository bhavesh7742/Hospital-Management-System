const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Prescription = require('../models/Prescription');
const mockDb = require('../config/mockDb');
const path = require('path');
const fs = require('fs');

// @desc    Book an appointment
// @route   POST /api/appointments/book
// @access  Private (Patient only)
const bookAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, reason } = req.body;

  try {
    if (!doctorId || !date || !timeSlot || !reason) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (mockDb.useMock) {
      // Find Doctor
      const doctor = mockDb.doctors.find(d => d._id.toString() === doctorId.toString() || d.user.toString() === doctorId.toString());
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      // Check slot availability (exclude cancelled appointments)
      const slotBooked = mockDb.appointments.some(
        a => a.doctor.toString() === doctor._id.toString() &&
             a.date === date &&
             a.timeSlot === timeSlot &&
             a.status !== 'cancelled'
      );

      if (slotBooked) {
        return res.status(400).json({ success: false, message: 'This time slot is already booked for the selected date' });
      }

      const newAppt = {
        _id: new mongoose.Types.ObjectId().toString(),
        patient: req.user._id.toString(),
        doctor: doctor._id.toString(),
        date,
        timeSlot,
        status: 'pending',
        reason,
        paymentStatus: 'unpaid',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDb.appointments.push(newAppt);

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data: newAppt
      });
    } else {
      // MongoDB Flow
      // Check if doctor exists
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }

      // Check slot availability
      const slotBooked = await Appointment.findOne({
        doctor: doctor._id,
        date,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (slotBooked) {
        return res.status(400).json({ success: false, message: 'This time slot is already booked for the selected date' });
      }

      const appointment = await Appointment.create({
        patient: req.user._id,
        doctor: doctor._id,
        date,
        timeSlot,
        reason,
      });

      res.status(201).json({ success: true, message: 'Appointment booked successfully', data: appointment });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, booking failed' });
  }
};

// @desc    Get user's appointments (Patient: their own, Doctor: assigned to them, Admin: all)
// @route   GET /api/appointments
// @access  Private
const getMyAppointments = async (req, res) => {
  try {
    if (mockDb.useMock) {
      let userAppointments = [];

      if (req.user.role === 'patient') {
        userAppointments = mockDb.appointments.filter(a => a.patient.toString() === req.user._id.toString());
      } else if (req.user.role === 'doctor') {
        const doctor = mockDb.doctors.find(d => d.user.toString() === req.user._id.toString());
        if (doctor) {
          userAppointments = mockDb.appointments.filter(a => a.doctor.toString() === doctor._id.toString());
        }
      } else if (req.user.role === 'admin') {
        userAppointments = [...mockDb.appointments];
      }

      // Populate doctor (User details + doctor details) and patient (User details)
      const populatedAppts = userAppointments.map(appt => {
        const patientUser = mockDb.users.find(u => u._id.toString() === appt.patient.toString());
        const doctorProfile = mockDb.doctors.find(d => d._id.toString() === appt.doctor.toString());
        let doctorUser = null;
        if (doctorProfile) {
          doctorUser = mockDb.users.find(u => u._id.toString() === doctorProfile.user.toString());
        }

        return {
          ...appt,
          patient: patientUser ? { _id: patientUser._id, name: patientUser.name, email: patientUser.email, phone: patientUser.phone } : null,
          doctor: doctorProfile ? {
            _id: doctorProfile._id,
            department: doctorProfile.department,
            specialization: doctorProfile.specialization,
            fees: doctorProfile.fees,
            user: doctorUser ? { _id: doctorUser._id, name: doctorUser.name, email: doctorUser.email } : null
          } : null
        };
      });

      return res.status(200).json({ success: true, count: populatedAppts.length, data: populatedAppts });
    } else {
      // MongoDB Flow
      let appointments;

      if (req.user.role === 'patient') {
        appointments = await Appointment.find({ patient: req.user._id })
          .populate({
            path: 'doctor',
            populate: { path: 'user', select: 'name email phone avatar' }
          })
          .populate('patient', 'name email phone');
      } else if (req.user.role === 'doctor') {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
          return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        }
        appointments = await Appointment.find({ doctor: doctor._id })
          .populate({
            path: 'doctor',
            populate: { path: 'user', select: 'name email phone' }
          })
          .populate('patient', 'name email phone gender');
      } else if (req.user.role === 'admin') {
        appointments = await Appointment.find({})
          .populate({
            path: 'doctor',
            populate: { path: 'user', select: 'name email' }
          })
          .populate('patient', 'name email phone');
      }

      res.status(200).json({ success: true, count: appointments.length, data: appointments });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch appointments' });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor or Admin)
const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const allowedStatuses = ['pending', 'approved', 'cancelled', 'completed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    if (mockDb.useMock) {
      const apptIndex = mockDb.appointments.findIndex(a => a._id.toString() === id.toString());
      if (apptIndex === -1) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      mockDb.appointments[apptIndex].status = status;
      mockDb.appointments[apptIndex].updatedAt = new Date();

      return res.status(200).json({
        success: true,
        message: `Appointment status updated to ${status}`,
        data: mockDb.appointments[apptIndex]
      });
    } else {
      // MongoDB Flow
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      appointment.status = status;
      await appointment.save();

      res.status(200).json({ success: true, message: `Appointment status updated to ${status}`, data: appointment });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, status update failed' });
  }
};

// @desc    Update appointment payment status
// @route   PUT /api/appointments/:id/payment
// @access  Private (Patient or Admin)
const updatePaymentStatus = async (req, res) => {
  const { id } = req.params;
  const { paymentStatus } = req.body;

  try {
    if (!['unpaid', 'paid'].includes(paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status' });
    }

    if (mockDb.useMock) {
      const apptIndex = mockDb.appointments.findIndex(a => a._id.toString() === id.toString());
      if (apptIndex === -1) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      mockDb.appointments[apptIndex].paymentStatus = paymentStatus;
      mockDb.appointments[apptIndex].updatedAt = new Date();

      return res.status(200).json({
        success: true,
        message: `Payment status updated to ${paymentStatus}`,
        data: mockDb.appointments[apptIndex]
      });
    } else {
      // MongoDB Flow
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      appointment.paymentStatus = paymentStatus;
      await appointment.save();

      res.status(200).json({ success: true, message: `Payment status updated to ${paymentStatus}`, data: appointment });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, payment status update failed' });
  }
};

// @desc    Write a prescription
// @route   POST /api/appointments/:id/prescription
// @access  Private (Doctor only)
const writePrescription = async (req, res) => {
  const { id } = req.params;
  const { diagnosis, medicines, instructions } = req.body;

  try {
    if (!diagnosis || !medicines || !Array.isArray(medicines)) {
      return res.status(400).json({ success: false, message: 'Please provide diagnosis and medicines list' });
    }

    if (mockDb.useMock) {
      // Verify appointment
      const appt = mockDb.appointments.find(a => a._id.toString() === id.toString());
      if (!appt) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      const doctor = mockDb.doctors.find(d => d.user.toString() === req.user._id.toString());
      if (!doctor || appt.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'You are not authorized to write prescription for this appointment' });
      }

      const newPrescription = {
        _id: new mongoose.Types.ObjectId().toString(),
        appointment: id,
        patient: appt.patient,
        doctor: doctor._id.toString(),
        diagnosis,
        medicines: medicines.map(m => ({
          _id: new mongoose.Types.ObjectId().toString(),
          name: m.name,
          dosage: m.dosage,
          frequency: m.frequency,
          duration: m.duration
        })),
        instructions: instructions || '',
        date: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDb.prescriptions.push(newPrescription);

      // Update appointment status to completed
      const apptIndex = mockDb.appointments.findIndex(a => a._id.toString() === id.toString());
      mockDb.appointments[apptIndex].status = 'completed';

      return res.status(201).json({
        success: true,
        message: 'Prescription written successfully',
        data: newPrescription
      });
    } else {
      // MongoDB Flow
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || appointment.doctor.toString() !== doctor._id.toString()) {
        return res.status(403).json({ success: false, message: 'You are not authorized to write prescription for this appointment' });
      }

      const prescription = await Prescription.create({
        appointment: id,
        patient: appointment.patient,
        doctor: doctor._id,
        diagnosis,
        medicines,
        instructions,
      });

      // Update appointment to completed
      appointment.status = 'completed';
      await appointment.save();

      res.status(201).json({ success: true, message: 'Prescription written successfully', data: prescription });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, prescription recording failed' });
  }
};

// @desc    Get prescriptions (Patient: their own, Doctor: written by them)
// @route   GET /api/appointments/prescriptions
// @access  Private
const getMyPrescriptions = async (req, res) => {
  try {
    if (mockDb.useMock) {
      let filteredPrescriptions = [];

      if (req.user.role === 'patient') {
        filteredPrescriptions = mockDb.prescriptions.filter(p => p.patient.toString() === req.user._id.toString());
      } else if (req.user.role === 'doctor') {
        const doctor = mockDb.doctors.find(d => d.user.toString() === req.user._id.toString());
        if (doctor) {
          filteredPrescriptions = mockDb.prescriptions.filter(p => p.doctor.toString() === doctor._id.toString());
        }
      }

      // Populate doctor and patient names
      const populatedPrescriptions = filteredPrescriptions.map(pres => {
        const patientUser = mockDb.users.find(u => u._id.toString() === pres.patient.toString());
        const doctorProfile = mockDb.doctors.find(d => d._id.toString() === pres.doctor.toString());
        let doctorUser = null;
        if (doctorProfile) {
          doctorUser = mockDb.users.find(u => u._id.toString() === doctorProfile.user.toString());
        }

        return {
          ...pres,
          patient: patientUser ? { _id: patientUser._id, name: patientUser.name } : null,
          doctor: doctorProfile ? {
            _id: doctorProfile._id,
            department: doctorProfile.department,
            specialization: doctorProfile.specialization,
            user: doctorUser ? { _id: doctorUser._id, name: doctorUser.name } : null
          } : null
        };
      });

      return res.status(200).json({ success: true, count: populatedPrescriptions.length, data: populatedPrescriptions });
    } else {
      // MongoDB Flow
      let prescriptions;

      if (req.user.role === 'patient') {
        prescriptions = await Prescription.find({ patient: req.user._id })
          .populate({
            path: 'doctor',
            populate: { path: 'user', select: 'name' }
          })
          .populate('patient', 'name');
      } else if (req.user.role === 'doctor') {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
          return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        }
        prescriptions = await Prescription.find({ doctor: doctor._id })
          .populate({
            path: 'doctor',
            populate: { path: 'user', select: 'name' }
          })
          .populate('patient', 'name');
      }

      res.status(200).json({ success: true, count: prescriptions.length, data: prescriptions });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch prescriptions' });
  }
};

// @desc    Upload medical report
// @route   POST /api/appointments/reports/upload
// @access  Private (Patient only)
const uploadMedicalReport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const reportMeta = {
      _id: new mongoose.Types.ObjectId().toString(),
      fileName: req.file.originalname,
      filePath: `/uploads/${req.file.filename}`, // Relative path accessible via static middleware
      uploadedAt: new Date()
    };

    if (mockDb.useMock) {
      const patientIndex = mockDb.patients.findIndex(p => p.user.toString() === req.user._id.toString());
      if (patientIndex === -1) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }

      mockDb.patients[patientIndex].reports.push(reportMeta);
      return res.status(200).json({
        success: true,
        message: 'Report uploaded successfully',
        data: mockDb.patients[patientIndex].reports
      });
    } else {
      // MongoDB Flow
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }

      patient.reports.push(reportMeta);
      await patient.save();

      res.status(200).json({ success: true, message: 'Report uploaded successfully', data: patient.reports });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, report upload failed' });
  }
};

// @desc    Get patient's uploaded reports
// @route   GET /api/appointments/reports
// @access  Private (Patient, Doctor, Admin)
const getMedicalReports = async (req, res) => {
  const { patientUserId } = req.query; // Admin or Doctor can query a specific patient's reports

  try {
    let targetUserId = req.user._id;

    // Check permissions if checking other patient
    if (patientUserId && req.user.role !== 'patient') {
      targetUserId = patientUserId;
    }

    if (mockDb.useMock) {
      const patient = mockDb.patients.find(p => p.user.toString() === targetUserId.toString());
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      return res.status(200).json({ success: true, data: patient.reports });
    } else {
      // MongoDB Flow
      const patient = await Patient.findOne({ user: targetUserId });
      if (!patient) {
        return res.status(404).json({ success: false, message: 'Patient profile not found' });
      }
      res.status(200).json({ success: true, data: patient.reports });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to retrieve reports' });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  updatePaymentStatus,
  writePrescription,
  getMyPrescriptions,
  uploadMedicalReport,
  getMedicalReports
};
