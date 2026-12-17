import { useMemo, useState } from 'react';
import {
  Edit3,
  LogIn,
  LogOut,
  PauseCircle,
  PlayCircle,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  Users
} from 'lucide-react';
import {
  MEMBERSHIP_PLANS,
  evaluateMembershipStatus
} from '../utils/membershipLogic';
import { ScrollReveal } from './ScrollReveal';

const STATUS_TABS = ['All', 'Active', 'Expiring Soon', 'Expired', 'Frozen'];

export function MemberDirectory({
  members,
  referenceDate,
  onToggleCheckIn,
  onToggleFreeze,
  onOpenRenew,
  onOpenEdit,
  onOpenPass,
  onOpenDelete
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('all');
  const [sortBy, setSortBy] = useState('expiryAsc');

  const enrichedMembers = useMemo(() => {
    return members.map((m) => {
      const plan = MEMBERSHIP_PLANS.find((p) => p.id === m.planId);
      const evaluation = evaluateMembershipStatus(m, referenceDate);
      return {
        ...m,
        planName: plan ? plan.name : m.planId,
        status: evaluation.status,
        daysRemaining: evaluation.daysRemaining
      };
    });
  }, [members, referenceDate]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedMembers
      .filter((m) => {
        if (statusFilter !== 'All' && m.status !== statusFilter) return false;
        if (planFilter !== 'all' && m.planId !== planFilter) return false;
        if (!q) return true;
        return (
          m.id.toLowerCase().includes(q) ||
          m.fullName.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'expiryAsc') return a.daysRemaining - b.daysRemaining;
        if (sortBy === 'nameAsc') return a.fullName.localeCompare(b.fullName);
        if (sortBy === 'paidDesc') return b.totalPaid - a.totalPaid;
        return 0;
      });
  }, [enrichedMembers, searchQuery, statusFilter, planFilter, sortBy]);

  const renderStatusPill = (status, daysRemaining) => {
    if (status === 'Frozen') {
      return <span className="status-pill status-frozen">Frozen</span>;
    }
    if (status === 'Expired') {
      return (
        <span className="status-pill status-expired">
          Expired ({Math.abs(daysRemaining)}d ago)
        </span>
      );
    }
    if (status === 'Expiring Soon') {
      return (
        <span className="status-pill status-expiring">
          Expiring ({daysRemaining}d left)
        </span>
      );
    }
    return (
      <span className="status-pill status-active">
        Active ({daysRemaining}d left)
      </span>
    );
  };

  return (
    <section id="directory" className="section">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <Users size={14} />
                Expiry Tracking &amp; Member Directory
              </div>
              <h2 className="section-title">Member Roster &amp; Pass Controls</h2>
              <p className="section-subtitle">
                Search, filter by expiry status, check members in/out, freeze
                accounts, renew expiring passes, or print digital QR passes.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="filter-bar">
            <div className="tab-group" role="tablist" aria-label="Status filter">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`tab-btn ${statusFilter === tab ? 'active' : ''}`}
                  onClick={() => setStatusFilter(tab)}
                  data-testid={`filter-status-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <div style={{ position: 'relative', minWidth: 230 }}>
                <Search
                  size={15}
                  color="#64748b"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="search"
                  className="input"
                  style={{ paddingLeft: 35 }}
                  placeholder="Search ID, name, email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="directory-search"
                />
              </div>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                aria-label="Filter by plan"
              >
                <option value="all">All Plans</option>
                {MEMBERSHIP_PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort members"
              >
                <option value="expiryAsc">Expiry: Soonest First</option>
                <option value="nameAsc">Name: A to Z</option>
                <option value="paidDesc">Fee Paid: Highest</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table data-testid="members-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan &amp; Fee</th>
                  <th>Start → Expiry</th>
                  <th>Expiry Status</th>
                  <th>Floor</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: 34, color: '#64748b' }}>
                      No members match your current search or filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member) => (
                    <tr key={member.id} data-testid={`member-row-${member.id}`}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{member.fullName}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {member.id} · {member.email}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Age {member.age} · {member.phone}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600 }}>{member.planName}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {member.durationMonths} mo · ${member.totalPaid.toFixed(2)}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{member.expiryDate}</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                          Started {member.startDate}
                        </div>
                      </td>

                      <td>{renderStatusPill(member.status, member.daysRemaining)}</td>

                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${member.checkedIn ? 'btn-accent' : 'btn-outline'}`}
                          onClick={() => onToggleCheckIn(member.id)}
                          data-testid={`checkin-btn-${member.id}`}
                        >
                          {member.checkedIn ? <LogOut size={13} /> : <LogIn size={13} />}
                          {member.checkedIn ? 'On Floor' : 'Check In'}
                        </button>
                      </td>

                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Renew Membership"
                            onClick={() => onOpenRenew(member)}
                            data-testid={`renew-btn-${member.id}`}
                          >
                            <RefreshCw size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title={member.frozen ? 'Unfreeze Pass' : 'Freeze Pass'}
                            onClick={() => onToggleFreeze(member.id)}
                            data-testid={`freeze-btn-${member.id}`}
                          >
                            {member.frozen ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit Member"
                            onClick={() => onOpenEdit(member)}
                            data-testid={`edit-btn-${member.id}`}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Digital Pass & Receipt"
                            onClick={() => onOpenPass(member)}
                            data-testid={`pass-btn-${member.id}`}
                          >
                            <QrCode size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete Member"
                            onClick={() => onOpenDelete(member)}
                            data-testid={`delete-btn-${member.id}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
