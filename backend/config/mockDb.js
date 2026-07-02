const bcrypt = require('bcryptjs');

// Helper to hash passwords sync on startup
const hash = (pw) => bcrypt.hashSync(pw, 10);

// Generate consistent ObjectIds for cross-referencing
const adminUserId = '65e0a0a0e0e0e0e0e0e00001';
const doc1UserId = '65e0a0a0e0e0e0e0e0e00002';
const doc2UserId = '65e0a0a0e0e0e0e0e0e00003';
const doc3UserId = '65e0a0a0e0e0e0e0e0e00004';
const pat1UserId = '65e0a0a0e0e0e0e0e0e00005';
const pat2UserId = '65e0a0a0e0e0e0e0e0e00006';

const doc1ProfileId = '65e0d0d0d0d0d0d0d0d00001';
const doc2ProfileId = '65e0d0d0d0d0d0d0d0d00002';
const doc3ProfileId = '65e0d0d0d0d0d0d0d0d00003';

const pat1ProfileId = '65e0p0p0p0p0p0p0p0p00001';
const pat2ProfileId = '65e0p0p0p0p0p0p0p0p00002';

const app1Id = '65e0b0b0b0b0b0b0b0b00001';
const app2Id = '65e0b0b0b0b0b0b0b0b00002';
const app3Id = '65e0b0b0b0b0b0b0b0b00003';
const app4Id = '65e0b0b0b0b0b0b0b0b00004';

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const mockDb = {
  useMock: false,
  
  users: [
    {
      _id: adminUserId,
      name: 'Admin Manager',
      email: 'admin@hospital.com',
      password: hash('admin123'),
      role: 'admin',
      phone: '+1 (555) 019-2834',
      gender: 'Male',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: doc1UserId,
      name: 'Dr. Sarah Connor',
      email: 'sarah@hospital.com',
      password: hash('doctor123'),
      role: 'doctor',
      phone: '+1 (555) 014-9988',
      gender: 'Female',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: doc2UserId,
      name: 'Dr. John Smith',
      email: 'john@hospital.com',
      password: hash('doctor123'),
      role: 'doctor',
      phone: '+1 (555) 018-7711',
      gender: 'Male',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: doc3UserId,
      name: 'Dr. Emily Davis',
      email: 'emily@hospital.com',
      password: hash('doctor123'),
      role: 'doctor',
      phone: '+1 (555) 013-3322',
      gender: 'Female',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: pat1UserId,
      name: 'Alice Cooper',
      email: 'alice@patient.com',
      password: hash('patient123'),
      role: 'patient',
      phone: '+1 (555) 012-4455',
      gender: 'Female',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: pat2UserId,
      name: 'Bob Miller',
      email: 'bob@patient.com',
      password: hash('patient123'),
      role: 'patient',
      phone: '+1 (555) 016-8899',
      gender: 'Male',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],

  doctors: [
    {
      _id: doc1ProfileId,
      user: doc1UserId,
      department: 'Cardiology',
      specialization: 'Consultant Cardiologist',
      experience: 12,
      fees: 150,
      biography: 'Dr. Sarah Connor is a senior specialist in cardiovascular diseases with over 12 years of clinical research and practice.',
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: doc2ProfileId,
      user: doc2UserId,
      department: 'Neurology',
      specialization: 'Neurosurgeon',
      experience: 15,
      fees: 200,
      biography: 'Dr. John Smith specializes in complex brain and spinal cord surgeries, representing leading clinical knowledge in neurology.',
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM'],
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: doc3ProfileId,
      user: doc3UserId,
      department: 'Pediatrics',
      specialization: 'Child Specialist',
      experience: 8,
      fees: 100,
      biography: 'Dr. Emily Davis is dedicated to child healthcare, offering compassionate clinical care for infants, kids, and adolescents.',
      slots: ['10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],

  patients: [
    {
      _id: pat1ProfileId,
      user: pat1UserId,
      dateOfBirth: new Date('1990-05-15'),
      bloodGroup: 'O+',
      address: '123 Health Ave, Boston MA',
      medicalHistory: ['Hypertension', 'Migraine'],
      reports: [
        {
          _id: '65e0r0r0r0r0r0r0r0r00001',
          fileName: 'Blood_Test_Report.pdf',
          filePath: '/uploads/sample-blood-test.pdf',
          uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: pat2ProfileId,
      user: pat2UserId,
      dateOfBirth: new Date('1985-11-20'),
      bloodGroup: 'A-',
      address: '456 Wellness Boulevard, Chicago IL',
      medicalHistory: ['Seasonal Allergies'],
      reports: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],

  appointments: [
    {
      _id: app1Id,
      patient: pat1UserId,
      doctor: doc1ProfileId,
      date: yesterday,
      timeSlot: '10:00 AM',
      status: 'completed',
      reason: 'Regular cardiovascular follow-up. Experiencing mild fatigue.',
      paymentStatus: 'paid',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    {
      _id: app2Id,
      patient: pat1UserId,
      doctor: doc2ProfileId,
      date: tomorrow,
      timeSlot: '02:00 PM',
      status: 'approved',
      reason: 'Frequent migraines and light sensitivity over past week.',
      paymentStatus: 'unpaid',
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      updatedAt: new Date()
    },
    {
      _id: app3Id,
      patient: pat2UserId,
      doctor: doc3ProfileId,
      date: today,
      timeSlot: '11:00 AM',
      status: 'pending',
      reason: 'Child routine wellness checkup and vaccine schedules.',
      paymentStatus: 'unpaid',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      _id: app4Id,
      patient: pat2UserId,
      doctor: doc1ProfileId,
      date: yesterday,
      timeSlot: '03:00 PM',
      status: 'cancelled',
      reason: 'Chest cold and cough.',
      paymentStatus: 'unpaid',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    }
  ],

  prescriptions: [
    {
      _id: '65e0c0c0c0c0c0c0c0c00001',
      appointment: app1Id,
      patient: pat1UserId,
      doctor: doc1ProfileId,
      diagnosis: 'Essential Hypertension with mild fatigue',
      medicines: [
        { name: 'Amlodipine Besylate', dosage: '5mg', frequency: 'Once daily (morning)', duration: '30 days' },
        { name: 'Multivitamin Supplements', dosage: '1 tablet', frequency: 'Once daily (after lunch)', duration: '15 days' }
      ],
      instructions: 'Keep a daily log of blood pressure readings. Drink plenty of water and avoid high sodium intake. Follow up in 4 weeks.',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    }
  ],

  departments: [
    { _id: '1', name: 'Cardiology', description: 'Deals with disorders of the heart and blood vessels.', icon: 'HeartPulse' },
    { _id: '2', name: 'Neurology', description: 'Deals with disorders of the nervous system.', icon: 'Brain' },
    { _id: '3', name: 'Pediatrics', description: 'Deals with medical care of infants, children, and adolescents.', icon: 'Baby' },
    { _id: '4', name: 'Dermatology', description: 'Deals with skin, nails, hair and its diseases.', icon: 'Sparkles' },
    { _id: '5', name: 'General Medicine', description: 'Deals with prevention, diagnosis, and treatment of internal diseases.', icon: 'Activity' }
  ]
};

module.exports = mockDb;
