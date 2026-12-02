import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { HardHat, Users, ClipboardList, CheckSquare, DollarSign, Package, BarChart3, ArrowRight, Mail } from 'lucide-react';

const features = [
  { icon: Users, title: 'Workforce Management', desc: 'Onboard workers, track skills, sites, and employment status in one place.', tags: ['Onboarding', 'Sites', 'Roles'] },
  { icon: ClipboardList, title: 'Attendance Tracking', desc: 'Daily check-in/out with automatic working-hours and overtime calculation.', tags: ['Daily', 'Overtime', 'Reports'] },
  { icon: CheckSquare, title: 'Task Management', desc: 'Assign tasks, track progress, priorities, and deadlines across every site.', tags: ['Assign', 'Progress', 'Due dates'] },
  { icon: DollarSign, title: 'Payroll & Payments', desc: 'Generate payroll from attendance and record payments with full audit trails.', tags: ['Payroll', 'Payments', 'Audit'] },
  { icon: Package, title: 'Materials & Equipment', desc: 'Track stock, equipment assignments, and low-stock alerts in real time.', tags: ['Inventory', 'Equipment', 'Alerts'] },
  { icon: BarChart3, title: 'Reports & Insights', desc: 'Exportable reports for workers, attendance, payroll, materials and more.', tags: ['PDF', 'CSV', 'Dashboard'] },
];

const showcase = [
  { title: 'Modern Residential Build', desc: 'Quality materials and expert craftsmanship.', img: '/images/building-05.jpg' },
  { title: 'Commercial Construction', desc: 'Offices, retail and commercial hubs.', img: '/images/building-06.jpg' },
  { title: 'Renovation & Remodeling', desc: 'Breathing new life into spaces.', img: '/images/building-07.jpg' },
  { title: 'Design-Build Projects', desc: 'From concept to keys, under one roof.', img: '/images/building-01.jpg' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);

  return (
    <div>
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="landing-brand">
            <HardHat size={22} color="#f59e0b" />
            BuildTrack
          </Link>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#showcase">Our Work</a>
            <a href="#contact">Contact</a>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">Open Dashboard <ArrowRight size={14} /></Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Login</Link>
                <Link to="/login" className="btn btn-primary">Get Started <ArrowRight size={14} /></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div>
            <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber)', marginBottom: 16, fontWeight: 600 }}>
              BuildTrack · Kigali, Rwanda
            </div>
            <h1>
              Site and workforce management <span className="accent">built for builders.</span>
            </h1>
            <p>
              BuildTrack helps construction teams track workers, daily attendance, tasks, payroll, equipment and materials — all in one place. No more paper logs or spreadsheets passed between sites.
            </p>
            <div className="landing-hero-ctas">
              <Link to="/login" className="btn btn-primary">Get Started <ArrowRight size={14} /></Link>
              <a href="#showcase" className="btn btn-secondary">See how it works</a>
            </div>
            <div className="landing-hero-stats">
              <div className="stat"><div className="num">6</div><div className="lbl">Core modules</div></div>
              <div className="stat"><div className="num">RBAC</div><div className="lbl">Role-based access</div></div>
              <div className="stat"><div className="num">Full</div><div className="lbl">Audit trail</div></div>
            </div>
          </div>
          <div className="landing-hero-card">
            <img src="/images/building-01.jpg" alt="Construction site" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="landing-marquee">
        <div className="landing-marquee-track">
          {['Workforce', 'Attendance', 'Tasks', 'Payroll', 'Payments', 'Equipment', 'Materials', 'Reports', 'Audit Logs', 'Sites', 'Projects'].map((s) => (
            <span key={s}>✦ {s}</span>
          ))}
          {['Workforce', 'Attendance', 'Tasks', 'Payroll', 'Payments', 'Equipment', 'Materials', 'Reports', 'Audit Logs', 'Sites', 'Projects'].map((s) => (
            <span key={s + '2'}>✦ {s}</span>
          ))}
        </div>
      </div>

      {/* Who we are */}
      <section className="landing-section" id="about">
        <div className="landing-who">
          <div>
            <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>About BuildTrack</div>
            <h2>A platform for Rwanda's construction teams.</h2>
            <p className="lead">
              We built BuildTrack because running a site shouldn't mean juggling paper attendance sheets, spreadsheets and WhatsApp messages. It keeps your workers, sites and payroll in one place — from the first brick to the final payment.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-primary">Try BuildTrack <ArrowRight size={14} /></Link>
              <a href="#showcase" className="btn btn-secondary">See our work</a>
            </div>
          </div>
          <div className="landing-who-imgs">
            <div className="img tall" style={{ backgroundImage: "url('/images/building-02.jpg')" }} />
            <div className="img" style={{ backgroundImage: "url('/images/building-03.jpg')" }} />
            <div className="img" style={{ backgroundImage: "url('/images/building-04.jpg')" }} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-section" id="features">
        <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>What it does</div>
        <h2>The <span style={{ color: 'var(--color-amber-dark)', fontStyle: 'italic' }}>basics, done right</span></h2>
        <p className="lead">The tools construction teams actually use, every day.</p>
        <div className="landing-features">
          {features.map((f) => (
            <div className="landing-feature" key={f.title}>
              <div className="icon"><f.icon size={22} /></div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="tags">{f.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section className="landing-section" id="showcase">
        <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>Our work</div>
        <h2><span style={{ color: 'var(--color-amber-dark)', fontStyle: 'italic' }}>Projects</span> we support</h2>
        <p className="lead">The kinds of sites teams manage with BuildTrack.</p>
        <div className="landing-showcase">
          {showcase.map((s) => (
            <div className="landing-showcase-card" key={s.title}>
              <div className="img" style={{ backgroundImage: `url('${s.img}'), url('/images/placeholder.svg')` }} />
              <div className="body">
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <div className="landing-cta-band">
        <h2>Ready to stop chasing paper?</h2>
        <p>Track your workers, attendance and payroll in one place.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login" className="btn btn-secondary" style={{ background: '#fff', color: 'var(--color-amber-dark)' }}>Get Started</Link>
          <a href="#showcase" className="btn btn-secondary" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.6)' }}>See how it works</a>
        </div>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div>
            <div className="brand">BuildTrack</div>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 12 }}>
              Construction site and workforce management for building teams in Kigali and across Rwanda.
            </p>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Kicukiro, Kigali, Rwanda</div>
          </div>
          <div>
            <h4>Company</h4>
            <a href="#about">About</a>
            <a href="#showcase">Our Work</a>
            <a href="#contact">Contact</a>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#showcase">Modules</a>
            <Link to="/login">Login</Link>
            <Link to="/login">Get Started</Link>
          </div>
          <div>
            <h4>Get in Touch</h4>
            <a href="tel:+250788302169">+250 788 302 169</a>
            <a href="mailto:hello@buildtrack.rw"><Mail size={12} style={{ display: 'inline', marginRight: 6 }} /> hello@buildtrack.rw</a>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>Mon – Fri · 8:00 AM – 6:00 PM</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <a href="#" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>Facebook</a>
              <a href="#" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>Twitter</a>
              <a href="#" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>Instagram</a>
              <a href="#" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>LinkedIn</a>
            </div>
          </div>
        </div>
        <div className="copy">
          <span>© 2025 BuildTrack. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
