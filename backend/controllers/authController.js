const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const mockDb = require('../config/mockDb');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_12345', {
    expiresIn: '30d',
  });
};

// @desc    Register a new Patient
// @route   POST /api/auth/register
// @access  Public
const registerPatient = async (req, res) => {
  const { name, email, password, phone, gender, dateOfBirth, bloodGroup, address } = req.body;

  try {
    if (!name || !email || !password) {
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
      const patientId = new mongoose.Types.ObjectId().toString();

      const newUser = {
        _id: userId,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'patient',
        phone,
        gender,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const newPatient = {
        _id: patientId,
        user: userId,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        bloodGroup: bloodGroup || '',
        address: address || '',
        medicalHistory: [],
        reports: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockDb.users.push(newUser);
      mockDb.patients.push(newPatient);

      const token = generateToken(userId);

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: userId,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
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
        role: 'patient',
        phone,
        gender,
      });

      await Patient.create({
        user: user._id,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        bloodGroup,
        address,
      });

      const token = generateToken(user._id);

      res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, registration failed' });
  }
};

// @desc    Auth User & get token (Patient, Doctor, Admin)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    if (mockDb.useMock) {
      const user = mockDb.users.find(u => u.email === email.toLowerCase());
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const token = generateToken(user._id);

      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      });
    } else {
      // MongoDB Flow
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        // Fallback search in mock db just in case
        const mockUser = mockDb.users.find(u => u.email === email.toLowerCase());
        if (mockUser) {
          const isMatch = await bcrypt.compare(password, mockUser.password);
          if (isMatch) {
            const token = generateToken(mockUser._id);
            return res.status(200).json({
              success: true,
              token,
              user: {
                id: mockUser._id,
                name: mockUser.name,
                email: mockUser.email,
                role: mockUser.role,
              }
            });
          }
        }
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const token = generateToken(user._id);

      res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, login failed' });
  }
};

// @desc    Get Current User Profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    if (mockDb.useMock) {
      const user = req.user;
      let extraData = {};

      if (user.role === 'patient') {
        extraData = mockDb.patients.find(p => p.user.toString() === user._id.toString()) || {};
      } else if (user.role === 'doctor') {
        extraData = mockDb.doctors.find(d => d.user.toString() === user._id.toString()) || {};
      }

      return res.status(200).json({
        success: true,
        data: {
          ...user,
          profileDetails: extraData
        }
      });
    } else {
      // MongoDB Flow
      const user = await User.findById(req.user._id);
      let extraData = null;

      if (user.role === 'patient') {
        extraData = await Patient.findOne({ user: user._id });
      } else if (user.role === 'doctor') {
        extraData = await Doctor.findOne({ user: user._id });
      }

      res.status(200).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          gender: user.gender,
          avatar: user.avatar,
          createdAt: user.createdAt,
          profileDetails: extraData,
        },
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, unable to fetch user profile' });
  }
};

// @desc    Update User & Patient Profile Details
// @route   PUT /api/auth/profile
// @access  Private (Patient only)
const updateProfile = async (req, res) => {
  const { phone, gender, dateOfBirth, bloodGroup, address, medicalHistory } = req.body;

  try {
    if (mockDb.useMock) {
      // Find User index
      const userIndex = mockDb.users.findIndex(u => u._id.toString() === req.user._id.toString());
      if (userIndex === -1) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      // Update User fields
      if (phone !== undefined) mockDb.users[userIndex].phone = phone;
      if (gender !== undefined) mockDb.users[userIndex].gender = gender;
      mockDb.users[userIndex].updatedAt = new Date();

      // Find Patient index
      const patientIndex = mockDb.patients.findIndex(p => p.user.toString() === req.user._id.toString());
      if (patientIndex !== -1) {
        if (dateOfBirth !== undefined) mockDb.patients[patientIndex].dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
        if (bloodGroup !== undefined) mockDb.patients[patientIndex].bloodGroup = bloodGroup;
        if (address !== undefined) mockDb.patients[patientIndex].address = address;
        if (medicalHistory !== undefined) mockDb.patients[patientIndex].medicalHistory = medicalHistory;
        mockDb.patients[patientIndex].updatedAt = new Date();
      }

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          ...mockDb.users[userIndex],
          profileDetails: patientIndex !== -1 ? mockDb.patients[patientIndex] : {}
        }
      });
    } else {
      // MongoDB Flow
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (phone !== undefined) user.phone = phone;
      if (gender !== undefined) user.gender = gender;
      await user.save();

      const patient = await Patient.findOne({ user: req.user._id });
      if (patient) {
        if (dateOfBirth !== undefined) patient.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
        if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
        if (address !== undefined) patient.address = address;
        if (medicalHistory !== undefined) patient.medicalHistory = medicalHistory;
        await patient.save();
      }

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          gender: user.gender,
          createdAt: user.createdAt,
          profileDetails: patient,
        }
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error, update failed' });
  }
};

module.exports = {
  registerPatient,
  login,
  getMe,
  updateProfile,
};
