import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Calendar,
  FileText,
  Users,
  Check,
  X,
  Plus,
  Trash2,
  Activity,
  DollarSign,
  TrendingUp,
  Clock,
  Search,
  User,
  Heart,
  Download
} from 'lucide-react';
import Modal from '../components/Modal';

const DoctorDashboard = ({ currentHash }) => {
  const { user } = useAuth();
  const view = currentHash || '#dashboard';

  // State Management
  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    uniquePatients: 0,
    totalEarnings: 0
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [patientRecords, setPatientRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Slots State
  const [standardSlots, setStandardSlots] = useState([
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ]);
  const [selectedSlots, setSelectedSlots] = useState([]);

  // Prescription Modal Form State
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [activeAppointmentId, setActiveAppointmentId] = useState(null);
  const [activePatientName, setActivePatientName] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
  const [instructions, setInstructions] = useState('');

  // Expanded patient details modal
  const [selectedPatientDetails, setSelectedPatientDetails] = useState(null);
  const [patientReports, setPatientReports] = useState([]);

  // Fetch Dashboard Stats & Slots
  useEffect(() => {
    fetchDashboardStats();
    fetchAppointments();
    fetchPatientRecords();
    fetchDoctorSlots();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/doctors/dashboard');
      if (res.data.success) {
        setStats(res.data.stats);
        setTodayAppointments(res.data.todayAppointments);
      }
    } catch (err) {
      console.error('Error fetching doctor stats:', err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      if (res.data.success) {
        setAllAppointments(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching all appointments:', err);
    }
  };

  const fetchPatientRecords = async () => {
    try {
      const res = await api.get('/doctors/patients');
      if (res.data.success) {
        setPatientRecords(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching patient records:', err);
    }
  };

  const fetchDoctorSlots = async () => {
    try {
      const res = await api.get(`/doctors/${user._id}`);
      if (res.data.success) {
        setSelectedSlots(res.data.data.slots || []);
      }
    } catch (err) {
      console.error('Error fetching doctor profile for slots:', err);
    }
  };

  // Change Appointment status (approve, cancel)
  const handleUpdateStatus = async (apptId, status) => {
    try {
      const res = await api.put(`/appointments/${apptId}/status`, { status });
      if (res.data.success) {
        setMessage({ text: `Appointment status updated to ${status}.`, type: 'success' });
        fetchDashboardStats();
        fetchAppointments();
        fetchPatientRecords();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Status update failed.', type: 'error' });
    }
  };

  // Trigger writing prescription
  const triggerPrescriptionModal = (apptId, patientName) => {
    setActiveAppointmentId(apptId);
    setActivePatientName(patientName);
    setDiagnosis('');
    setMedicines([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
    setInstructions('');
    setShowPrescriptionModal(true);
  };

  // Medicine inputs change handlers
  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
  };

  const removeMedicineRow = (index) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, idx) => idx !== index));
  };

  // Submit Prescription Handler
  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!diagnosis || medicines.some(m => !m.name || !m.dosage)) {
      setMessage({ text: 'Please fill diagnosis and medicine names', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/appointments/${activeAppointmentId}/prescription`, {
        diagnosis,
        medicines,
        instructions
      });

      if (res.data.success) {
        setShowPrescriptionModal(false);
        setMessage({ text: 'Prescription written and consultation completed!', type: 'success' });
        fetchDashboardStats();
        fetchAppointments();
        fetchPatientRecords();
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to save prescription.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Update schedule slots
  const handleToggleSlotAvailability = (slot) => {
    if (selectedSlots.includes(slot)) {
      setSelectedSlots(selectedSlots.filter(s => s !== slot));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  const handleSaveSlots = async () => {
    setLoading(true);
    try {
      const res = await api.put('/doctors/slots', { slots: selectedSlots });
      if (res.data.success) {
        setMessage({ text: 'Weekly availability slots updated!', type: 'success' });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: 'Failed to update schedule slots.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // View patient health reports
  const viewPatientDetails = async (patRecord) => {
    setSelectedPatientDetails(patRecord);
    try {
      const res = await api.get(`/appointments/reports?patientUserId=${patRecord._id}`);
      if (res.data.success) {
        setPatientReports(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching patient reports:', err);
    }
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
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{message.text}</span>
        </div>
      )}

      {/* RENDER VIEW: #dashboard */}
      {view === '#dashboard' && (
        <div className="space-y-6">
          <div className="glass-card p-6 bg-gradient-to-r from-primary-600 to-sky-600 border-none text-white rounded-3xl relative overflow-hidden shadow-lg shadow-primary-500/10">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative z-10 max-w-xl space-y-2">
              <span className="bg-white/20 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full backdrop-blur-md">
                Physician Portal
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome, {user.name}
              </h2>
              <p className="text-sm text-primary-100 leading-relaxed font-medium">
                Review and approve appointments request, configure availability schedules, write prescriptions, and review historical medical records of patients.
              </p>
            </div>
          </div>

          {/* Stats indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Appointments</p>
                <h4 className="text-xl font-bold dark:text-white">{stats.totalAppointments}</h4>
              </div>
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Pending</p>
                <h4 className="text-xl font-bold dark:text-white text-amber-600 dark:text-amber-400">{stats.pendingAppointments}</h4>
              </div>
              <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Patients Treated</p>
                <h4 className="text-xl font-bold dark:text-white">{stats.uniquePatients}</h4>
              </div>
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-5 border-slate-200/50 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Consultation Earnings</p>
                <h4 className="text-xl font-bold dark:text-white text-emerald-600 dark:text-emerald-400">${stats.totalEarnings}</h4>
              </div>
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Today's Appointments table */}
          <div className="glass-card p-6 border-slate-200/50">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              Today's Consultation Schedule
            </h3>
            <div className="overflow-x-auto">
              {todayAppointments.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-sm font-medium">
                  No appointments scheduled for today.
                </div>
              ) : (
                <table className="w-full text-left text-xs font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Patient</th>
                      <th className="pb-3 font-semibold">Time slot</th>
                      <th className="pb-3 font-semibold">Reason for visit</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {todayAppointments.map((appt) => (
                      <tr key={appt._id} className="text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-bold">{appt.patient?.name || 'Patient'}</td>
                        <td className="py-3 font-semibold">{appt.timeSlot}</td>
                        <td className="py-3 max-w-xs truncate">{appt.reason}</td>
                        <td className="py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            appt.status === 'approved' 
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                              : appt.status === 'completed'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-400'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}>
                            {appt.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-1">
                          {appt.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(appt._id, 'approved')}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded"
                                title="Approve Appointment"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(appt._id, 'cancelled')}
                                className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                                title="Reject Appointment"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {appt.status === 'approved' && (
                            <button
                              onClick={() => triggerPrescriptionModal(appt._id, appt.patient?.name)}
                              className="px-2.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-sm"
                            >
                              Prescribe & Complete
                            </button>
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

      {/* RENDER VIEW: #appointments */}
      {view === '#appointments' && (
        <div className="glass-card p-6 border-slate-200/50">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-5">
            Full Appointments History & Schedule
          </h3>

          <div className="overflow-x-auto">
            {allAppointments.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm font-medium">
                No appointment history records found.
              </div>
            ) : (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Patient</th>
                    <th className="pb-3 font-semibold">Date & Time</th>
                    <th className="pb-3 font-semibold">Consultation Reason</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Payment</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                  {allAppointments.map((appt) => (
                    <tr key={appt._id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3.5 font-bold">
                        {appt.patient?.name || 'Patient'}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {appt.patient?.phone || 'No phone'}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span className="font-bold block">{appt.date}</span>
                        <span className="text-[10px] text-slate-400">{appt.timeSlot}</span>
                      </td>
                      <td className="py-3.5 max-w-xs truncate">{appt.reason}</td>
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
                      <td className="py-3.5 text-right space-x-1">
                        {appt.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(appt._id, 'approved')}
                              className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-[10px] font-bold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(appt._id, 'cancelled')}
                              className="px-2 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded text-[10px] font-bold"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {appt.status === 'approved' && (
                          <button
                            onClick={() => triggerPrescriptionModal(appt._id, appt.patient?.name)}
                            className="px-2 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded text-[10px] font-bold"
                          >
                            Diagnose
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* RENDER VIEW: #patients */}
      {view === '#patients' && (
        <div className="space-y-6">
          <div className="glass-card p-6 border-slate-200/50">
            {/* Search header bar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Patient Index & Histories
              </h3>
              <div className="relative max-w-sm w-full">
                <Search className="w-4.5 h-4.5 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patient by name..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>
            </div>

            {/* List */}
            {patientRecords.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm font-medium">
                No patient records match the search query.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {patientRecords
                  .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((pat) => (
                    <div key={pat._id} className="glass-card p-5 border-slate-200/50 hover:shadow-md transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-bold flex items-center justify-center">
                            {pat.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{pat.name}</h4>
                            <p className="text-[10px] text-slate-400 font-semibold">{pat.email}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-[10px] mb-4 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                          <div>
                            <span className="text-slate-400 block font-semibold">Phone</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{pat.phone || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold">Blood Group</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{pat.bloodGroup || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold">Total Visits</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{pat.appointmentsCount} Consultation(s)</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-semibold">Last Visit</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{pat.lastVisit || 'N/A'}</span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Diagnosed Conditions</span>
                          <div className="flex flex-wrap gap-1.5">
                            {pat.medicalHistory.length === 0 ? (
                              <span className="text-[10px] text-slate-400 font-semibold italic">None declared</span>
                            ) : (
                              pat.medicalHistory.map((h, i) => (
                                <span key={i} className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-[9px] font-bold rounded-full border border-rose-100/40 dark:border-rose-900/30">
                                  {h}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <button
                          onClick={() => viewPatientDetails(pat)}
                          className="px-3 py-1.5 bg-primary-50 hover:bg-primary-100 dark:bg-primary-950/30 dark:hover:bg-primary-950/50 text-primary-600 dark:text-primary-400 rounded-lg text-[10px] font-bold transition-all"
                        >
                          View Health Records
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Patient Details Modal */}
          {selectedPatientDetails && (
            <Modal
              isOpen={!!selectedPatientDetails}
              onClose={() => setSelectedPatientDetails(null)}
              title={`${selectedPatientDetails.name} - Electronic Medical Records`}
            >
              <div className="space-y-6 text-xs">
                {/* Personal Profile info card */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 font-bold flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{selectedPatientDetails.name}</h4>
                    <p className="text-slate-500 font-medium truncate">{selectedPatientDetails.email} | {selectedPatientDetails.phone || 'No phone'}</p>
                    <p className="text-slate-500 font-medium">Home Address: {selectedPatientDetails.address || 'Not declared'}</p>
                  </div>
                </div>

                {/* History conditions list */}
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 uppercase text-[10px] tracking-wider">Registered Medical Issues</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPatientDetails.medicalHistory.length === 0 ? (
                      <span className="text-slate-400 italic">No historical conditions logged.</span>
                    ) : (
                      selectedPatientDetails.medicalHistory.map((h, i) => (
                        <span key={i} className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-full font-bold border border-rose-100/40 dark:border-rose-900/30">
                          {h}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Laboratory documents uploaded */}
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 uppercase text-[10px] tracking-wider">Patient Lab Reports</h4>
                  {patientReports.length === 0 ? (
                    <div className="text-slate-500 italic p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-center">
                      No medical reports uploaded by this patient.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {patientReports.map((rep) => (
                        <div key={rep._id} className="p-3 bg-slate-50 dark:bg-slate-950 border rounded-xl flex items-center justify-between">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{rep.fileName}</span>
                          <a
                            href={`http://localhost:5000${rep.filePath}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-primary-600 hover:bg-primary-50 rounded"
                            title="Download Report"
                          >
                            <Download className="w-4.5 h-4.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Modal>
          )}
        </div>
      )}

      {/* RENDER VIEW: #profile (Availabilities configuration) */}
      {view === '#profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Configure Availability slots list checkboxes */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 dark:text-white mb-5 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-primary-600" />
              <span>Configure Weekly Consultation Slots</span>
            </h3>

            <p className="text-xs text-slate-500 mb-5 font-medium leading-relaxed">
              Check the boxes representing the daily time slots you will be available for consultations. Patients can select and book from these available slots on their dashboard.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-6">
              {standardSlots.map(slot => {
                const isSelected = selectedSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    onClick={() => handleToggleSlotAvailability(slot)}
                    className={`py-3 px-2 text-xs font-bold rounded-xl border transition-all text-center flex items-center justify-center space-x-2 ${
                      isSelected
                        ? 'bg-primary-50 dark:bg-primary-950/20 border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 h-3.5 w-3.5 pointer-events-none"
                    />
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSaveSlots}
              disabled={loading}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Updating slots...' : 'Save Availability Slots'}
            </button>
          </div>

          {/* Doctor Brief info sidebar */}
          <div className="glass-card p-6 border-slate-200/50 lg:col-span-1 h-fit">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              Physician Credentials
            </h3>
            
            <div className="space-y-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Associated Specialization</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{user.profileDetails?.specialization || 'Clinical Specialist'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Registered Department</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{user.profileDetails?.department || 'General Medicine'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Consultation Fees</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">${user.profileDetails?.fees || 0} USD</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write Prescription Modal */}
      {showPrescriptionModal && (
        <Modal
          isOpen={showPrescriptionModal}
          onClose={() => setShowPrescriptionModal(false)}
          title={`Write Prescription - Patient: ${activePatientName}`}
        >
          <form onSubmit={handleSavePrescription} className="space-y-5 text-xs font-medium">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Clinical Diagnosis <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Acute Bronchitis, Migraine headache..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
              />
            </div>

            {/* Medicines List dynamic inputs */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Prescribed Medicines <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={addMedicineRow}
                  className="px-2.5 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-600 rounded-lg text-[10px] font-bold transition-all flex items-center space-x-1 focus:outline-none"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Medicine</span>
                </button>
              </div>

              <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                {medicines.map((med, index) => (
                  <div key={index} className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/50 dark:border-slate-800/40 relative space-y-2 animate-fade-in">
                    
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicineRow(index)}
                        className="absolute top-2 right-2 text-rose-500 hover:bg-rose-50 p-1 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">Medicine Name</span>
                        <input
                          type="text"
                          required
                          value={med.name}
                          onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                          placeholder="e.g. Paracetamol"
                          className="w-full px-2 py-1.5 border dark:border-slate-800 rounded bg-white dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">Dosage / Strength</span>
                        <input
                          type="text"
                          required
                          value={med.dosage}
                          onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                          placeholder="e.g. 500mg, 1 tablet"
                          className="w-full px-2 py-1.5 border dark:border-slate-800 rounded bg-white dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">Frequency</span>
                        <select
                          value={med.frequency}
                          onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                          className="w-full px-2 py-1.5 border dark:border-slate-800 rounded bg-white dark:bg-slate-900 dark:text-white"
                        >
                          <option value="Once daily">Once daily (morning)</option>
                          <option value="Once daily (night)">Once daily (night)</option>
                          <option value="Twice a day">Twice a day (12 hrs)</option>
                          <option value="Three times daily">Three times daily (8 hrs)</option>
                          <option value="Before meals">Before meals</option>
                          <option value="As needed">As needed (PRN)</option>
                        </select>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">Duration</span>
                        <input
                          type="text"
                          required
                          value={med.duration}
                          onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                          placeholder="e.g. 5 days, 1 month"
                          className="w-full px-2 py-1.5 border dark:border-slate-800 rounded bg-white dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Physician Instructions / Dietary guidelines
              </label>
              <textarea
                rows="2"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Dietary rules, precautions, follow-up timelines..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md disabled:opacity-50"
            >
              {loading ? 'Saving Prescription...' : 'Write Prescription & Complete Appointment'}
            </button>
          </form>
        </Modal>
      )}

    </div>
  );
};

export default DoctorDashboard;
