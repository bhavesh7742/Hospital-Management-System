const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // References patient's User account directly for easy lookup
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor', // References Doctor's professional profile
      required: true,
    },
    date: {
      type: String, // Stored as 'YYYY-MM-DD' for date comparison
      required: true,
    },
    timeSlot: {
      type: String, // e.g. '10:00 AM'
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'cancelled', 'completed'],
      default: 'pending',
    },
    reason: {
      type: String,
      trim: true,
      required: [true, 'Please add a reason for the appointment'],
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
