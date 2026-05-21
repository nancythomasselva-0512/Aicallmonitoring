import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Calendar, 
  MapPin, 
  Building2, 
  Stethoscope, 
  ChevronRight, 
  ArrowLeft,
  CheckCircle2,
  Clock,
  User as UserIcon,
  Phone as PhoneIcon
} from 'lucide-react';

const hospitals = [
  { id: 1, name: "DSIR Lab & Research Center", location: "Block A", rating: 4.9, image: "/mcc_mrf_building_exterior.jpg" },
  { id: 2, name: "Co-working cabins & Pentagon", location: "Block B", rating: 4.8, image: "/mcc_mrf_mezzanine.png" },
  { id: 3, name: "E-Café Networking Lounge", location: "Block C", rating: 4.7, image: "/mcc_mrf_ceiling_interior.jpg" },
  { id: 4, name: "Livero Art Work Studio", location: "Block D", rating: 4.9, image: "/mcc_mrf_mezzanine.png" }
];

const departments = [
  "DSIR Research", "Startup Incubation", "Co-working Space Rental", "Internship Program", "Art & Design Project", "General Campus Visit"
];

export default function Appointment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    hospital: '',
    patientName: '',
    patientPhone: '',
    patientAge: '',
    patientGender: '',
    department: '',
    date: '',
    time: '',
    reason: ''
  });

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/appointments', formData);
      setStep(5); // Success step
    } catch (error: any) {
      console.error('Failed to book appointment:', error);
      const msg = error.response?.data?.error || error.message || 'Unknown error';
      alert(`Failed to book appointment: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#F8FAFC',
      fontFamily: "'Outfit', sans-serif",
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px' }}>
          <Link to="/" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            color: '#718096', 
            textDecoration: 'none',
            fontWeight: 600
          }}>
            <ArrowLeft size={20} /> Back to Home
          </Link>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#094B3E' }}>
              MCC-MRF<span style={{ color: '#10b981' }}> Innovation Park</span>
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        {step < 5 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '40px' }}>
            {[1, 2, 3, 4].map((s) => (
              <div key={s} style={{ 
                flex: 1, 
                height: '6px', 
                borderRadius: '10px', 
                backgroundColor: step >= s ? '#10b981' : '#E2E8F0',
                transition: 'all 0.3s'
              }} />
            ))}
          </div>
        )}

        {/* Step 1: Hospital Selection */}
        {step === 1 && (
          <div style={{ animation: 'slideUp 0.5s ease' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#094B3E', marginBottom: '8px' }}>Select Facility</h2>
            <p style={{ color: '#718096', marginBottom: '32px' }}>Select the primary center you wish to visit or onboard with.</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {hospitals.map(h => (
                <div 
                  key={h.id}
                  onClick={() => { setFormData({...formData, hospital: h.name}); handleNext(); }}
                  style={{ 
                    padding: '24px', 
                    backgroundColor: '#fff', 
                    borderRadius: '24px', 
                    border: formData.hospital === h.name ? '2px solid #10b981' : '2px solid transparent',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <img src={h.image} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '16px', marginBottom: '16px' }} alt={h.name} />
                  <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1A202C', marginBottom: '4px' }}>{h.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#718096', fontSize: '14px' }}>
                    <MapPin size={14} /> {h.location}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Patient Information */}
        {step === 2 && (
          <div style={{ animation: 'slideUp 0.5s ease' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#094B3E', marginBottom: '8px' }}>Visitor Information</h2>
            <p style={{ color: '#718096', marginBottom: '32px' }}>Please provide the contact details for this booking.</p>
            
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#A0AEC0', marginBottom: '8px', textTransform: 'uppercase' }}>Full Name</label>
                  <input 
                    type="text" 
                    value={formData.patientName}
                    onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '16px', outline: 'none' }}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#A0AEC0', marginBottom: '8px', textTransform: 'uppercase' }}>Phone Number</label>
                  <input 
                    type="tel" 
                    value={formData.patientPhone}
                    onChange={(e) => setFormData({...formData, patientPhone: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '16px', outline: 'none' }}
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#A0AEC0', marginBottom: '8px', textTransform: 'uppercase' }}>Age</label>
                  <input 
                    type="number" 
                    value={formData.patientAge}
                    onChange={(e) => setFormData({...formData, patientAge: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '16px', outline: 'none' }}
                    placeholder="Years"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#A0AEC0', marginBottom: '8px', textTransform: 'uppercase' }}>Gender</label>
                  <select 
                    value={formData.patientGender}
                    onChange={(e) => setFormData({...formData, patientGender: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '16px', outline: 'none' }}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button onClick={handleBack} style={{ flex: 1, padding: '18px', borderRadius: '16px', border: 'none', background: '#F1F5F9', color: '#475569', fontWeight: 800, cursor: 'pointer' }}>Back</button>
                <button 
                  onClick={handleNext} 
                  disabled={!formData.patientName || !formData.patientPhone}
                  style={{ flex: 2, padding: '18px', borderRadius: '16px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, cursor: 'pointer', opacity: (formData.patientName && formData.patientPhone) ? 1 : 0.5 }}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Department & Reason */}
        {step === 3 && (
          <div style={{ animation: 'slideUp 0.5s ease' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#094B3E', marginBottom: '8px' }}>Onboarding Details</h2>
            <p style={{ color: '#718096', marginBottom: '32px' }}>Specify the purpose and department of your visit.</p>
            
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#4A5568', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Incubation Department</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {departments.map(d => (
                    <button 
                      key={d}
                      onClick={() => setFormData({...formData, department: d})}
                      style={{ 
                        padding: '16px', 
                        borderRadius: '12px', 
                        border: formData.department === d ? '2px solid #10b981' : '1px solid #E2E8F0',
                        background: formData.department === d ? 'rgba(16, 185, 129, 0.05)' : '#fff',
                        color: formData.department === d ? '#10b981' : '#4A5568',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#4A5568', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Purpose of Visit</label>
                <textarea 
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  placeholder="Describe the purpose of your onboarding or campus tour session..."
                  style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', minHeight: '120px', fontFamily: 'inherit', fontSize: '16px', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button onClick={handleBack} style={{ flex: 1, padding: '18px', borderRadius: '16px', border: 'none', background: '#F1F5F9', color: '#475569', fontWeight: 800, cursor: 'pointer' }}>Back</button>
                <button 
                  onClick={handleNext} 
                  disabled={!formData.department}
                  style={{ flex: 2, padding: '18px', borderRadius: '16px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, cursor: 'pointer', opacity: formData.department ? 1 : 0.5 }}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Date & Time */}
        {step === 4 && (
          <div style={{ animation: 'slideUp 0.5s ease' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#1A202C', marginBottom: '8px' }}>Schedule Visit</h2>
            <p style={{ color: '#718096', marginBottom: '32px' }}>Choose a convenient date and time for your consultation.</p>
            
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#4A5568', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</label>
                  <input 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontSize: '16px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#4A5568', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time Slot</label>
                  <select 
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontSize: '16px' }}
                  >
                    <option value="">Select Time</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div style={{ padding: '24px', backgroundColor: '#F8FAFC', borderRadius: '16px', marginBottom: '32px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#4A5568', marginBottom: '12px', textTransform: 'uppercase' }}>Summary</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                    <span style={{ color: '#718096' }}>Visitor</span>
                    <span style={{ fontWeight: 700, color: '#1A202C' }}>{formData.patientName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                    <span style={{ color: '#718096' }}>Center</span>
                    <span style={{ fontWeight: 700, color: '#1A202C' }}>{formData.hospital}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                    <span style={{ color: '#718096' }}>Department</span>
                    <span style={{ fontWeight: 700, color: '#1A202C' }}>{formData.department}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <button onClick={handleBack} style={{ flex: 1, padding: '18px', borderRadius: '16px', border: 'none', background: '#F1F5F9', color: '#475569', fontWeight: 800, cursor: 'pointer' }}>Back</button>
                <button 
                  onClick={handleSubmit} 
                  disabled={!formData.date || !formData.time || loading}
                  style={{ flex: 2, padding: '18px', borderRadius: '16px', border: 'none', background: '#094B3E', color: '#fff', fontWeight: 800, cursor: 'pointer', opacity: (formData.date && formData.time && !loading) ? 1 : 0.5 }}
                >
                  {loading ? 'Scheduling...' : 'Confirm Onboarding Tour'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Success State */}
        {step === 5 && (
          <div style={{ textAlign: 'center', padding: '60px 0', animation: 'slideUp 0.5s ease' }}>
            <div style={{ 
              width: '100px', 
              height: '100px', 
              borderRadius: '50%', 
              background: '#e6fffa', 
              color: '#10b981', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              margin: '0 auto 32px' 
            }}>
              <CheckCircle2 size={50} />
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#094B3E', marginBottom: '16px' }}>Onboarding Tour Confirmed!</h2>
            <p style={{ color: '#718096', fontSize: '18px', lineHeight: 1.6, marginBottom: '40px', maxWidth: '500px', margin: '0 auto 40px' }}>
              Your session at the <strong>{formData.hospital}</strong> ({formData.department}) has been successfully scheduled for {formData.date} at {formData.time}.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <button 
                onClick={() => navigate('/')} 
                style={{ padding: '18px 32px', borderRadius: '16px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
              >
                Back to Home
              </button>
              <button 
                onClick={() => navigate('/admin/history')} 
                style={{ padding: '18px 32px', borderRadius: '16px', border: '1px solid #E2E8F0', background: '#fff', color: '#4A5568', fontWeight: 800, cursor: 'pointer' }}
              >
                View Call History
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
