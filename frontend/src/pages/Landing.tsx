import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Microscope,
  Coffee,
  Layout,
  Users,
  CheckCircle2,
  Building2,
  Calendar,
  MapPin,
  Activity,
  PhoneCall,
  Volume2
} from 'lucide-react';
import WebVoiceButton from '../components/WebVoiceButton';

const Landing = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-page" style={{ 
      fontFamily: "'Inter', sans-serif",
      color: '#334155',
      backgroundColor: '#FFFFFF',
      overflowX: 'hidden',
      minHeight: '100vh'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Montserrat:wght@400;500;600;700;800;900&display=swap');
        
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }

        .pulse-dot {
          width: 8px;
          height: 8px;
          background-color: #EF4444;
          border-radius: 50%;
          display: inline-block;
          animation: pulse 2s infinite;
        }

        .float-animation {
          animation: float 6s infinite ease-in-out;
        }

        .option-card {
          background: #FFFFFF;
          border: 1px solid rgba(14, 22, 38, 0.08);
          border-radius: 20px;
          padding: 35px 25px;
          text-align: left;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 20px rgba(0,0,0,0.01);
          position: relative;
        }

        .option-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(144, 26, 30, 0.08);
          border-color: #901A1E;
        }

        .maroon-btn {
          padding: 14px 32px;
          background: #901A1E;
          color: #FFFFFF;
          font-weight: 700;
          font-size: 15px;
          border-radius: 50px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          box-shadow: 0 6px 15px rgba(144, 26, 30, 0.25);
          border: none;
          cursor: pointer;
        }

        .maroon-btn:hover {
          background: #731316;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(144, 26, 30, 0.35);
        }

        .transparent-btn {
          padding: 14px 32px;
          background: transparent;
          color: #FFFFFF;
          font-weight: 700;
          font-size: 15px;
          border-radius: 50px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          border: 2px solid rgba(255, 255, 255, 0.4);
          cursor: pointer;
        }

        .transparent-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: #FFFFFF;
          transform: translateY(-2px);
        }

        .nav-item {
          text-decoration: none;
          color: rgba(255, 255, 255, 0.85);
          font-weight: 600;
          font-size: 14px;
          transition: color 0.2s;
        }

        .nav-item:hover {
          color: #FCA5A5;
        }

        .stat-card {
          border-right: 1px solid rgba(255, 255, 255, 0.15);
        }

        @media (max-width: 768px) {
          .stat-card {
            border-right: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.15);
            padding-bottom: 24px;
            margin-bottom: 24px;
          }
          .stat-card:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
          }
        }
      `}</style>

      {/* ─── Top Notification Bar ─── */}
      <div style={{
        background: '#901A1E',
        color: '#FFFFFF',
        padding: '10px 20px',
        fontSize: '13px',
        fontWeight: 600,
        textAlign: 'center',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        position: 'relative',
        zIndex: 1000
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="pulse-dot"></span>
          <span>Virtual Guide Hotline Active: Call <strong>+1 (938) 902-3364</strong> for automated AI support, or press Option 9 to redirect to the coordinator.</span>
        </div>
      </div>

      {/* ─── Sticky Navbar ─── */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 999,
        background: scrollY > 50 ? 'rgba(14, 22, 38, 0.95)' : '#0E1626',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: scrollY > 50 ? '15px 40px' : '20px 40px',
        transition: 'all 0.3s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'between'
      }}>
        <div style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1280px', margin: '0 auto' }}>
          {/* Logo & Brand */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '50%',
              background: '#901A1E',
              border: '2px solid #D4AF37', // Gold border
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '18px'
            }}>
              M
            </div>
            <div>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', display: 'block', letterSpacing: '0.5px', fontFamily: "'Montserrat', sans-serif" }}>
                MCC-MRF
              </span>
              <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.6)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', display: 'block' }}>
                Innovation Park Guide
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            <Link to="/" className="nav-item">Home</Link>
            <Link to="/admin/simulator" className="nav-item">AI Simulator</Link>
            <Link to="/appointment" className="nav-item">Book Campus Tour</Link>
            <Link to="/praveen-ai" className="nav-item">Live Session</Link>
            
            {/* Sign In button */}
            <Link to="/login" className="maroon-btn" style={{ 
              padding: '10px 24px', 
              fontSize: '13px', 
              boxShadow: 'none',
              marginLeft: '10px'
            }}>
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* ─── Hero Section ─── */}
      <section style={{
        backgroundImage: `linear-gradient(to right, rgba(14, 22, 38, 0.95) 0%, rgba(14, 22, 38, 0.7) 50%, rgba(14, 22, 38, 0.3) 100%), url('/mcc_mrf_building_exterior.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        padding: '120px 40px',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Decorative Rings */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          right: '-10%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-10%',
          left: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          border: '1px solid rgba(212, 175, 55, 0.03)', // Gold ring
          pointerEvents: 'none'
        }} />

        <div style={{
          maxWidth: '1280px',
          width: '100%',
          margin: '0 auto',
          position: 'relative',
          zIndex: 10
        }} className="grid-mobile">
          {/* Left Column Content */}
          <div style={{ animation: 'slideUpFade 0.8s ease-out', maxWidth: '700px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              background: 'rgba(212, 175, 55, 0.15)',
              border: '1px solid #D4AF37', // Gold border
              borderRadius: '50px',
              fontSize: '11px',
              fontWeight: 800,
              color: '#FCD34D',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              marginBottom: '24px'
            }}>
              <Activity size={12} />
              Interactive Voice Center
            </div>
            
            <h1 style={{
              fontSize: '52px',
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1.1,
              marginBottom: '20px',
              fontFamily: "'Montserrat', sans-serif"
            }}>
              MCC-MRF Innovation Park <br />
              <span style={{ color: '#FCA5A5', background: 'linear-gradient(to right, #FCA5A5, #FECDD3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Virtual Voice Guide
              </span>
            </h1>

            <p style={{
              fontSize: '18px',
              color: 'rgba(255, 255, 255, 0.9)',
              lineHeight: 1.6,
              marginBottom: '35px',
              fontWeight: 500
            }}>
              Experience the future of campus navigation and incubator assistance. Our Twilio-integrated AI voice agent greets visitors, directs researchers, handles room bookings, and routes direct calls to coordinators in real time.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <Link to="/praveen-ai" className="maroon-btn" style={{
                padding: '16px 36px',
                fontSize: '16px'
              }}>
                Start Live Voice Session
                <ArrowRight size={18} />
              </Link>
              <Link to="/appointment" className="transparent-btn" style={{
                padding: '16px 36px',
                fontSize: '16px'
              }}>
                Schedule Onboarding Visit
                <Calendar size={18} />
              </Link>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginTop: '40px',
              paddingTop: '25px',
              borderTop: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="pulse-dot"></span>
                <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', color: 'rgba(255,255,255,0.7)' }}>System Status:</span>
              </div>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#34D399' }}>AI Guide Online</span>
              <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>Call Center Number: +1 (938) 902-3364</span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── 9 Keypad Options Grid ─── */}
      <section style={{
        padding: '100px 40px',
        background: '#F8FAFC',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ marginBottom: '60px' }}>
            <span style={{
              fontSize: '12px',
              fontWeight: 800,
              color: '#901A1E',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              display: 'block',
              marginBottom: '12px'
            }}>
              Interactive Directory
            </span>
            <h2 style={{
              fontSize: '36px',
              fontWeight: 800,
              color: '#0E1626',
              fontFamily: "'Montserrat', sans-serif"
            }}>
              IVR Interactive Guide Options
            </h2>
            <p style={{
              fontSize: '16px',
              color: '#64748B',
              maxWidth: '650px',
              margin: '15px auto 0 auto',
              lineHeight: 1.6
            }}>
              When calling the Virtual Guide helpline, press any of these options on your mobile keypad to route your call, fetch location data, or request assistance.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '30px'
          }}>
            {/* Key 1 to 8 Styles */}
            <style>{`
              .premium-keypad-card {
                padding: 0;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                background: linear-gradient(145deg, #ffffff 0%, #fffafa 100%);
                border: 1px solid rgba(239, 68, 68, 0.1);
                border-left: 4px solid #EF4444;
                border-radius: 24px;
                box-shadow: 0 10px 30px rgba(239, 68, 68, 0.05);
                transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                position: relative;
                backdrop-filter: blur(10px);
              }
              .premium-keypad-card:hover {
                transform: translateY(-8px);
                box-shadow: 0 25px 50px rgba(239, 68, 68, 0.15);
                border-color: rgba(239, 68, 68, 0.3);
                border-left-color: #EF4444;
              }
              .premium-badge {
                background: linear-gradient(135deg, #EF4444 0%, #901A1E 100%);
                color: #FFFFFF;
                box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
                padding: 6px 16px;
                border-radius: 50px;
                font-size: 12px;
                font-weight: 800;
                letter-spacing: 0.5px;
              }
              .premium-icon-box {
                width: 48px;
                height: 48px;
                border-radius: 14px;
                background: #FFFFFF;
                box-shadow: 0 8px 20px rgba(239, 68, 68, 0.12);
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 20px;
                color: #EF4444;
                border: 1px solid rgba(239, 68, 68, 0.05);
                transition: transform 0.3s ease;
              }
              .premium-keypad-card:hover .premium-icon-box {
                transform: scale(1.05);
              }
            `}</style>

            {/* Key 1 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="DSIR Lab & Research" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 1
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Microscope size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>DSIR Lab & Research</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Access advanced research infrastructure, equipment listings, scientific protocols, and schedule experimental slots.
                </p>
              </div>
            </div>

            {/* Key 2 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="E-Café Networking" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 2
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Coffee size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>E-Café Networking</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Connect with resident founders, schedule mentorship talks, or utilize the open cafeteria lounge for collaborative sessions.
                </p>
              </div>
            </div>

            {/* Key 3 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="Co-Working Workspace" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 3
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Layout size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Co-Working Workspace</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Manage hot-desk reservations, dedicated cabins, high-speed fiber internet parameters, and dynamic workspace rentals.
                </p>
              </div>
            </div>

            {/* Key 4 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="Pentagon Admin Office" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 4
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Building2 size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Pentagon Admin Office</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Inquire about incubation documentation, registrations, legal compliances, pricing plans, and startup approvals.
                </p>
              </div>
            </div>

            {/* Key 5 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="Internship Program" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 5
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Users size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Internship Program</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Submit student onboarding information, explore incubation internship projects, and register for skill development cohorts.
                </p>
              </div>
            </div>

            {/* Key 6 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="Livero Art Work" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 6
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Zap size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Livero Art Work</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Learn about creative labs, professional design consultations, copy-writing workshops, and media branding projects.
                </p>
              </div>
            </div>

            {/* Key 7 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="Event & Workshop Info" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 7
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <Calendar size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Event & Workshop Info</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Reserve executive conference boardrooms, digital presentation suites, seminar halls, and investor pitch venues.
                </p>
              </div>
            </div>

            {/* Key 8 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_mezzanine.png" alt="General Support" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 8
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <MapPin size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>General Support</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                  Receive initial reception instructions, listen to general announcements, and speak with the AI chatbot for automated guidance.
                </p>
              </div>
            </div>

            {/* Key 9 */}
            <div className="premium-keypad-card">
              <div style={{ position: 'relative', width: '100%', height: '180px' }}>
                <img src="/mcc_mrf_ceiling_interior.jpg" alt="Corporate office / executive cabin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)' }}></div>
                <div style={{ position: 'absolute', top: '16px', right: '16px' }} className="premium-badge">
                  Keypad 9
                </div>
              </div>
              <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="premium-icon-box">
                  <PhoneCall size={24} strokeWidth={2} />
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#0E1626', marginBottom: '12px', letterSpacing: '-0.5px' }}>Speak with Executive</h3>
                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: 0, marginBottom: '20px' }}>
                  Directly connect with Innovation Park Coordinator for support, approvals, partnership discussions, or urgent assistance.
                </p>
                <div style={{ 
                  marginTop: 'auto', 
                  padding: '12px 16px', 
                  background: '#FEF2F2', 
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid #FCA5A5'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#901A1E' }}>
                    <PhoneCall size={16} /> +91 9600097807
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#059669' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)' }}></span>
                    Available Now
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Statistics Banner ─── */}
      <section style={{
        background: '#0E1626',
        padding: '80px 40px',
        color: '#FFFFFF',
        textAlign: 'center',
        borderTop: '3px solid #D4AF37' // Gold accent border
      }}>
        <div style={{
          maxWidth: '1100px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '40px'
        }} className="grid-mobile">
          <div className="stat-card">
            <h4 style={{ fontSize: '48px', fontWeight: 900, color: '#D4AF37', marginBottom: '8px', fontFamily: "'Montserrat', sans-serif" }}>1500+</h4>
            <p style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.7)' }}>Ideas Pitched</p>
          </div>
          <div className="stat-card">
            <h4 style={{ fontSize: '48px', fontWeight: 900, color: '#D4AF37', marginBottom: '8px', fontFamily: "'Montserrat', sans-serif" }}>50+</h4>
            <p style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.7)' }}>Startups Incubated</p>
          </div>
          <div className="stat-card">
            <h4 style={{ fontSize: '48px', fontWeight: 900, color: '#D4AF37', marginBottom: '8px', fontFamily: "'Montserrat', sans-serif" }}>100%</h4>
            <p style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.7)' }}>Automated Guidance</p>
          </div>
        </div>
      </section>

      {/* ─── About the Innovation Park Section ─── */}
      <section style={{
        padding: '100px 40px',
        background: '#FFFFFF'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '60px',
          alignItems: 'center'
        }} className="grid-mobile">
          {/* Left Side: Images Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ borderRadius: '20px', overflow: 'hidden', height: '320px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
              <img src="/mcc_mrf_ceiling_interior.jpg" alt="Innovation park interior ceiling" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ borderRadius: '20px', overflow: 'hidden', height: '320px', marginTop: '30px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
              <img src="/mcc_mrf_mezzanine.png" alt="Innovation park mezzanine workspace" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>

          {/* Right Side: Text & Facilities details */}
          <div>
            <span style={{
              fontSize: '12px',
              fontWeight: 800,
              color: '#901A1E',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              display: 'block',
              marginBottom: '12px'
            }}>
              Corporate Campus & Incubator
            </span>
            <h2 style={{
              fontSize: '36px',
              fontWeight: 800,
              color: '#0E1626',
              marginBottom: '20px',
              fontFamily: "'Montserrat', sans-serif"
            }}>
              Biophilic Architecture & Government-Approved Research
            </h2>
            <p style={{
              fontSize: '16px',
              color: '#64748B',
              lineHeight: 1.7,
              marginBottom: '25px'
            }}>
              Located inside the historic, biodiversity-rich Madras Christian College forest campus at Tambaram, Chennai, the MCC-MRF Innovation Park merges eco-conscious biophilic architecture with high-tech entrepreneurial facilities. Designed by Capstone Atelier, it provides a state-of-the-art ecosystem for testing ideas, securing patents, and scaling startup ventures.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: '#901A1E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#0E1626' }}>DSIR-Certified Incubation</h4>
                  <p style={{ fontSize: '14px', color: '#64748B' }}>Eligible for governmental R&D partnerships, scientific collaborations, and national research grants.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: '#901A1E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#0E1626' }}>State-of-the-Art Workspace Cabinets</h4>
                  <p style={{ fontSize: '14px', color: '#64748B' }}>Equipped with dedicated office units, meeting suites, high-speed fiber internet, and presentation boards.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: '#901A1E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#0E1626' }}>Twilio Automated Hotline Integrations</h4>
                  <p style={{ fontSize: '14px', color: '#64748B' }}>Instantly accessible by callers to trigger automated voice dialogs and secure coordinator dial loops.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Modern Institutional Footer ─── */}
      <footer style={{
        background: '#0E1626',
        color: 'rgba(255, 255, 255, 0.7)',
        padding: '80px 40px 40px 40px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        fontSize: '14px'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr 0.8fr 1.2fr',
          gap: '40px',
          paddingBottom: '50px',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }} className="grid-mobile">
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#901A1E',
                border: '2px solid #D4AF37',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontWeight: 900
              }}>
                M
              </div>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.5px' }}>
                MCC-MRF Innovation Park
              </span>
            </div>
            <p style={{ lineHeight: 1.6, color: 'rgba(255, 255, 255, 0.5)', marginBottom: '20px' }}>
              The premier scientific and business incubator at Madras Christian College. Facilitating breakthrough technologies and next-generation enterprises.
            </p>
            <div style={{ fontSize: '12px', color: '#901A1E', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
              Tambaram, Chennai, TN, India
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '16px', marginBottom: '20px' }}>Quick Navigation</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li><Link to="/praveen-ai" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Live Voice Session</Link></li>
              <li><Link to="/appointment" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Book Campus Tour</Link></li>
              <li><Link to="/admin/simulator" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>IVR Call Simulator</Link></li>
              <li><Link to="/admin" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Admin Control Center</Link></li>
            </ul>
          </div>

          {/* Keypad Centers */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '16px', marginBottom: '20px' }}>Core Centers</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li><span style={{ color: 'rgba(255,255,255,0.6)' }}>DSIR Research Lab</span></li>
              <li><span style={{ color: 'rgba(255,255,255,0.6)' }}>Co-working Spaces</span></li>
              <li><span style={{ color: 'rgba(255,255,255,0.6)' }}>Entrepreneurship Café</span></li>
              <li><span style={{ color: 'rgba(255,255,255,0.6)' }}>Livero Art Work Studio</span></li>
            </ul>
          </div>

          {/* Helpline info */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '16px', marginBottom: '20px' }}>Helpline Contacts</h4>
            <p style={{ lineHeight: 1.6, color: 'rgba(255, 255, 255, 0.5)', marginBottom: '15px' }}>
              Reach out directly via phone or WhatsApp for quick office space allocations and startup queries.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={14} style={{ color: '#901A1E' }} />
                <span>Executive: <strong>+91 9600097807</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={14} style={{ color: '#901A1E' }} />
                <span>US Toll-Free: <strong>+1 (938) 902-3364</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#10B981', fontWeight: 700, marginTop: '5px' }}>
                <ShieldCheck size={16} />
                <span>Secure SSL Encrypted Connection</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div style={{
          maxWidth: '1280px',
          margin: '30px auto 0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          color: 'rgba(255, 255, 255, 0.4)',
          fontSize: '12px'
        }}>
          <p>© {new Date().getFullYear()} MCC-MRF Innovation Park. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Twilio SLA</span>
          </div>
        </div>
      </footer>

      {/* Floating WebVoiceButton */}
      <WebVoiceButton />
    </div>
  );
};

export default Landing;
