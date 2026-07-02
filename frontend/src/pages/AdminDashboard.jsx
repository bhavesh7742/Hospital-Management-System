import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  Users,
  Calendar,
  Building,
  DollarSign,
  Plus,
  Trash2,
  Edit,
  Stethoscope,
  TrendingUp,
  Mail,
  Lock,
  Phone,
  User,
  Heart,
  Grid,
  FileText,
  AlertCircle,
  PlusCircle,
  BriefcaseMedical
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import Modal from '../components/Modal';

const AdminDashboard = ({ currentHash }) => {
  const view = currentHash || '#dashboard';

  // State Management
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    statusCounts: { pending: 0, approved: 0, completed: 0, cancelled: 0 },
    departmentDistribution: [],
    recentAppointments: []
  });
  const [doctorsList, setDoctorsList] = useState([]);
  const [patientsList, setPatientsList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Doctor Modal Forms
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctorModalMode, setDoctorModalMode] = useState('add'); // 'add' or 'edit'
  const [activeDoctorId, setActiveDoctorId] = useState(null);
  const [docFormData, setDocFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    gender: 'Male',
    department: 'General Medicine',
    specialization: '',
    experience: '',
    fees: '',
    biography: '',
  });

  // Department Form
  const [deptName, setDeptName] = useState('');
  const [deptDesc, setDeptDesc] = useState('');
  const [deptIcon, setDeptIcon] = useState('Activity');

  // Chart Color Scheme
  const COLORS = ['#0ea5e9', '#6366f1', '#a855f7', '#f43f5e', '#eab308'];

  useEffect(() => {
    fetchDashboardStats();
    fetchDoctors();
    fetchPatients();
    fetchDepartments();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Error fetching admin dashboard statistics:', err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors');
      if (res.data.success) {
        setDoctorsList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await api.get('/admin/patients');
      if (res.data.success) {
        setPatientsList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/admin/departments');
      if (res.data.success) {
        setDepartments(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  // Add Doctor Trigger
  const handleOpenAddDoctor = () => {
    setDoctorModalMode('add');
    setActiveDoctorId(null);
    setDocFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      gender: 'Male',
      department: departments[0]?.name || 'General Medicine',
      specialization: '',
      experience: '',
      fees: '',
      biography: '',
    });
    setShowDoctorModal(true);
  };

  // Edit Doctor Trigger
  const handleOpenEditDoctor = (doc) => {
    setDoctorModalMode('edit');
    setActiveDoctorId(doc._id);
    setDocFormData({
      name: doc.user?.name || '',
      email: doc.user?.email || '',
      password: '', // Leave blank on edit unless modifying
      phone: doc.user?.phone || '',
      gender: doc.user?.gender || 'Male',
      department: doc.department,
      specialization: doc.specialization,
      experience: doc.experience,
      fees: doc.fees,
      biography: doc.biography || '',
    });
    setShowDoctorModal(true);
  };

  // Submit Doctor Creation / Editing
  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (doctorModalMode === 'add') {
        const res = await api.post('/admin/doctors', docFormData);
        if (res.data.success) {
          setMessage({ text: 'Doctor created successfully!', type: 'success' });
          setShowDoctorModal(false);
        }
      } else {
        // Exclude password if left blank in editing
        const editData = { ...docFormData };
        if (!editData.password) {
          delete editData.password;
        }
        const res = await api.put(`/admin/doctors/${activeDoctorId}`, editData);
        if (res.data.success) {
          setMessage({ text: 'Doctor profile updated successfully!', type: 'success' });
          setShowDoctorModal(false);
        }
      }
      fetchDoctors();
      fetchDashboardStats();
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: err.response?.data?.message || 'Error executing action', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Delete Doctor Profile
  const handleDeleteDoctor = async (docId) => {
    if (!window.confirm('Are you sure you want to remove this doctor from the registry?')) return;
    try {
      const res = await api.delete(`/admin/doctors/${docId}`);
      if (res.data.success) {
        setMessage({ text: 'Doctor profile deleted successfully.', type: 'success' });
        fetchDoctors();
        fetchDashboardStats();
        setTimeout(() => setMessage({ text: '', type: '' }), 3500);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Error deleting doctor record.', type: 'error' });
    }
  };

  // Create Department
  const handleAddDepartment = async (e) => {
    e.preventDefault();
    if (!deptName) return;

    setLoading(true);
    try {
      const res = await api.post('/admin/departments', {
        name: deptName,
        description: deptDesc,
        icon: deptIcon
      });
      if (res.data.success) {
        setMessage({ text: 'Department added successfully!', type: 'success' });
        setDeptName('');
        setDeptDesc('');
        setDeptIcon('Activity');
        fetchDepartments();
        fetchDashboardStats();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: err.response?.data?.message || 'Failed to add department.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Delete Department
  const handleDeleteDepartment = async (deptId) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      const res = await api.delete(`/admin/departments/${deptId}`);
      if (res.data.success) {
        setMessage({ text: 'Department deleted successfully.', type: 'success' });
        fetchDepartments();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to delete department.', type: 'error' });
    }
  };

  // Format status count data for Recharts BarChart
  const statusData = [
    { name: 'Pending', count: stats.statusCounts.pending, color: '#f59e0b' },
    { name: 'Approved', count: stats.statusCounts.approved, color: '#10b981' },
    { name: 'Completed', count: stats.statusCounts.completed, color: '#3b82f6' },
    { name: 'Cancelled', count: stats.statusCounts.cancelled, color: '#ef4444' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Messages banner */}
      {message.text && (
        <div className={`p-4 border rounded-2xl flex items-start space-x-3 text-sm font-medium ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400'
            : 'bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-400'
        }`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* RENDER VIEW: #dashboard */}
      {view === '#dashboard' && (
        <div className="space-y-6">
          {/* Stats Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Patients</span>
                <h4 className="text-xl font-bold dark:text-white">{stats.totalPatients}</h4>
              </div>
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Doctors</span>
                <h4 className="text-xl font-bold dark:text-white">{stats.totalDoctors}</h4>
              </div>
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Consultations</span>
                <h4 className="text-xl font-bold dark:text-white">{stats.totalAppointments}</h4>
              </div>
              <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Hospital Revenue</span>
                <h4 className="text-xl font-bold dark:text-white text-emerald-600 dark:text-emerald-400">${stats.totalRevenue}</h4>
              </div>
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart: Department Distribution */}
            <div className="glass-card p-6 border-slate-200/50">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-5">
                Doctors Department Distribution
              </h3>
              <div className="h-64 flex items-center justify-center">
                {stats.departmentDistribution.length === 0 ? (
                  <div className="text-slate-400 font-medium text-xs">No doctor distribution data</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.departmentDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.departmentDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Bar Chart: Appointment status counts */}
            <div className="glass-card p-6 border-slate-200/50">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-5">
                Appointments Status Counts
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Appointments table */}
          <div className="glass-card p-6 border-slate-200/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
              Recent Consultations Registered
            </h3>
            <div className="overflow-x-auto">
              {stats.recentAppointments.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No appointments registered yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Patient</th>
                      <th className="pb-3 font-semibold">Physician</th>
                      <th className="pb-3 font-semibold">Scheduled Date</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {stats.recentAppointments.map((appt) => (
                      <tr key={appt._id} className="text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold">{appt.patient?.name || 'Patient'}</td>
                        <td className="py-3">
                          Dr. {appt.doctor?.user?.name || 'Physician'}
                          <span className="block text-[9px] text-slate-400">{appt.doctor?.department}</span>
                        </td>
                        <td className="py-3">
                          <span className="font-bold block">{appt.date}</span>
                          <span className="text-[9px] text-slate-400">{appt.timeSlot}</span>
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            appt.status === 'completed'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-400'
                              : appt.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                              : appt.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}>
                            {appt.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            appt.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {appt.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: #manage-doctors */}
      {view === '#manage-doctors' && (
        <div className="glass-card p-6 border-slate-200/50">
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Active Medical Practitioners
            </h3>
            <button
              onClick={handleOpenAddDoctor}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 focus:outline-none"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register Doctor</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            {doctorsList.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No active doctors found. Register doctors to populate list.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Doctor Name</th>
                    <th className="pb-3 font-semibold">Department</th>
                    <th className="pb-3 font-semibold">Specialty</th>
                    <th className="pb-3 font-semibold">Consultation Fee</th>
                    <th className="pb-3 font-semibold">Experience</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                  {doctorsList.map((doc) => (
                    <tr key={doc._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-4 font-bold flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center">
                          {doc.user?.name ? doc.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'DR'}
                        </div>
                        <div>
                          <span>Dr. {doc.user?.name || 'Physician'}</span>
                          <span className="block text-[9px] text-slate-400 font-normal">{doc.user?.email}</span>
                        </div>
                      </td>
                      <td className="py-4 font-semibold text-slate-800 dark:text-slate-200">{doc.department}</td>
                      <td className="py-4 text-slate-600 dark:text-slate-400">{doc.specialization}</td>
                      <td className="py-4 font-bold text-slate-900 dark:text-white">${doc.fees} USD</td>
                      <td className="py-4">{doc.experience} Years</td>
                      <td className="py-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEditDoctor(doc)}
                          className="p-1.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded"
                          title="Edit Profile"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doc._id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                          title="Remove Doctor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* RENDER VIEW: #manage-patients */}
      {view === '#manage-patients' && (
        <div className="glass-card p-6 border-slate-200/50">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5 pb-3 border-b">
            Registered Patients Registry
          </h3>

          <div className="overflow-x-auto">
            {patientsList.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No registered patients found.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Patient Name</th>
                    <th className="pb-3 font-semibold">Email</th>
                    <th className="pb-3 font-semibold">Phone</th>
                    <th className="pb-3 font-semibold">Gender</th>
                    <th className="pb-3 font-semibold">Blood Group</th>
                    <th className="pb-3 font-semibold text-right">Registered Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                  {patientsList.map((pat) => (
                    <tr key={pat._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-4 font-bold flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center">
                          {pat.user?.name ? pat.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'PT'}
                        </div>
                        <span>{pat.user?.name || 'Patient'}</span>
                      </td>
                      <td className="py-4">{pat.user?.email}</td>
                      <td className="py-4 font-semibold">{pat.user?.phone || 'N/A'}</td>
                      <td className="py-4">{pat.user?.gender || 'N/A'}</td>
                      <td className="py-4 font-bold text-rose-500">{pat.bloodGroup || 'N/A'}</td>
                      <td className="py-4 text-right text-slate-500 max-w-xs truncate">{pat.address || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* RENDER VIEW: #manage-departments */}
      {view === '#manage-departments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Department form */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-1 h-fit">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-5 flex items-center space-x-2">
              <Building className="w-5 h-5 text-primary-600" />
              <span>Create Department</span>
            </h3>

            <form onSubmit={handleAddDepartment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Cardiology, Pediatrics"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  placeholder="Brief scope of division..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Lucide Symbol Icon
                </label>
                <select
                  value={deptIcon}
                  onChange={(e) => setDeptIcon(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="HeartPulse">HeartPulse</option>
                  <option value="Brain">Brain</option>
                  <option value="Baby">Baby</option>
                  <option value="Sparkles">Sparkles</option>
                  <option value="Activity">Activity</option>
                  <option value="Stethoscope">Stethoscope</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md focus:outline-none disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Add Department'}
              </button>
            </form>
          </div>

          {/* List of departments */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5">
              Configured Clinical Divisions
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {departments.map((dept) => (
                <div key={dept._id} className="p-4 bg-slate-50 dark:bg-slate-950 border rounded-2xl flex items-start justify-between">
                  <div className="flex space-x-3">
                    <div className="w-9 h-9 bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center flex-shrink-0">
                      <BriefcaseMedical className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{dept.name}</h4>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-semibold mt-0.5">{dept.description || 'No description provided'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteDepartment(dept._id)}
                    className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 rounded-lg"
                    title="Delete Department"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Register/Edit Doctor Dialog Modal */}
      {showDoctorModal && (
        <Modal
          isOpen={showDoctorModal}
          onClose={() => setShowDoctorModal(false)}
          title={doctorModalMode === 'add' ? 'Register New Doctor Account' : 'Edit Doctor Profile Credentials'}
        >
          <form onSubmit={handleSaveDoctor} className="space-y-4 text-xs font-medium">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Doctor Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={docFormData.name}
                  onChange={(e) => setDocFormData({ ...docFormData, name: e.target.value })}
                  placeholder="e.g. Dr. Sarah Connor"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Doctor Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  disabled={doctorModalMode === 'edit'}
                  value={docFormData.email}
                  onChange={(e) => setDocFormData({ ...docFormData, email: e.target.value })}
                  placeholder="sarah@hospital.com"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none disabled:opacity-50 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Password {doctorModalMode === 'add' ? <span className="text-rose-500">*</span> : '(leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  required={doctorModalMode === 'add'}
                  value={docFormData.password}
                  onChange={(e) => setDocFormData({ ...docFormData, password: e.target.value })}
                  placeholder="Secret password"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={docFormData.phone}
                  onChange={(e) => setDocFormData({ ...docFormData, phone: e.target.value })}
                  placeholder="+1 (555) 012-3456"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Associated Department
                </label>
                <select
                  value={docFormData.department}
                  onChange={(e) => setDocFormData({ ...docFormData, department: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                >
                  {departments.map(d => (
                    <option key={d._id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Specialization Title
                </label>
                <input
                  type="text"
                  required
                  value={docFormData.specialization}
                  onChange={(e) => setDocFormData({ ...docFormData, specialization: e.target.value })}
                  placeholder="e.g. Neurosurgeon"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Consultation Fees ($)
                </label>
                <input
                  type="number"
                  required
                  value={docFormData.fees}
                  onChange={(e) => setDocFormData({ ...docFormData, fees: e.target.value })}
                  placeholder="e.g. 150"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Experience in Years
                </label>
                <input
                  type="number"
                  required
                  value={docFormData.experience}
                  onChange={(e) => setDocFormData({ ...docFormData, experience: e.target.value })}
                  placeholder="e.g. 10"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Gender Identity
                </label>
                <select
                  value={docFormData.gender}
                  onChange={(e) => setDocFormData({ ...docFormData, gender: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Biography / Professional Summary
              </label>
              <textarea
                rows="2"
                value={docFormData.biography}
                onChange={(e) => setDocFormData({ ...docFormData, biography: e.target.value })}
                placeholder="Brief professional profile..."
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold focus:outline-none dark:text-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Doctor'}
            </button>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default AdminDashboard;
