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
  { title: 'G+2 Residential Apartment', desc: 'Bibare, Kigali — completed 2025.', img: '/images/Doeejj.png' },
  { title: 'G+1 Residential Building', desc: 'With swimming pool — completed 2025.', img: '/images/uyyy.jpeg' },
  { title: 'G+1 Twin Houses', desc: 'Karama-Nyamirambo — completed 2024.', img: '/images/houesse.jpg' },
  { title: 'G+3 Apartment, 13 Units', desc: 'Kigali — ongoing.', img: '/images/house_1233.png' },
];

const testimonials = [
  { quote: 'BuildTrack transformed how we run our sites. Attendance, payroll and tasks finally live in one place — and the overtime math just works.', name: 'Marie Claire Uwimana', role: 'Operations Lead, Kigali', avatar: '/images/team_1.png' },
  { quote: 'We hired BuildTrack for our workforce. The project was delivered on time and within budget. Their project management is world-class.', name: 'Jean Paul Habimana', role: 'CEO, Kigali Tech Solutions', avatar: '/images/team_3.png' },
  { quote: 'From onboarding to payroll, the team demonstrated true expertise. They built us something truly Rwandan and modern.', name: 'Patrick Nkurunziza', role: 'Director, Remera Business Park', avatar: '/images/team_4.png' },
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
            <img src="/images/logo.png" alt="BuildTrack" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            <HardHat size={22} color="#f59e0b" />
            BuildTrack
          </Link>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#showcase">Product</a>
            <a href="#testimonials">Stories</a>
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
              Est. 2025 · Kigali, Rwanda
            </div>
            <h1>
              Building <span className="accent">smarter</span> construction teams.
            </h1>
            <p>
              BuildTrack is the all-in-one workforce and site management platform for modern construction teams — from daily attendance and tasks to payroll, equipment and materials. Crafted for Rwanda's builders.
            </p>
            <div className="landing-hero-ctas">
              <Link to="/login" className="btn btn-primary">Start a Project <ArrowRight size={14} /></Link>
              <a href="#showcase" className="btn btn-secondary">View Product</a>
            </div>
            <div className="landing-hero-stats">
              <div className="stat"><div className="num">14+</div><div className="lbl">Modules</div></div>
              <div className="stat"><div className="num">RBAC</div><div className="lbl">Role Security</div></div>
              <div className="stat"><div className="num">100%</div><div className="lbl">Audit Trail</div></div>
            </div>
          </div>
          <div className="landing-hero-card">
            <img src="/images/slide_house_2.png" alt="BuildTrack dashboard" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="landing-marquee">
        <div className="landing-marquee-track">
          {['Workforce', 'Attendance', 'Tasks', 'Payroll', 'Payments', 'Equipment', 'Materials', 'Reports', 'Audit Logs', 'Sites', 'Projects', 'Users'].map((s) => (
            <span key={s}>✦ {s}</span>
          ))}
          {['Workforce', 'Attendance', 'Tasks', 'Payroll', 'Payments', 'Equipment', 'Materials', 'Reports', 'Audit Logs', 'Sites', 'Projects', 'Users'].map((s) => (
            <span key={s + '2'}>✦ {s}</span>
          ))}
        </div>
      </div>

      {/* Who we are */}
      <section className="landing-section" id="about">
        <div className="landing-who">
          <div>
            <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>Who We Are</div>
            <h2>Rwanda's most trusted construction management partner.</h2>
            <p className="lead">
              BuildTrack combines international standards with a deep understanding of local construction, culture and environment. We deliver a platform that keeps your workforce, sites and finances in sync — from the first brick to the final payroll.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-navy)' }}>12+</div><div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Years Active</div></div>
              <div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-navy)' }}>82+</div><div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Projects</div></div>
              <div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-navy)' }}>98%</div><div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Satisfied</div></div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-primary">Learn Our Story <ArrowRight size={14} /></Link>
              <a href="#showcase" className="btn btn-secondary">View Our Work</a>
            </div>
          </div>
          <div className="landing-who-imgs">
            <div className="img tall" style={{ backgroundImage: "url('/images/house_2.png')" }} />
            <div className="img" style={{ backgroundImage: "url('/images/slide_house_2.png')" }} />
            <div className="img" style={{ backgroundImage: "url('/images/slide_house_3.png')" }} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-section" id="features">
        <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>What We Do</div>
        <h2>Our <span style={{ color: 'var(--color-amber-dark)', fontStyle: 'italic' }}>Services</span></h2>
        <p className="lead">Six core disciplines. One trusted partner. Built for Rwanda's construction teams.</p>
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

      {/* Stats band */}
      <div className="landing-stats-band">
        <div className="landing-stats-band-inner">
          <div><div className="num">12+</div><div className="lbl">Years Active</div></div>
          <div><div className="num">82+</div><div className="lbl">Projects Completed</div></div>
          <div><div className="num">98%</div><div className="lbl">Client Satisfaction</div></div>
          <div><div className="num">150+</div><div className="lbl">Skilled Professionals</div></div>
        </div>
      </div>

      {/* Showcase */}
      <section className="landing-section" id="showcase">
        <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>Our Work</div>
        <h2>Our <span style={{ color: 'var(--color-amber-dark)', fontStyle: 'italic' }}>Projects</span></h2>
        <p className="lead">Here are the modules that showcase our expertise and dedication to excellence.</p>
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

      {/* Testimonials */}
      <section className="landing-section" id="testimonials">
        <div style={{ fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-amber-dark)', marginBottom: 12, fontWeight: 600 }}>Testimonials</div>
        <h2>What Our <span style={{ color: 'var(--color-amber-dark)', fontStyle: 'italic' }}>Clients Say</span></h2>
        <p className="lead">Real stories from real teams who trust BuildTrack with their sites.</p>
        <div className="landing-testimonials">
          {testimonials.map((t) => (
            <div className="landing-testimonial" key={t.name}>
              <div className="quote">"{t.quote}"</div>
              <div className="who">
                <div className="avatar" style={{ backgroundImage: `url('${t.avatar}')`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div>
                  <div className="name">{t.name}</div>
                  <div className="role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <div className="landing-cta-band">
        <h2>Ready to Build Your Dream Team?</h2>
        <p>Join construction teams across Rwanda who trust BuildTrack with their workforce, sites and payroll.</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/login" className="btn btn-secondary" style={{ background: '#fff', color: 'var(--color-amber-dark)' }}>Get Free Consultation</Link>
          <a href="#showcase" className="btn btn-secondary" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.6)' }}>View Our Product</a>
        </div>
        <div style={{ marginTop: 24, fontSize: 13, opacity: 0.85 }}>500+ Projects · 12+ Years · 100% Satisfaction</div>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div>
            <div className="brand">BuildTrack</div>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 12 }}>
              Building Rwanda's future through smart workforce management, strong partnerships and sustainable infrastructure since 2012.
            </p>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Kicukiro, Kigali, Rwanda</div>
          </div>
          <div>
            <h4>Company</h4>
            <a href="#about">About Us</a>
            <a href="#showcase">Projects</a>
            <a href="#testimonials">Stories</a>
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
            <a href="mailto:info@thousandhomes.rw"><Mail size={12} style={{ display: 'inline', marginRight: 6 }} /> info@thousandhomes.rw</a>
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
          <span>Licensed &amp; Insured · ISO Certified</span>
        </div>
      </footer>
    </div>
  );
}
