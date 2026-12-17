import { useState } from 'react';
import { Check, Clock, Sparkles } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../utils/membershipLogic';
import { ScrollReveal, StaggerCard, StaggerGrid } from './ScrollReveal';

export function PlansSection({ selectedPlanId, onSelectPlan }) {
  const [billingPreview, setBillingPreview] = useState(1); // 1, 6, or 12 months preview

  const discountLabel =
    billingPreview === 12 ? '15% Annual Savings' : billingPreview === 6 ? '10% Semi-Annual Savings' : 'Standard Monthly';

  const getDiscountedMonthly = (basePrice) => {
    if (billingPreview === 12) return (basePrice * 0.85).toFixed(2);
    if (billingPreview === 6) return (basePrice * 0.9).toFixed(2);
    return basePrice.toFixed(0);
  };

  return (
    <section id="plans" className="section">
      <div className="container">
        <ScrollReveal>
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} />
                Transparent Membership Tiers
              </div>
              <h2 className="section-title">Choose a Plan Built for Every Member</h2>
              <p className="section-subtitle">
                Preview monthly, 6-month, or annual rates. Selecting any plan
                pre-fills the real-time fee calculator below.
              </p>
            </div>

            <div className="tab-group" role="tablist" aria-label="Billing cycle preview">
              {[
                { months: 1, label: 'Monthly' },
                { months: 6, label: '6 Months (-10%)' },
                { months: 12, label: '12 Months (-15%)' }
              ].map((opt) => (
                <button
                  key={opt.months}
                  type="button"
                  className={`tab-btn ${billingPreview === opt.months ? 'active' : ''}`}
                  onClick={() => setBillingPreview(opt.months)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid-4">
          {MEMBERSHIP_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <StaggerCard
                key={plan.id}
                className={`plan-card ${isSelected ? 'selected' : ''}`}
              >
                <div>
                  <span
                    className="plan-badge"
                    style={{ background: `${plan.accent}15`, color: plan.accent }}
                  >
                    {plan.badge}
                  </span>
                  <h3 style={{ fontSize: '1.2rem' }}>{plan.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 4 }}>
                    {plan.tagline}
                  </p>

                  <div className="plan-price">
                    ${getDiscountedMonthly(plan.monthlyPrice)}
                    <span> / month</span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: '#475569', fontWeight: 600 }}>
                    <Clock size={13} />
                    {plan.accessHours} · {discountLabel}
                  </div>

                  <ul className="feature-list">
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <Check size={15} color={plan.accent} style={{ flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#register"
                  className={`btn ${isSelected ? 'btn-accent' : 'btn-outline'}`}
                  onClick={() => onSelectPlan(plan.id, billingPreview)}
                  data-testid={`select-plan-${plan.id}`}
                >
                  {isSelected ? 'Selected in Calculator' : 'Select Plan'}
                </a>
              </StaggerCard>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
