const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env from backend folder
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config(); // fallback

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const Prescription = require('./models/Prescription');
const Department = require('./models/Department');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital-management';

const seedData = async () => {
  try {
    console.log(`Connecting to MongoDB at ${MONGO_URI}...`);
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB. Purging database...');

    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});
    await Appointment.deleteMany({});
    await Prescription.deleteMany({});
    await Department.deleteMany({});

    console.log('Database cleared. Seeding initial departments...');
    await Department.insertMany([
      { name: 'Cardiology', description: 'Deals with disorders of the heart and blood vessels.', icon: 'HeartPulse' },
      { name: 'Neurology', description: 'Deals with disorders of the nervous system.', icon: 'Brain' },
      { name: 'Pediatrics', description: 'Deals with medical care of infants, children, and adolescents.', icon: 'Baby' },
      { name: 'Dermatology', description: 'Deals with skin, nails, hair and its diseases.', icon: 'Sparkles' },
      { name: 'General Medicine', description: 'Deals with prevention, diagnosis, and treatment of internal diseases.', icon: 'Activity' }
    ]);

    console.log('Departments seeded. Seeding users...');

    // 1. Admin
    const adminUser = await User.create({
      name: 'Admin Manager',
      email: 'admin@hospital.com',
      password: 'adminpassword', // Hashed by userSchema pre-save
      role: 'admin',
      phone: '+1 (555) 019-2834',
      gender: 'Male',
    });

    // 2. Doctors
    const doc1User = await User.create({
      name: 'Dr. Sarah Connor',
      email: 'sarah@hospital.com',
      password: 'doctorpassword',
      role: 'doctor',
      phone: '+1 (555) 014-9988',
      gender: 'Female',
    });

    const doc1 = await Doctor.create({
      user: doc1User._id,
      department: 'Cardiology',
      specialization: 'Consultant Cardiologist',
      experience: 12,
      fees: 150,
      biography: 'Dr. Sarah Connor is a senior specialist in cardiovascular diseases with over 12 years of clinical research and practice.',
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
      status: 'active',
    });

    const doc2User = await User.create({
      name: 'Dr. John Smith',
      email: 'john@hospital.com',
      password: 'doctorpassword',
      role: 'doctor',
      phone: '+1 (555) 018-7711',
      gender: 'Male',
    });

    const doc2 = await Doctor.create({
      user: doc2User._id,
      department: 'Neurology',
      specialization: 'Neurosurgeon',
      experience: 15,
      fees: 200,
      biography: 'Dr. John Smith specializes in complex brain and spinal cord surgeries, representing leading clinical knowledge in neurology.',
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM'],
      status: 'active',
    });

    const doc3User = await User.create({
      name: 'Dr. Emily Davis',
      email: 'emily@hospital.com',
      password: 'doctorpassword',
      role: 'doctor',
      phone: '+1 (555) 013-3322',
      gender: 'Female',
    });

    const doc3 = await Doctor.create({
      user: doc3User._id,
      department: 'Pediatrics',
      specialization: 'Child Specialist',
      experience: 8,
      fees: 100,
      biography: 'Dr. Emily Davis is dedicated to child healthcare, offering compassionate clinical care for infants, kids, and adolescents.',
      slots: ['10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
      status: 'active',
    });

    // 3. Patients
    const pat1User = await User.create({
      name: 'Alice Cooper',
      email: 'alice@patient.com',
      password: 'patientpassword',
      role: 'patient',
      phone: '+1 (555) 012-4455',
      gender: 'Female',
    });

    const pat1 = await Patient.create({
      user: pat1User._id,
      dateOfBirth: new Date('1990-05-15'),
      bloodGroup: 'O+',
      address: '123 Health Ave, Boston MA',
      medicalHistory: ['Hypertension', 'Migraine'],
      reports: [
        {
          fileName: 'Blood_Test_Report.pdf',
          filePath: '/uploads/sample-blood-test.pdf',
          uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        }
      ],
    });

    const pat2User = await User.create({
      name: 'Bob Miller',
      email: 'bob@patient.com',
      password: 'patientpassword',
      role: 'patient',
      phone: '+1 (555) 016-8899',
      gender: 'Male',
    });

    await Patient.create({
      user: pat2User._id,
      dateOfBirth: new Date('1985-11-20'),
      bloodGroup: 'A-',
      address: '456 Wellness Boulevard, Chicago IL',
      medicalHistory: ['Seasonal Allergies'],
    });

    console.log('Users and profiles seeded. Seeding appointments...');
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Appointment 1 - Yesterday, completed, paid
    const app1 = await Appointment.create({
      patient: pat1User._id,
      doctor: doc1._id,
      date: yesterday,
      timeSlot: '10:00 AM',
      status: 'completed',
      reason: 'Regular cardiovascular follow-up. Experiencing mild fatigue.',
      paymentStatus: 'paid',
    });

    // Prescription for Appointment 1
    await Prescription.create({
      appointment: app1._id,
      patient: pat1User._id,
      doctor: doc1._id,
      diagnosis: 'Essential Hypertension with mild fatigue',
      medicines: [
        { name: 'Amlodipine Besylate', dosage: '5mg', frequency: 'Once daily (morning)', duration: '30 days' },
        { name: 'Multivitamin Supplements', dosage: '1 tablet', frequency: 'Once daily (after lunch)', duration: '15 days' }
      ],
      instructions: 'Keep a daily log of blood pressure readings. Drink plenty of water and avoid high sodium intake. Follow up in 4 weeks.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    // Appointment 2 - Tomorrow, approved, unpaid
    await Appointment.create({
      patient: pat1User._id,
      doctor: doc2._id,
      date: tomorrow,
      timeSlot: '02:00 PM',
      status: 'approved',
      reason: 'Frequent migraines and light sensitivity over past week.',
      paymentStatus: 'unpaid',
    });

    // Appointment 3 - Today, pending, unpaid
    await Appointment.create({
      patient: pat2User._id,
      doctor: doc3._id,
      date: today,
      timeSlot: '11:00 AM',
      status: 'pending',
      reason: 'Child routine wellness checkup and vaccine schedules.',
      paymentStatus: 'unpaid',
    });

    // Appointment 4 - Yesterday, cancelled, unpaid
    await Appointment.create({
      patient: pat2User._id,
      doctor: doc1._id,
      date: yesterday,
      timeSlot: '03:00 PM',
      status: 'cancelled',
      reason: 'Chest cold and cough.',
      paymentStatus: 'unpaid',
    });

    console.log('MongoDB successfully seeded with dummy data!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
