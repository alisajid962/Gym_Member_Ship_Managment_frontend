import { Calculator, CheckCircle2, Tag, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  ADDONS_CATALOG,
  MEMBERSHIP_PLANS,
  calculateExpiryDate,
  calculateMembershipFee
} from '../utils/membershipLogic';
import { ScrollReveal } from './ScrollReveal';

export function RegistrationForm({
  formData,
  formErrors,
  onChangeField,
  onToggleAddOn,
  onSubmit
}) {
  const fee = calculateMembershipFee({
    planId: formData.planId,
    durationMonths: formData.durationMonths,
    age: formData.age,
    promoCode: formData.promoCode,
    addOnIds: formData.addOnIds
  });

  const computedExpiry = calculateExpiryDate(
    formData.startDate,
    formData.durationMonths
  );

  return (
    <section id="register" className="section section-subtle">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <UserPlus size={14} />
                Enrollment &amp; Live Fee Engine
              </div>
              <h2 className="section-title">Register Member &amp; Calculate Fee</h2>
              <p className="section-subtitle">
                Enter member details, select plan duration and add-ons, and apply
                promo codes (<code>FIT10</code>, <code>NEWYEAR20</code>,{' '}
                <code>STUDENT15</code>). Seniors (65+) automatically receive a 15%
                discount.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="reg-grid">
            {/* Registration Form */}
            <form className="card" onSubmit={onSubmit} noValidate data-testid="registration-form">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className={`input ${formErrors.fullName ? 'error' : ''}`}
                    placeholder="e.g., Hamza Mansoor"
                    value={formData.fullName}
                    onChange={(e) => onChangeField('fullName', e.target.value)}
                    data-testid="input-fullname"
                  />
                  {formErrors.fullName && (
                    <span className="error-text" data-testid="error-fullname">
                      {formErrors.fullName}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={`input ${formErrors.email ? 'error' : ''}`}
                    placeholder="e.g., hamza@samplemail.edu"
                    value={formData.email}
                    onChange={(e) => onChangeField('email', e.target.value)}
                    data-testid="input-email"
                  />
                  {formErrors.email && (
                    <span className="error-text" data-testid="error-email">
                      {formErrors.email}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className={`input ${formErrors.phone ? 'error' : ''}`}
                    placeholder="e.g., 0300-1234567"
                    value={formData.phone}
                    onChange={(e) => onChangeField('phone', e.target.value)}
                    data-testid="input-phone"
                  />
                  {formErrors.phone && (
                    <span className="error-text" data-testid="error-phone">
                      {formErrors.phone}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="age">Age (16 – 100) *</label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="16"
                    max="100"
                    className={`input ${formErrors.age ? 'error' : ''}`}
                    value={formData.age}
                    onChange={(e) => onChangeField('age', e.target.value)}
                    data-testid="input-age"
                  />
                  {formErrors.age && (
                    <span className="error-text" data-testid="error-age">
                      {formErrors.age}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="planId">Membership Plan *</label>
                  <select
                    id="planId"
                    name="planId"
                    className={`select ${formErrors.planId ? 'error' : ''}`}
                    value={formData.planId}
                    onChange={(e) => onChangeField('planId', e.target.value)}
                    data-testid="select-plan"
                  >
                    {MEMBERSHIP_PLANS.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} (${plan.monthlyPrice}/mo)
                      </option>
                    ))}
                  </select>
                  {formErrors.planId && (
                    <span className="error-text" data-testid="error-planId">
                      {formErrors.planId}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="durationMonths">Duration (1 – 24 Months) *</label>
                  <input
                    id="durationMonths"
                    name="durationMonths"
                    type="number"
                    min="1"
                    max="24"
                    className={`input ${formErrors.durationMonths ? 'error' : ''}`}
                    value={formData.durationMonths}
                    onChange={(e) => onChangeField('durationMonths', e.target.value)}
                    data-testid="input-duration"
                  />
                  {formErrors.durationMonths && (
                    <span className="error-text" data-testid="error-duration">
                      {formErrors.durationMonths}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="startDate">Start Date *</label>
                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    className={`input ${formErrors.startDate ? 'error' : ''}`}
                    value={formData.startDate}
                    onChange={(e) => onChangeField('startDate', e.target.value)}
                    data-testid="input-startdate"
                  />
                  {formErrors.startDate && (
                    <span className="error-text" data-testid="error-startdate">
                      {formErrors.startDate}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="promoCode">Promo Code (Optional)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="promoCode"
                      name="promoCode"
                      type="text"
                      className="input"
                      placeholder="FIT10, NEWYEAR20, STUDENT15"
                      value={formData.promoCode}
                      onChange={(e) => onChangeField('promoCode', e.target.value)}
                      data-testid="input-promo"
                    />
                  </div>
                  {fee.valid && fee.promoStatus === 'applied' && (
                    <span style={{ fontSize: '0.76rem', color: '#059669', fontWeight: 600 }} data-testid="promo-feedback">
                      Code {fee.appliedPromoCode} applied ({Math.round(fee.promoDiscountRate * 100)}% off)
                    </span>
                  )}
                  {fee.valid && fee.promoStatus === 'invalid' && (
                    <span style={{ fontSize: '0.76rem', color: '#d97706', fontWeight: 600 }} data-testid="promo-feedback">
                      Unrecognized promo code — 0% promo discount applied
                    </span>
                  )}
                </div>

                <div className="field full">
                  <label htmlFor="emergencyContact">Emergency Contact (Optional)</label>
                  <input
                    id="emergencyContact"
                    name="emergencyContact"
                    type="text"
                    className="input"
                    placeholder="Name & phone (e.g., Salman Khan 0300-9988776)"
                    value={formData.emergencyContact}
                    onChange={(e) => onChangeField('emergencyContact', e.target.value)}
                    data-testid="input-emergency"
                  />
                </div>

                <div className="field full">
                  <label>Optional Monthly Add-Ons</label>
                  <div className="addon-pills">
                    {ADDONS_CATALOG.map((addon) => {
                      const active = formData.addOnIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          className={`addon-btn ${active ? 'active' : ''}`}
                          onClick={() => onToggleAddOn(addon.id)}
                          data-testid={`addon-${addon.id}`}
                        >
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: active ? '#1d4ed8' : '#0f172a' }}>
                            {addon.name}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: 3 }}>
                            +${addon.monthlyPrice}/mo
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 22, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-accent"
                  data-testid="submit-registration"
                >
                  <CheckCircle2 size={17} />
                  Complete Registration
                </button>
              </div>
            </form>

            {/* Real-Time Fee Calculator Summary */}
            <div className="calculator-panel" data-testid="fee-calculator-panel">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                    <Calculator size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.08rem' }}>Real-Time Fee Summary</h3>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      Instant discount &amp; expiry computation
                    </div>
                  </div>
                </div>
                <Tag size={17} color="#64748b" />
              </div>

              {!fee.valid ? (
                <div style={{ padding: 16, borderRadius: 12, background: '#fff1f2', color: '#be123c', fontSize: '0.86rem', fontWeight: 600 }} data-testid="fee-error-banner">
                  {fee.error}
                </div>
              ) : (
                <>
                  <div className="calc-row">
                    <span>
                      {fee.planName} (${fee.monthlyPrice} × {fee.months} mo)
                    </span>
                    <strong data-testid="calc-base-subtotal">${fee.baseSubtotal.toFixed(2)}</strong>
                  </div>

                  {fee.durationDiscountAmount > 0 && (
                    <div className="calc-row discount">
                      <span>Duration Tier Discount ({Math.round(fee.durationDiscountRate * 100)}%)</span>
                      <span>-${fee.durationDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {fee.seniorDiscountAmount > 0 && (
                    <div className="calc-row discount">
                      <span>Senior Citizen Discount (15%)</span>
                      <span>-${fee.seniorDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {fee.promoDiscountAmount > 0 && (
                    <div className="calc-row discount">
                      <span>Promo ({fee.appliedPromoCode})</span>
                      <span>-${fee.promoDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {fee.addOnsTotal > 0 && (
                    <div className="calc-row">
                      <span>Selected Add-Ons ({fee.months} mo)</span>
                      <span>+${fee.addOnsTotal.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="calc-row">
                    <span>Service Tax (5%)</span>
                    <span>${fee.taxAmount.toFixed(2)}</span>
                  </div>

                  <div className="calc-total">
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Payable</div>
                      <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                        Expires on: <strong data-testid="calc-expiry-date">{computedExpiry || '—'}</strong>
                      </div>
                    </div>
                    <motion.div
                      key={fee.grandTotal}
                      initial={{ scale: 0.94, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      style={{
                        fontFamily: 'Plus Jakarta Sans, sans-serif',
                        fontSize: '1.95rem',
                        fontWeight: 800,
                        color: '#0f172a'
                      }}
                      data-testid="calc-grand-total"
                    >
                      ${fee.grandTotal.toFixed(2)}
                    </motion.div>
                  </div>
                </>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
