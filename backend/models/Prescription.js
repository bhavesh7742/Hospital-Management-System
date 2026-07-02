const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  dosage: {
    type: String, // e.g. "500mg" or "1 tablet"
    required: true,
  },
  frequency: {
    type: String, // e.g. "Once daily", "Twice a day", "Before meals"
    required: true,
  },
  duration: {
    type: String, // e.g. "5 days" or "1 week"
    required: true,
  },
});

const prescriptionSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // References patient's User account
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor', // References doctor's profile
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    diagnosis: {
      type: String,
      required: [true, 'Please add a diagnosis'],
      trim: true,
    },
    medicines: [medicineSchema],
    instructions: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);
