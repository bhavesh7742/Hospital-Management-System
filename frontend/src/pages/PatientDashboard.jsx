import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Calendar,
  FileText,
  FolderHeart,
  User,
  Phone,
  MapPin,
  Heart,
  Activity,
  Plus,
  Trash2,
  Upload,
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  Printer,
  DollarSign,
  BriefcaseMedical
} from 'lucide-react';

const PatientDashboard = ({ currentHash }) => {
  const { user, updateLocalUser } = useAuth();
  
  // Navigation mapping
  const view = currentHash || '#dashboard';

  // State Management
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Booking Form State
  const [bookingDept, setBookingDept] = useState('');
  const [bookingDoc, setBookingDoc] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSlot, setBookingSlot] = useState('');
  const [bookingReason, setBookingReason] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    phone: user?.phone || '',
    gender: user?.gender || 'Male',
    dateOfBirth: user?.profileDetails?.dateOfBirth ? new Date(user.profileDetails.dateOfBirth).toISOString().split('T')[0] : '',
    bloodGroup: user?.profileDetails?.bloodGroup || 'O+',
    address: user?.profileDetails?.address || '',
    medicalHistory: user?.profileDetails?.medicalHistory || []
  });
  const [newHistoryItem, setNewHistoryItem] = useState('');

  // Report Upload State
  const [reportFile, setReportFile] = useState(null);
  const [uploadingReport, setUploadingReport] = useState(false);

  // Active prescription modal details
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  // Load patient data on mount
  useEffect(() => {
    fetchAppointments();
    fetchPrescriptions();
    fetchDepartments();
    fetchReports();
  }, []);

  // Fetch appointments
  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  };

  // Fetch prescriptions
  const fetchPrescriptions = async () => {
    try {
      const res = await api.get('/appointments/prescriptions');
      if (res.data.success) {
        setPrescriptions(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
    }
  };

  // Fetch departments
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

  // Fetch reports
  const fetchReports = async () => {
    try {
      const res = await api.get('/appointments/reports');
      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    }
  };

  // Fetch doctors by selected department
  useEffect(() => {
    if (!bookingDept) {
      setDoctors([]);
      return;
    }

    const fetchDoctors = async () => {
      try {
        const res = await api.get(`/doctors?department=${bookingDept}`);
        if (res.data.success) {
          setDoctors(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching doctors:', err);
      }
    };
    fetchDoctors();
    setBookingDoc('');
  }, [bookingDept]);

  // Update available slots when doctor is selected
  useEffect(() => {
    if (!bookingDoc) {
      setAvailableSlots([]);
      return;
    }
    const doc = doctors.find(d => d._id === bookingDoc);
    if (doc) {
      setAvailableSlots(doc.slots || []);
    } else {
      setAvailableSlots([]);
    }
    setBookingSlot('');
  }, [bookingDoc, doctors]);

  // Book appointment handler
  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!bookingDoc || !bookingDate || !bookingSlot || !bookingReason) {
      setMessage({ text: 'Please fill in all booking fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/appointments/book', {
        doctorId: bookingDoc,
        date: bookingDate,
        timeSlot: bookingSlot,
        reason: bookingReason
      });

      if (res.data.success) {
        setMessage({ text: 'Appointment booked successfully! Waiting for doctor approval.', type: 'success' });
        // Reset form
        setBookingDept('');
        setBookingDoc('');
        setBookingDate('');
        setBookingSlot('');
        setBookingReason('');
        // Refresh appointments list
        fetchAppointments();
        // Go back to list hash
        setTimeout(() => {
          setMessage({ text: '', type: '' });
        }, 4000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: err.response?.data?.message || 'Booking failed, please try another slot/date.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Cancel appointment handler
  const handleCancelAppointment = async (apptId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const res = await api.put(`/appointments/${apptId}/status`, { status: 'cancelled' });
      if (res.data.success) {
        fetchAppointments();
        setMessage({ text: 'Appointment cancelled successfully.', type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to cancel appointment', type: 'error' });
    }
  };

  // Mock payment handler
  const handlePayment = async (apptId) => {
    setLoading(true);
    try {
      // Simulate gateway delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      const res = await api.put(`/appointments/${apptId}/payment`, { paymentStatus: 'paid' });
      if (res.data.success) {
        fetchAppointments();
        setMessage({ text: 'Payment completed successfully! Transaction ID: TXN-' + Math.floor(Math.random() * 10000000), type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 4000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Payment processing failed.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Profile update handler
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        updateLocalUser(res.data.data);
        setMessage({ text: 'Profile updated successfully!', type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to update profile info.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const addMedicalHistoryTag = () => {
    if (!newHistoryItem.trim()) return;
    if (profileData.medicalHistory.includes(newHistoryItem.trim())) {
      setNewHistoryItem('');
      return;
    }
    setProfileData(prev => ({
      ...prev,
      medicalHistory: [...prev.medicalHistory, newHistoryItem.trim()]
    }));
    setNewHistoryItem('');
  };

  const removeMedicalHistoryTag = (tag) => {
    setProfileData(prev => ({
      ...prev,
      medicalHistory: prev.medicalHistory.filter(t => t !== tag)
    }));
  };

  // Report upload handler
  const handleReportUpload = async (e) => {
    e.preventDefault();
    if (!reportFile) {
      setMessage({ text: 'Please select a PDF or image file first', type: 'error' });
      return;
    }

    setUploadingReport(true);
    const formData = new FormData();
    formData.append('report', reportFile);

    try {
      const res = await api.post('/appointments/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        setMessage({ text: 'Medical report uploaded successfully!', type: 'success' });
        setReportFile(null);
        // Clear input element
        document.getElementById('report-file-input').value = '';
        fetchReports();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: err.response?.data?.message || 'Report upload failed.', type: 'error' });
    } finally {
      setUploadingReport(false);
    }
  };

  // Print prescription mock
  const printPrescription = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Alert banner */}
      {message.text && (
        <div className={`p-4 border rounded-2xl flex items-start space-x-3 text-sm font-medium ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400'
            : 'bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* RENDER VIEW: #dashboard */}
      {view === '#dashboard' && (
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-r from-primary-600 to-indigo-600 border-none text-white rounded-3xl relative overflow-hidden shadow-lg shadow-primary-500/10">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative z-10 max-w-xl space-y-2">
              <span className="bg-white/20 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full backdrop-blur-md">
                Patient Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hello, {user.name}!
              </h2>
              <p className="text-sm text-primary-100 leading-relaxed font-medium">
                Book and manage appointments, check clinical prescriptions written by your physician, and organize medical reports easily from your home.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => window.location.hash = '#appointments'}
                  className="px-5 py-2.5 bg-white text-primary-600 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all shadow-md shadow-slate-900/5 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Book Appointment Now</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="glass-card p-6 flex items-center justify-between border-slate-200/50">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Appointments</p>
                <h4 className="text-2xl font-bold dark:text-white">{appointments.length} Total</h4>
              </div>
              <div className="w-10 h-10 bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-6 flex items-center justify-between border-slate-200/50">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Prescriptions</p>
                <h4 className="text-2xl font-bold dark:text-white">{prescriptions.length} Issued</h4>
              </div>
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-6 flex items-center justify-between border-slate-200/50">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Medical Records</p>
                <h4 className="text-2xl font-bold dark:text-white">{reports.length} Reports</h4>
              </div>
              <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center">
                <FolderHeart className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Upcoming Appointments preview */}
          <div className="glass-card p-6 border-slate-200/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              Upcoming Booked Consultations
            </h3>
            <div className="overflow-x-auto">
              {appointments.filter(a => a.status === 'pending' || a.status === 'approved').length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-sm font-medium">
                  No upcoming appointments scheduled.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Doctor</th>
                      <th className="pb-3 font-semibold">Date & Time</th>
                      <th className="pb-3 font-semibold">Reason</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {appointments
                      .filter(a => a.status === 'pending' || a.status === 'approved')
                      .map((appt) => (
                        <tr key={appt._id} className="text-slate-700 dark:text-slate-300">
                          <td className="py-3 font-bold">
                            {appt.doctor?.user?.name || 'Doctor'}
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {appt.doctor?.department} ({appt.doctor?.specialization})
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="block font-bold">{appt.date}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{appt.timeSlot}</span>
                          </td>
                          <td className="py-3 max-w-xs truncate">{appt.reason}</td>
                          <td className="py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              appt.status === 'approved' 
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                            }`}>
                              {appt.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => handleCancelAppointment(appt._id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                              title="Cancel Appointment"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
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

      {/* RENDER VIEW: #appointments */}
      {view === '#appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Booking Form panel */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-1 h-fit">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-5 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              <span>Book Appointment</span>
            </h3>

            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Department
                </label>
                <select
                  value={bookingDept}
                  onChange={(e) => setBookingDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="">Choose department...</option>
                  {departments.map(d => (
                    <option key={d._id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Practitioner (Doctor)
                </label>
                <select
                  value={bookingDoc}
                  disabled={!bookingDept}
                  onChange={(e) => setBookingDoc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 dark:text-white"
                >
                  <option value="">Choose doctor...</option>
                  {doctors.map(d => (
                    <option key={d._id} value={d._id}>Dr. {d.user?.name} (Fees: ${d.fees})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Preferred Date
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Available Slots
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.length === 0 ? (
                    <div className="col-span-3 text-center py-2 text-[10px] text-slate-400 font-semibold bg-slate-50 dark:bg-slate-950 rounded-xl">
                      {!bookingDoc ? 'Choose doctor to view slots' : 'No available slots'}
                    </div>
                  ) : (
                    availableSlots.map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setBookingSlot(slot)}
                        className={`py-2 px-1 text-[10px] font-bold rounded-lg border transition-all truncate text-center ${
                          bookingSlot === slot
                            ? 'bg-primary-600 border-primary-600 text-white shadow-sm shadow-primary-500/20'
                            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {slot}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Reason for Consultation
                </label>
                <textarea
                  rows="2"
                  value={bookingReason}
                  onChange={(e) => setBookingReason(e.target.value)}
                  placeholder="e.g. Regular heart checkup, cough..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !bookingSlot}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/10 focus:outline-none disabled:opacity-50"
              >
                {loading ? 'Processing Booking...' : 'Request Slot'}
              </button>
            </form>
          </div>

          {/* Bookings history table */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5">
              Consultation & Payment Records
            </h3>

            <div className="overflow-x-auto">
              {appointments.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm font-medium">
                  No appointments booked yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Doctor</th>
                      <th className="pb-3 font-semibold">Scheduled</th>
                      <th className="pb-3 font-semibold">Fees</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Payment</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {appointments.map((appt) => (
                      <tr key={appt._id} className="text-slate-700 dark:text-slate-300">
                        <td className="py-3.5 font-bold">
                          Dr. {appt.doctor?.user?.name || 'Doctor'}
                          <span className="block text-[10px] text-slate-400 font-normal">
                            {appt.doctor?.department}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span className="font-bold block">{appt.date}</span>
                          <span className="text-[10px] text-slate-400">{appt.timeSlot}</span>
                        </td>
                        <td className="py-3.5 font-semibold text-slate-900 dark:text-white">
                          ${appt.doctor?.fees || 0}
                        </td>
                        <td className="py-3.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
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
                        <td className="py-3.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            appt.paymentStatus === 'paid' 
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' 
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}>
                            {appt.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          {appt.paymentStatus === 'unpaid' && appt.status !== 'cancelled' ? (
                            <button
                              onClick={() => handlePayment(appt._id)}
                              disabled={loading}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-sm shadow-emerald-500/10 inline-flex items-center space-x-1"
                            >
                              <DollarSign className="w-3 h-3" />
                              <span>Pay Now</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-semibold">Processed</span>
                          )}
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

      {/* RENDER VIEW: #prescriptions */}
      {view === '#prescriptions' && (
        <div className="space-y-6">
          <div className="glass-card p-6 border-slate-200/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5">
              Doctors Written Prescriptions
            </h3>

            {prescriptions.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm font-medium">
                No prescriptions records found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {prescriptions.map((pres) => (
                  <div key={pres._id} className="glass-card p-5 border-slate-200/50 hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Prescription #{pres._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(pres.date).toLocaleDateString()}</span>
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        Physician: Dr. {pres.doctor?.user?.name || 'Physician'}
                      </h4>
                      <p className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold mb-3">
                        Specialty: {pres.doctor?.department} ({pres.doctor?.specialization})
                      </p>
                      
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Diagnosis</span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/40">
                          {pres.diagnosis}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/60 flex justify-end">
                      <button
                        onClick={() => setSelectedPrescription(pres)}
                        className="px-3.5 py-2 bg-primary-50 hover:bg-primary-100 dark:bg-primary-950/30 dark:hover:bg-primary-950/60 text-primary-600 dark:text-primary-400 rounded-xl text-xs font-bold transition-all inline-flex items-center space-x-1.5"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print & Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prescription Print Modal */}
          {selectedPrescription && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
              <div onClick={() => setSelectedPrescription(null)} className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" />
              
              <div className="relative bg-white text-slate-900 border rounded-2xl w-full max-w-2xl shadow-2xl p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto print:shadow-none print:border-none print:p-0">
                {/* Print action header */}
                <div className="flex items-center justify-between pb-4 border-b print:hidden">
                  <h3 className="font-bold text-slate-900">HopeCare Prescriptions Invoice</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={printPrescription}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 transition-colors inline-flex items-center space-x-1"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Document</span>
                    </button>
                    <button
                      onClick={() => setSelectedPrescription(null)}
                      className="px-4 py-2 border rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>

                {/* Main print template */}
                <div className="space-y-6">
                  {/* Brand and doctor section */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold">
                          H
                        </div>
                        <span className="text-xl font-black text-slate-900">HopeCare Hospital</span>
                      </div>
                      <p className="text-xs text-slate-400">123 Health Boulevard, Wellness Circle, NY</p>
                      <p className="text-xs text-slate-400">Phone: +1 (555) 019-2834 | contact@hopecare.com</p>
                    </div>
                    <div className="text-right">
                      <h4 className="text-md font-bold text-slate-950">Rx PRESCRIPTION</h4>
                      <p className="text-xs font-bold text-slate-500 mt-1">
                        No: HMS-{selectedPrescription._id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-xs text-slate-400">Date: {new Date(selectedPrescription.date).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <hr className="border-slate-200" />

                  {/* Patient Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Patient Details</span>
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-600">Gender: {user.gender || 'N/A'}</p>
                      <p className="text-xs text-slate-600">Blood Group: {user.profileDetails?.bloodGroup || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Issued By</span>
                      <p className="text-sm font-bold text-slate-900">Dr. {selectedPrescription.doctor?.user?.name || 'Physician'}</p>
                      <p className="text-xs text-slate-600">Department: {selectedPrescription.doctor?.department}</p>
                      <p className="text-xs text-slate-600">Specialty: {selectedPrescription.doctor?.specialization}</p>
                    </div>
                  </div>

                  <hr className="border-slate-200" />

                  {/* Diagnosis */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Diagnosis</span>
                    <p className="text-xs font-bold text-slate-800 bg-slate-50 p-3 rounded-lg border">
                      {selectedPrescription.diagnosis}
                    </p>
                  </div>

                  {/* Medicines table */}
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Prescribed Medicines</span>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 border-b">
                          <th className="p-2.5 font-bold">Medicine Name</th>
                          <th className="p-2.5 font-bold">Dosage</th>
                          <th className="p-2.5 font-bold">Frequency</th>
                          <th className="p-2.5 font-bold">Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedPrescription.medicines.map((med, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2.5 font-bold text-slate-900">{med.name}</td>
                            <td className="p-2.5 text-slate-600">{med.dosage}</td>
                            <td className="p-2.5 text-slate-600">{med.frequency}</td>
                            <td className="p-2.5 text-slate-600">{med.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Instructions */}
                  {selectedPrescription.instructions && (
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Additional Instructions</span>
                      <p className="text-xs text-slate-600 leading-relaxed p-3 bg-slate-50 rounded-lg border">
                        {selectedPrescription.instructions}
                      </p>
                    </div>
                  )}

                  {/* Signature */}
                  <div className="pt-10 flex justify-between items-end">
                    <div className="text-[10px] text-slate-400 font-semibold">
                      This is a computer generated medical record. No physical signature required.
                    </div>
                    <div className="text-center space-y-1">
                      <div className="w-40 border-b border-slate-400 mx-auto" />
                      <p className="text-[10px] text-slate-500 font-bold">Dr. {selectedPrescription.doctor?.user?.name || 'Physician'}</p>
                      <p className="text-[9px] text-slate-400">Authorized Clinician</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RENDER VIEW: #reports */}
      {view === '#reports' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload panel */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-1 h-fit">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-5 flex items-center space-x-2">
              <Upload className="w-5 h-5 text-primary-600" />
              <span>Upload Medical Report</span>
            </h3>

            <form onSubmit={handleReportUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center hover:border-primary-500 dark:hover:border-primary-500 transition-colors relative">
                <input
                  id="report-file-input"
                  type="file"
                  onChange={(e) => setReportFile(e.target.files[0])}
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2">
                  <div className="w-10 h-10 bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mx-auto">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {reportFile ? reportFile.name : 'Select clinical document'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">
                      Support PDF, PNG, JPG up to 5MB
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploadingReport || !reportFile}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/10 focus:outline-none disabled:opacity-50"
              >
                {uploadingReport ? 'Uploading Report...' : 'Upload Document'}
              </button>
            </form>
          </div>

          {/* List of uploaded reports */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5">
              Uploaded Records & Laboratory Tests
            </h3>

            <div className="overflow-x-auto">
              {reports.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm font-medium">
                  No medical reports uploaded yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Report Name</th>
                      <th className="pb-3 font-semibold">Uploaded Date</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {reports.map((rep) => (
                      <tr key={rep._id} className="text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold flex items-center space-x-2">
                          <BriefcaseMedical className="w-4 h-4 text-primary-500" />
                          <span>{rep.fileName}</span>
                        </td>
                        <td className="py-3">{new Date(rep.uploadedAt).toLocaleString()}</td>
                        <td className="py-3 text-right">
                          <a
                            href={`http://localhost:5000${rep.filePath}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 px-3 py-1.5 bg-primary-50 dark:bg-primary-950/20 hover:bg-primary-100 dark:hover:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-lg text-[10px] font-bold transition-all"
                            title="Download Report"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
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

      {/* RENDER VIEW: #profile */}
      {view === '#profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile form */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-5 flex items-center space-x-2">
              <User className="w-5 h-5 text-primary-600" />
              <span>Update Profile Records</span>
            </h3>

            <form onSubmit={handleProfileUpdate} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Gender Identity
                  </label>
                  <select
                    value={profileData.gender}
                    onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={profileData.dateOfBirth}
                    onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Blood Group
                  </label>
                  <select
                    value={profileData.bloodGroup}
                    onChange={(e) => setProfileData({ ...profileData, bloodGroup: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Home Address
                </label>
                <textarea
                  rows="2"
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  placeholder="123 Health Ave, City..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/10 focus:outline-none disabled:opacity-50"
              >
                {loading ? 'Saving Profile...' : 'Save Profile Details'}
              </button>
            </form>
          </div>

          {/* Medical History Tags panel */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-1 h-fit">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-4 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-rose-500" />
              <span>Medical History</span>
            </h3>

            <div className="space-y-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newHistoryItem}
                  onChange={(e) => setNewHistoryItem(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addMedicalHistoryTag()}
                  placeholder="Add illness, allergy..."
                  className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
                <button
                  type="button"
                  onClick={addMedicalHistoryTag}
                  className="p-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-sm focus:outline-none"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {profileData.medicalHistory.length === 0 ? (
                  <span className="text-[10px] text-slate-400 font-semibold italic">No past conditions reported</span>
                ) : (
                  profileData.medicalHistory.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-full text-[10px] font-bold border border-rose-100/50 dark:border-rose-900/30"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeMedicalHistoryTag(item)}
                        className="text-rose-400 hover:text-rose-600 transition-colors focus:outline-none"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
