import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QrCode, RefreshCw, ShieldAlert, X } from 'lucide-react';
import {
  MEMBERSHIP_PLANS,
  calculateExpiryDate,
  calculateMembershipFee
} from '../utils/membershipLogic';

function ModalFrame({ title, onClose, children }) {
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-card"
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.15rem' }}>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function RenewModal({ member, referenceDate, onClose, onConfirmRenew }) {
  const [planId, setPlanId] = useState(member.planId);
  const [durationMonths, setDurationMonths] = useState(6);
  const [promoCode, setPromoCode] = useState('');

  // Renew from either current expiry (if active) or referenceDate (if expired)
  const baseStart = member.expiryDate > referenceDate ? member.expiryDate : referenceDate;
  const newExpiry = calculateExpiryDate(baseStart, durationMonths);
  const fee = calculateMembershipFee({
    planId,
    durationMonths,
    age: member.age,
    promoCode,
    addOnIds: member.addOnIds || []
  });

  return (
    <ModalFrame title={`Renew Pass — ${member.fullName}`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="field">
          <label htmlFor="renewPlan">Membership Plan</label>
          <select
            id="renewPlan"
            className="select"
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
          >
            {MEMBERSHIP_PLANS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (${p.monthlyPrice}/mo)
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="renewDuration">Extension Duration (Months)</label>
          <select
            id="renewDuration"
            className="select"
            value={durationMonths}
            onChange={(e) => setDurationMonths(Number(e.target.value))}
          >
            <option value={1}>1 Month</option>
            <option value={3}>3 Months</option>
            <option value={6}>6 Months (10% Off)</option>
            <option value={12}>12 Months (15% Off)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="renewPromo">Promo Code (Optional)</label>
          <input
            id="renewPromo"
            className="input"
            placeholder="FIT10, NEWYEAR20..."
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
          />
        </div>

        {fee.valid && (
          <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 6 }}>
              <span>New Expiry Date:</span>
              <strong>{newExpiry}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.96rem', fontWeight: 700 }}>
              <span>Renewal Amount (incl. tax):</span>
              <span style={{ color: '#2563eb' }}>${fee.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-accent"
            disabled={!fee.valid}
            onClick={() => onConfirmRenew(member.id, planId, durationMonths, newExpiry, fee.grandTotal)}
            data-testid="confirm-renew-btn"
          >
            <RefreshCw size={15} />
            Confirm Renewal
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

export function EditMemberModal({ member, onClose, onSave }) {
  const [fullName, setFullName] = useState(member.fullName);
  const [email, setEmail] = useState(member.email);
  const [phone, setPhone] = useState(member.phone);
  const [age, setAge] = useState(member.age);
  const [emergencyContact, setEmergencyContact] = useState(member.emergencyContact || '');
  const [error, setError] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (fullName.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid name (3+ chars) and email address.');
      return;
    }
    if (Number(age) < 16 || Number(age) > 100) {
      setError('Age must be between 16 and 100.');
      return;
    }
    onSave(member.id, {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      age: Number(age),
      emergencyContact: emergencyContact.trim()
    });
  };

  return (
    <ModalFrame title={`Edit Member — ${member.id}`} onClose={onClose}>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {error && <div className="error-text">{error}</div>}
        <div className="field">
          <label htmlFor="editName">Full Name</label>
          <input id="editName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="editEmail">Email</label>
          <input id="editEmail" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="editPhone">Phone</label>
            <input id="editPhone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="editAge">Age</label>
            <input id="editAge" type="number" className="input" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="editEmergency">Emergency Contact</label>
          <input
            id="editEmergency"
            className="input"
            value={emergencyContact}
            onChange={(e) => setEmergencyContact(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" data-testid="save-edit-btn">Save Changes</button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function DigitalPassModal({ member, onClose }) {
  const plan = MEMBERSHIP_PLANS.find((p) => p.id === member.planId);

  return (
    <ModalFrame title="Digital Membership Pass & Receipt" onClose={onClose}>
      <div
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: 18,
          padding: 20,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              PulseCore Digital Pass
            </div>
            <h4 style={{ fontSize: '1.25rem', marginTop: 2 }}>{member.fullName}</h4>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{member.id}</div>
          </div>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: '#0f172a', color: '#ffffff', display: 'grid', placeItems: 'center' }}>
            <QrCode size={36} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, paddingTop: 12, borderTop: '1px dashed #cbd5e1', fontSize: '0.84rem' }}>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Plan</div>
            <strong>{plan ? plan.name : member.planId}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Duration</div>
            <strong>{member.durationMonths} Month(s)</strong>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Valid From</div>
            <strong>{member.startDate}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Expires On</div>
            <strong>{member.expiryDate}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Total Paid</div>
            <strong>${member.totalPaid.toFixed(2)}</strong>
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Promo Code</div>
            <strong>{member.promoCode || 'None'}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
        <button type="button" className="btn btn-outline" onClick={() => window.print()}>
          Print Pass
        </button>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </ModalFrame>
  );
}

export function DeleteConfirmModal({ member, onClose, onConfirm }) {
  return (
    <ModalFrame title="Remove Member Record" onClose={onClose}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 18 }}>
        <div className="kpi-icon" style={{ background: '#fff1f2', color: '#e11d48', flexShrink: 0 }}>
          <ShieldAlert size={20} />
        </div>
        <div style={{ fontSize: '0.92rem', color: '#334155' }}>
          Are you sure you want to delete <strong>{member.fullName}</strong> ({member.id})?
          This action removes the member from the active roster and class bookings.
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button
          type="button"
          className="btn btn-soft-danger"
          onClick={() => onConfirm(member.id)}
          data-testid="confirm-delete-btn"
        >
          Delete Member
        </button>
      </div>
    </ModalFrame>
  );
}

export function ModalHost({
  modalState,
  referenceDate,
  onClose,
  onConfirmRenew,
  onSaveEdit,
  onConfirmDelete
}) {
  return (
    <AnimatePresence>
      {modalState?.type === 'renew' && (
        <RenewModal
          member={modalState.member}
          referenceDate={referenceDate}
          onClose={onClose}
          onConfirmRenew={onConfirmRenew}
        />
      )}
      {modalState?.type === 'edit' && (
        <EditMemberModal
          member={modalState.member}
          onClose={onClose}
          onSave={onSaveEdit}
        />
      )}
      {modalState?.type === 'pass' && (
        <DigitalPassModal member={modalState.member} onClose={onClose} />
      )}
      {modalState?.type === 'delete' && (
        <DeleteConfirmModal
          member={modalState.member}
          onClose={onClose}
          onConfirm={onConfirmDelete}
        />
      )}
    </AnimatePresence>
  );
}
