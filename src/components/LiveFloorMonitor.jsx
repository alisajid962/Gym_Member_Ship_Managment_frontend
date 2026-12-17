import { useState } from 'react';
import { Activity, LogIn, LogOut, Radio, ShieldAlert } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { evaluateMembershipStatus } from '../utils/membershipLogic';

export function LiveFloorMonitor({
  members,
  referenceDate,
  capacity,
  activityFeed,
  onToggleCheckIn
}) {
  const [quickMemberId, setQuickMemberId] = useState('');

  const checkedInMembers = members.filter((m) => m.checkedIn);
  const checkedInCount = checkedInMembers.length;
  const occupancyPct = Math.min(100, Math.round((checkedInCount / capacity) * 100));

  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (occupancyPct / 100) * circumference;

  // Compute realistic live zone load derived from checked-in count
  const zones = [
    { name: 'Cardio Deck', load: Math.min(100, checkedInCount * 8 + 18), color: '#2563eb' },
    { name: 'Free Weights', load: Math.min(100, checkedInCount * 11 + 22), color: '#10b981' },
    { name: 'Functional Turf', load: Math.min(100, checkedInCount * 6 + 12), color: '#6366f1' },
    { name: 'Recovery Studio', load: Math.min(100, checkedInCount * 5 + 10), color: '#0ea5e9' }
  ];

  const handleQuickTurnstile = (e) => {
    e.preventDefault();
    if (!quickMemberId.trim()) return;
    const match = members.find(
      (m) =>
        m.id.toLowerCase() === quickMemberId.trim().toLowerCase() ||
        m.fullName.toLowerCase().includes(quickMemberId.trim().toLowerCase())
    );
    if (match) {
      onToggleCheckIn(match.id);
      setQuickMemberId('');
    } else {
      onToggleCheckIn(quickMemberId.trim());
    }
  };

  return (
    <section id="live-floor" className="section section-subtle">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <Radio size={14} />
                Real-Time Turnstile &amp; Occupancy
              </div>
              <h2 className="section-title">Live Gym Floor Monitor</h2>
              <p className="section-subtitle">
                Scan or enter a member ID for instant check-in/out. Expired or
                frozen passes are rejected automatically.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="occupancy-layout">
            {/* Occupancy Ring & Zone Load */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem' }}>Floor Capacity</h3>
                <span className="status-pill status-active">{occupancyPct}% Full</span>
              </div>

              <div className="ring-wrap">
                <svg width="156" height="156" viewBox="0 0 156 156">
                  <circle
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="12"
                  />
                  <circle
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    transform="rotate(-90 78 78)"
                    style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </svg>
                <div className="ring-center">
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {checkedInCount}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                    of {capacity} max
                  </div>
                </div>
              </div>

              {zones.map((z) => (
                <div className="zone-row" key={z.name}>
                  <div className="zone-meta">
                    <span>{z.name}</span>
                    <span style={{ color: '#64748b' }}>{z.load}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${z.load}%`, backgroundColor: z.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Turnstile Desk & Active On-Floor List */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Quick Turnstile Check-In</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: 14 }}>
                  Type a Member ID (e.g. <code>MEM-1003</code> or <code>MEM-1004</code>) or pick from active floor members.
                </p>

                <form onSubmit={handleQuickTurnstile} style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter Member ID or Name..."
                    value={quickMemberId}
                    onChange={(e) => setQuickMemberId(e.target.value)}
                    data-testid="turnstile-input"
                  />
                  <button type="submit" className="btn btn-primary" data-testid="turnstile-submit">
                    <LogIn size={16} />
                    Scan
                  </button>
                </form>

                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                  Currently On Floor ({checkedInCount})
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 205, overflowY: 'auto' }}>
                  {checkedInMembers.length === 0 ? (
                    <div style={{ padding: 16, borderRadius: 12, background: '#f8fafc', color: '#64748b', fontSize: '0.85rem', textAlign: 'center' }}>
                      No members currently checked in on the floor.
                    </div>
                  ) : (
                    checkedInMembers.map((m) => {
                      const { status } = evaluateMembershipStatus(m, referenceDate);
                      return (
                        <div
                          key={m.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 12px',
                            borderRadius: 12,
                            background: '#f8fafc',
                            border: '1px solid #f1f5f9'
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.fullName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                              {m.id} · {status} · {m.lastCheckIn}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => onToggleCheckIn(m.id)}
                          >
                            <LogOut size={13} />
                            Out
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Real-Time Activity Log */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.05rem' }}>Live Activity Stream</h3>
                <Activity size={17} color="#2563eb" />
              </div>

              <div className="feed-list" data-testid="activity-feed">
                {activityFeed.map((item) => (
                  <div className="feed-item" key={item.id}>
                    {item.type === 'warning' || item.type === 'blocked' ? (
                      <ShieldAlert size={16} color="#e11d48" style={{ flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <span className="pulse-dot" style={{ marginTop: 6, flexShrink: 0 }} />
                    )}
                    <div>
                      <div style={{ color: '#0f172a', fontWeight: 500 }}>{item.message}</div>
                      <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 2 }}>{item.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
