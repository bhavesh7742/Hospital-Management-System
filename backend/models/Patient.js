const mongoose = require('mongoose');

const medicalReportSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const patientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dateOfBirth: {
      type: Date,
    },
    bloodGroup: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    medicalHistory: {
      type: [String],
      default: [],
    },
    reports: [medicalReportSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Patient', patientSchema);
