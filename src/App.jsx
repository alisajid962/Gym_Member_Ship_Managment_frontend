import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import {
  calculateExpiryDate,
  calculateMembershipFee,
  evaluateMembershipStatus,
  validateMemberInput
} from './utils/membershipLogic';
import {
  INITIAL_ACTIVITY,
  INITIAL_CLASSES,
  addDaysISO,
  createInitialMembers,
  getTodayISO
} from './utils/seedData';
import { ScrollProgressBar } from './components/ScrollReveal';
import { Navbar } from './components/Navbar';
import { HeroOverview } from './components/HeroOverview';
import { LiveFloorMonitor } from './components/LiveFloorMonitor';
import { PlansSection } from './components/PlansSection';
import { RegistrationForm } from './components/RegistrationForm';
import { MemberDirectory } from './components/MemberDirectory';
import { ClassesSchedule } from './components/ClassesSchedule';
import { ModalHost } from './components/Modals';

const STORAGE_KEYS = {
  members: 'pulsecore_members_v1',
  classes: 'pulsecore_classes_v1',
  refDate: 'pulsecore_refdate_v1'
};

const FLOOR_CAPACITY = 60;

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const today = useMemo(() => getTodayISO(), []);
  const [referenceDate, setReferenceDate] = useState(() =>
    loadStored(STORAGE_KEYS.refDate, today)
  );
  const [members, setMembers] = useState(() =>
    loadStored(STORAGE_KEYS.members, createInitialMembers(today))
  );
  const [classes, setClasses] = useState(() =>
    loadStored(STORAGE_KEYS.classes, INITIAL_CLASSES)
  );
  const [activityFeed, setActivityFeed] = useState(INITIAL_ACTIVITY);
  const [toasts, setToasts] = useState([]);
  const [modalState, setModalState] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: 24,
    emergencyContact: '',
    planId: 'pro',
    durationMonths: 6,
    startDate: today,
    promoCode: '',
    addOnIds: []
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.classes, JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.refDate, JSON.stringify(referenceDate));
  }, [referenceDate]);

  const pushToast = (message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const pushActivity = (message, type = 'checkin') => {
    const timeLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
    setActivityFeed((prev) => [
      { id: `ACT-${Date.now()}`, type, message, time: `At ${timeLabel}` },
      ...prev.slice(0, 14)
    ]);
  };

  const stats = useMemo(() => {
    let activeCount = 0;
    let expiringCount = 0;
    let expiredCount = 0;
    let checkedInCount = 0;
    let totalRevenue = 0;

    for (const m of members) {
      const { status } = evaluateMembershipStatus(m, referenceDate);
      if (status === 'Active') activeCount += 1;
      else if (status === 'Expiring Soon') {
        activeCount += 1;
        expiringCount += 1;
      } else if (status === 'Expired') {
        expiredCount += 1;
      }
      if (m.checkedIn) checkedInCount += 1;
      totalRevenue += Number(m.totalPaid || 0);
    }

    return {
      totalMembers: members.length,
      activeCount,
      expiringCount,
      expiredCount,
      checkedInCount,
      totalRevenue
    };
  }, [members, referenceDate]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleToggleAddOn = (addonId) => {
    setFormData((prev) => {
      const exists = prev.addOnIds.includes(addonId);
      return {
        ...prev,
        addOnIds: exists
          ? prev.addOnIds.filter((id) => id !== addonId)
          : [...prev.addOnIds, addonId]
      };
    });
  };

  const handleSelectPlanFromCards = (planId, durationMonths) => {
    setFormData((prev) => ({
      ...prev,
      planId,
      durationMonths: durationMonths || prev.durationMonths
    }));
    pushToast(`Selected ${planId.toUpperCase()} plan in calculator.`, 'info');
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const validation = validateMemberInput(formData, members);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      pushToast('Please fix the highlighted registration errors.', 'error');
      return;
    }

    const fee = calculateMembershipFee({
      planId: formData.planId,
      durationMonths: formData.durationMonths,
      age: formData.age,
      promoCode: formData.promoCode,
      addOnIds: formData.addOnIds
    });

    if (!fee.valid) {
      pushToast(fee.error, 'error');
      return;
    }

    const nextNum =
      members.reduce((max, m) => {
        const n = Number(m.id.replace('MEM-', ''));
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 1000) + 1;

    const newMember = {
      id: `MEM-${nextNum}`,
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      age: Number(formData.age),
      emergencyContact: formData.emergencyContact.trim(),
      planId: formData.planId,
      durationMonths: Number(formData.durationMonths),
      startDate: formData.startDate,
      expiryDate: calculateExpiryDate(formData.startDate, formData.durationMonths),
      addOnIds: [...formData.addOnIds],
      promoCode: fee.appliedPromoCode || '',
      totalPaid: fee.grandTotal,
      checkedIn: false,
      lastCheckIn: 'Not checked in yet',
      frozen: false
    };

    setMembers((prev) => [newMember, ...prev]);
    setFormErrors({});
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      email: '',
      phone: '',
      emergencyContact: '',
      promoCode: '',
      addOnIds: []
    }));

    pushActivity(
      `Registered ${newMember.fullName} (${newMember.id}) — $${newMember.totalPaid.toFixed(2)}`,
      'renewal'
    );
    pushToast(
      `${newMember.fullName} registered (${newMember.id}). Expires ${newMember.expiryDate}.`,
      'success'
    );
  };

  const handleToggleCheckIn = (memberIdOrQuery) => {
    const member = members.find(
      (m) => m.id.toLowerCase() === memberIdOrQuery.toLowerCase()
    );
    if (!member) {
      pushToast(`No member found for "${memberIdOrQuery}".`, 'error');
      return;
    }

    const { status } = evaluateMembershipStatus(member, referenceDate);

    if (!member.checkedIn) {
      if (status === 'Expired') {
        pushActivity(`Blocked check-in: ${member.fullName} (${member.id}) pass expired`, 'blocked');
        pushToast(`${member.fullName}'s pass is EXPIRED. Renew to allow entry.`, 'error');
        return;
      }
      if (status === 'Frozen') {
        pushActivity(`Blocked check-in: ${member.fullName} (${member.id}) pass is frozen`, 'blocked');
        pushToast(`${member.fullName}'s membership is FROZEN. Unfreeze first.`, 'warning');
        return;
      }
      if (stats.checkedInCount >= FLOOR_CAPACITY) {
        pushToast('Gym floor has reached maximum capacity.', 'warning');
        return;
      }
    }

    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id
          ? {
              ...m,
              checkedIn: !m.checkedIn,
              lastCheckIn: !m.checkedIn ? `Today, ${nowTime}` : m.lastCheckIn
            }
          : m
      )
    );

    if (!member.checkedIn) {
      pushActivity(`${member.fullName} (${member.id}) checked in at turnstile`, 'checkin');
      pushToast(`${member.fullName} checked in.`, 'success');
    } else {
      pushActivity(`${member.fullName} (${member.id}) checked out`, 'checkin');
      pushToast(`${member.fullName} checked out.`, 'info');
    }
  };

  const handleToggleFreeze = (memberId) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const nextFrozen = !m.frozen;
        pushActivity(
          `${m.fullName} (${m.id}) pass ${nextFrozen ? 'frozen' : 'unfrozen'}`,
          'warning'
        );
        pushToast(
          `${m.fullName}'s pass is now ${nextFrozen ? 'Frozen' : 'Unfrozen'}.`,
          'info'
        );
        return {
          ...m,
          frozen: nextFrozen,
          checkedIn: nextFrozen ? false : m.checkedIn
        };
      })
    );
  };

  const handleConfirmRenew = (memberId, planId, durationMonths, newExpiry, amountPaid) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        pushActivity(
          `Renewed ${m.fullName} (${m.id}) until ${newExpiry} (+$${amountPaid.toFixed(2)})`,
          'renewal'
        );
        pushToast(`${m.fullName} renewed through ${newExpiry}.`, 'success');
        return {
          ...m,
          planId,
          durationMonths,
          expiryDate: newExpiry,
          frozen: false,
          totalPaid: Number((m.totalPaid + amountPaid).toFixed(2))
        };
      })
    );
    setModalState(null);
  };

  const handleSaveEdit = (memberId, updates) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, ...updates } : m))
    );
    pushToast(`Updated details for ${updates.fullName}.`, 'success');
    setModalState(null);
  };

  const handleConfirmDelete = (memberId) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    setClasses((prev) =>
      prev.map((c) => ({
        ...c,
        enrolledIds: c.enrolledIds.filter((id) => id !== memberId)
      }))
    );
    if (target) {
      pushActivity(`Removed member ${target.fullName} (${target.id})`, 'warning');
      pushToast(`Removed ${target.fullName} from roster.`, 'info');
    }
    setModalState(null);
  };

  const handleToggleClassBooking = (classId, memberId) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const { status } = evaluateMembershipStatus(member, referenceDate);

    setClasses((prev) =>
      prev.map((cls) => {
        if (cls.id !== classId) return cls;
        const already = cls.enrolledIds.includes(memberId);
        if (!already && (status === 'Expired' || status === 'Frozen')) {
          pushToast(`Cannot book class: ${member.fullName}'s pass is ${status}.`, 'error');
          return cls;
        }
        if (!already && cls.enrolledIds.length >= cls.capacity) {
          pushToast(`${cls.title} is currently full.`, 'warning');
          return cls;
        }

        const nextIds = already
          ? cls.enrolledIds.filter((id) => id !== memberId)
          : [...cls.enrolledIds, memberId];

        pushActivity(
          `${member.fullName} ${already ? 'canceled' : 'booked'} ${cls.title}`,
          'checkin'
        );
        pushToast(
          `${member.fullName} ${already ? 'removed from' : 'booked into'} ${cls.title}.`,
          already ? 'info' : 'success'
        );
        return { ...cls, enrolledIds: nextIds };
      })
    );
  };

  const handleAdvanceWeek = () => {
    const nextDate = addDaysISO(referenceDate, 7);
    setReferenceDate(nextDate);
    pushActivity(`Simulated clock advanced +7 days to ${nextDate}`, 'warning');
    pushToast(`Simulated date moved to ${nextDate}. Expiry statuses updated.`, 'info');
  };

  const handleResetDemo = () => {
    const freshToday = getTodayISO();
    setReferenceDate(freshToday);
    setMembers(createInitialMembers(freshToday));
    setClasses(INITIAL_CLASSES);
    setActivityFeed(INITIAL_ACTIVITY);
    setFormErrors({});
    pushToast('Demo data reset to clean fictional baseline.', 'info');
  };

  const handleExportCSV = () => {
    const header = ['ID', 'Full Name', 'Email', 'Phone', 'Age', 'Plan', 'Start Date', 'Expiry Date', 'Total Paid'];
    const rows = members.map((m) => [
      m.id,
      `"${m.fullName}"`,
      m.email,
      m.phone,
      m.age,
      m.planId,
      m.startDate,
      m.expiryDate,
      m.totalPaid.toFixed(2)
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pulsecore-members-${referenceDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('Exported member roster to CSV.', 'success');
  };

  return (
    <>
      <ScrollProgressBar />
      <Navbar checkedInCount={stats.checkedInCount} capacity={FLOOR_CAPACITY} />

      <main>
        <HeroOverview
          stats={stats}
          referenceDate={referenceDate}
          onAdvanceWeek={handleAdvanceWeek}
          onResetDemo={handleResetDemo}
          onExportCSV={handleExportCSV}
        />

        <LiveFloorMonitor
          members={members}
          referenceDate={referenceDate}
          capacity={FLOOR_CAPACITY}
          activityFeed={activityFeed}
          onToggleCheckIn={handleToggleCheckIn}
        />

        <PlansSection
          selectedPlanId={formData.planId}
          onSelectPlan={handleSelectPlanFromCards}
        />

        <RegistrationForm
          formData={formData}
          formErrors={formErrors}
          onChangeField={handleFieldChange}
          onToggleAddOn={handleToggleAddOn}
          onSubmit={handleRegisterSubmit}
        />

        <MemberDirectory
          members={members}
          referenceDate={referenceDate}
          onToggleCheckIn={handleToggleCheckIn}
          onToggleFreeze={handleToggleFreeze}
          onOpenRenew={(member) => setModalState({ type: 'renew', member })}
          onOpenEdit={(member) => setModalState({ type: 'edit', member })}
          onOpenPass={(member) => setModalState({ type: 'pass', member })}
          onOpenDelete={(member) => setModalState({ type: 'delete', member })}
        />

        <ClassesSchedule
          classes={classes}
          members={members}
          onToggleClassBooking={handleToggleClassBooking}
        />
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <strong style={{ color: '#0f172a' }}>PulseCore Gym</strong> — Real-Time Gym Membership Management System
          </div>
          <div>
            SQE Final Lab Project · Fictional sample data only · Client-side persistence via localStorage
          </div>
        </div>
      </footer>

      <ModalHost
        modalState={modalState}
        referenceDate={referenceDate}
        onClose={() => setModalState(null)}
        onConfirmRenew={handleConfirmRenew}
        onSaveEdit={handleSaveEdit}
        onConfirmDelete={handleConfirmDelete}
      />

      <div className="toast-stack" aria-live="polite" data-testid="toast-stack">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              className={`toast ${toast.variant}`}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.22 }}
            >
              {toast.variant === 'error' ? (
                <AlertCircle size={18} color="#e11d48" style={{ flexShrink: 0, marginTop: 1 }} />
              ) : toast.variant === 'success' ? (
                <CheckCircle2 size={18} color="#10b981" style={{ flexShrink: 0, marginTop: 1 }} />
              ) : (
                <Info size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: 1 }} />
              )}
              <span>{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
