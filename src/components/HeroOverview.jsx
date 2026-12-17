import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Download,
  FastForward,
  RotateCcw,
  Users,
  Wallet
} from 'lucide-react';
import { ScrollReveal, StaggerCard, StaggerGrid } from './ScrollReveal';

export function HeroOverview({
  stats,
  referenceDate,
  onAdvanceWeek,
  onResetDemo,
  onExportCSV
}) {
  return (
    <section id="overview" className="hero">
      <div className="container">
        <div className="hero-top">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eyebrow">
              <Activity size={14} />
              Live Club Operations Dashboard
            </div>
            <h1 className="hero-heading">
              Manage Members, Plans &{' '}
              <span className="highlight">Real-Time Gym Flow</span>
            </h1>
            <p className="hero-lead">
              A clean, white-canvas gym management workspace for instant member
              registration, automated fee &amp; discount calculation, live floor
              check-ins, and expiry tracking.
            </p>

            <div className="hero-actions">
              <a href="#register" className="btn btn-accent">
                Register New Member
                <ArrowRight size={16} />
              </a>
              <a href="#directory" className="btn btn-outline">
                Track Expiry &amp; Directory
              </a>
            </div>

            <div className="demo-toolbar" aria-label="Simulation controls">
              <div className="demo-date-badge" data-testid="reference-date-display">
                <CalendarClock size={15} />
                <span>Club Date: {referenceDate}</span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onAdvanceWeek}
                data-testid="advance-week-btn"
                title="Advance simulated date by 7 days to test expiry transitions"
              >
                <FastForward size={14} />
                Simulate +7 Days
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onExportCSV}
                data-testid="export-csv-btn"
              >
                <Download size={14} />
                Export CSV
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onResetDemo}
                data-testid="reset-demo-btn"
              >
                <RotateCcw size={14} />
                Reset Demo
              </button>
            </div>
          </motion.div>

          <motion.div
            className="hero-card"
            initial={{ opacity: 0, y: 26, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Real-Time Club Pulse
                </div>
                <h3 style={{ fontSize: '1.15rem', marginTop: 2 }}>Today&apos;s Operational Snapshot</h3>
              </div>
              <span className="status-pill status-active">
                <span className="pulse-dot" />
                Online
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div style={{ padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Floor Occupancy</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: 4 }}>
                  {stats.checkedInCount} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>/ 60</span>
                </div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>Expiring Within 7d</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: 4, color: stats.expiringCount > 0 ? '#d97706' : '#0f172a' }}>
                  {stats.expiringCount}
                </div>
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 14, background: '#eff6ff', border: '1px solid #dbeafe', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1d4ed8' }}>Smart Expiry Guard</div>
                <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: 2 }}>
                  Expired passes are automatically blocked at turnstile check-in.
                </div>
              </div>
              <CheckCircle2 size={22} color="#2563eb" style={{ flexShrink: 0 }} />
            </div>
          </motion.div>
        </div>

        <ScrollReveal delay={0.08}>
          <StaggerGrid className="kpi-grid">
            <StaggerCard className="kpi-card">
              <div className="kpi-top">
                <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <Users size={19} />
                </div>
                <span className="status-pill status-active">Total: {stats.totalMembers}</span>
              </div>
              <div className="kpi-value" data-testid="kpi-active-count">{stats.activeCount}</div>
              <div className="kpi-label">Active Memberships</div>
            </StaggerCard>

            <StaggerCard className="kpi-card">
              <div className="kpi-top">
                <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                  <CalendarClock size={19} />
                </div>
                <span className="status-pill status-expiring">≤ 7 Days</span>
              </div>
              <div className="kpi-value" data-testid="kpi-expiring-count">{stats.expiringCount}</div>
              <div className="kpi-label">Expiring Soon</div>
            </StaggerCard>

            <StaggerCard className="kpi-card">
              <div className="kpi-top">
                <div className="kpi-icon" style={{ background: '#fff1f2', color: '#e11d48' }}>
                  <AlertTriangle size={19} />
                </div>
                <span className="status-pill status-expired">Action Needed</span>
              </div>
              <div className="kpi-value" data-testid="kpi-expired-count">{stats.expiredCount}</div>
              <div className="kpi-label">Expired Passes</div>
            </StaggerCard>

            <StaggerCard className="kpi-card">
              <div className="kpi-top">
                <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                  <Wallet size={19} />
                </div>
                <span className="status-pill status-active">Collected</span>
              </div>
              <div className="kpi-value" data-testid="kpi-revenue">${stats.totalRevenue.toFixed(0)}</div>
              <div className="kpi-label">Membership Revenue</div>
            </StaggerCard>
          </StaggerGrid>
        </ScrollReveal>
      </div>
    </section>
  );
}
