import { useState } from 'react';
import { Calendar, Clock, Flame, MapPin, UserCheck } from 'lucide-react';
import { ScrollReveal, StaggerCard, StaggerGrid } from './ScrollReveal';

export function ClassesSchedule({ classes, members, onToggleClassBooking }) {
  const [selectedMemberId, setSelectedMemberId] = useState(
    members[0]?.id || ''
  );

  const activeMemberId =
    members.some((m) => m.id === selectedMemberId) ? selectedMemberId : members[0]?.id || '';

  return (
    <section id="classes" className="section section-subtle">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <Calendar size={14} />
                Studio &amp; Trainer Bookings
              </div>
              <h2 className="section-title">Real-Time Group Class Schedule</h2>
              <p className="section-subtitle">
                Select a member below to reserve or cancel a class spot with live
                capacity updates.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="classMemberSelect" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569' }}>
                Booking as:
              </label>
              <select
                id="classMemberSelect"
                className="select"
                style={{ width: 240 }}
                value={activeMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                data-testid="class-member-select"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.id})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid-2">
          {classes.map((cls) => {
            const isEnrolled = cls.enrolledIds.includes(activeMemberId);
            const spotsLeft = cls.capacity - cls.enrolledIds.length;
            const fillPct = Math.round((cls.enrolledIds.length / cls.capacity) * 100);

            return (
              <StaggerCard key={cls.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <span className="status-pill status-active" style={{ marginBottom: 8 }}>
                      <Flame size={12} />
                      {cls.intensity} Intensity
                    </span>
                    <h3 style={{ fontSize: '1.15rem' }}>{cls.title}</h3>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: 3 }}>
                      Led by <strong>{cls.trainer}</strong>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: spotsLeft <= 3 ? '#d97706' : '#0f172a' }}>
                      {spotsLeft} spots left
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {cls.enrolledIds.length}/{cls.capacity} booked
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, margin: '14px 0', fontSize: '0.82rem', color: '#475569' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={14} color="#2563eb" />
                    {cls.time}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} color="#10b981" />
                    {cls.zone}
                  </span>
                </div>

                <div className="progress-track" style={{ marginBottom: 16 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${fillPct}%`,
                      background: isEnrolled ? '#10b981' : '#2563eb'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {isEnrolled ? 'Seat reserved for selected member' : 'Instant reservation available'}
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${isEnrolled ? 'btn-soft-danger' : 'btn-primary'}`}
                    onClick={() => onToggleClassBooking(cls.id, activeMemberId)}
                    disabled={!activeMemberId || (!isEnrolled && spotsLeft <= 0)}
                    data-testid={`book-class-${cls.id}`}
                  >
                    <UserCheck size={14} />
                    {isEnrolled ? 'Cancel Booking' : spotsLeft <= 0 ? 'Class Full' : 'Reserve Spot'}
                  </button>
                </div>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
