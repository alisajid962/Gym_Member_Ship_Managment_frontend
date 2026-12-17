/**
 * Core pure business logic for PulseCore Gym Membership Management System.
 * Kept framework-agnostic so both React UI and White-Box / Unit tests can import it directly.
 */

export const MEMBERSHIP_PLANS = [
  {
    id: 'student',
    name: 'Student / Off-Peak',
    tagline: 'Smart weekday & off-peak access for learners',
    monthlyPrice: 22,
    badge: 'Value',
    accent: '#0EA5E9',
    accessHours: '6:00 AM – 4:00 PM',
    features: [
      'Cardio & Free Weights Zone',
      'Digital QR Check-In Pass',
      '2 Group Classes / month',
      'Progress & Check-In History'
    ]
  },
  {
    id: 'starter',
    name: 'Starter Flex',
    tagline: 'Essential 24/7 gym floor access with zero clutter',
    monthlyPrice: 29,
    badge: 'Popular',
    accent: '#2563EB',
    accessHours: '24/7 All-Day Access',
    features: [
      'Unlimited Cardio & Strength Floor',
      'Digital QR Pass & Locker Access',
      '4 Group Classes / month',
      'Monthly Fitness Assessment'
    ]
  },
  {
    id: 'pro',
    name: 'Pro Performance',
    tagline: 'Full studio classes, recovery lounge & priority booking',
    monthlyPrice: 49,
    badge: 'Recommended',
    accent: '#10B981',
    accessHours: '24/7 Priority Access',
    features: [
      'Everything in Starter Flex',
      'Unlimited HIIT, Spin & Yoga Classes',
      'Recovery Lounge & Infrared Sauna',
      '1 Guest Pass / month'
    ]
  },
  {
    id: 'elite',
    name: 'Elite All-Access',
    tagline: 'Dedicated coaching, body composition scans & VIP perks',
    monthlyPrice: 79,
    badge: 'VIP',
    accent: '#6366F1',
    accessHours: '24/7 VIP Concierge',
    features: [
      'Everything in Pro Performance',
      'Bi-Weekly 1-on-1 Coach Check-Ins',
      'Unlimited Body Composition Scans',
      'Complimentary Towel & Private Locker'
    ]
  }
];

export const ADDONS_CATALOG = [
  { id: 'pt', name: 'Personal Trainer Pack (4x/mo)', monthlyPrice: 45 },
  { id: 'locker', name: 'Dedicated Locker & Towel Service', monthlyPrice: 12 },
  { id: 'nutrition', name: 'Nutrition & InBody Scan Plan', monthlyPrice: 18 }
];

export const PROMO_CODES = {
  FIT10: { rate: 0.1, label: '10% Fit Start Discount' },
  NEWYEAR20: { rate: 0.2, label: '20% Seasonal Campaign' },
  STUDENT15: { rate: 0.15, label: '15% Campus Promo' }
};

export const TAX_RATE = 0.05; // 5% service tax

/**
 * Primary White-Box Testing Target Function (Task 5).
 * Calculates total membership fee, discounts, add-ons, and tax using explicit decision branches.
 *
 * Control Flow Decision Nodes:
 *   D1: Plan & Duration validity check (durationMonths < 1 || durationMonths > 24 || !plan)
 *   D2: Age eligibility check (age < 16 || age > 100)
 *   D3: Duration tier discount (>= 12 months -> 15%, >= 6 months -> 10%, else 0%)
 *   D4: Senior citizen discount (age >= 65 -> 15%)
 *   D5: Promo code evaluation (valid code vs unknown code vs empty)
 *   D6: Add-ons inclusion check (addOnIds.length > 0)
 */
export function calculateMembershipFee({
  planId,
  durationMonths,
  age,
  promoCode = '',
  addOnIds = []
}) {
  const plan = MEMBERSHIP_PLANS.find((p) => p.id === planId);
  const months = Number(durationMonths);
  const memberAge = Number(age);

  // D1: Validate plan and duration boundaries (1..24 months)
  if (!plan || Number.isNaN(months) || months < 1 || months > 24) {
    return {
      valid: false,
      error: 'Select a valid plan and duration between 1 and 24 months.'
    };
  }

  // D2: Validate member age boundaries (16..100 years)
  if (Number.isNaN(memberAge) || memberAge < 16 || memberAge > 100) {
    return {
      valid: false,
      error: 'Member age must be between 16 and 100 years.'
    };
  }

  const baseSubtotal = plan.monthlyPrice * months;

  // D3: Duration discount tier
  let durationDiscountRate = 0;
  if (months >= 12) {
    durationDiscountRate = 0.15;
  } else if (months >= 6) {
    durationDiscountRate = 0.1;
  }

  // D4: Senior discount (age 65+)
  let seniorDiscountRate = 0;
  if (memberAge >= 65) {
    seniorDiscountRate = 0.15;
  }

  // D5: Promo code validation
  const normalizedPromo = String(promoCode || '').trim().toUpperCase();
  let promoDiscountRate = 0;
  let promoStatus = 'none'; // 'none' | 'applied' | 'invalid'

  if (normalizedPromo !== '') {
    if (PROMO_CODES[normalizedPromo]) {
      promoDiscountRate = PROMO_CODES[normalizedPromo].rate;
      promoStatus = 'applied';
    } else {
      promoStatus = 'invalid';
    }
  }

  // D6: Optional monthly add-ons
  let addOnsMonthly = 0;
  if (Array.isArray(addOnIds) && addOnIds.length > 0) {
    for (const id of addOnIds) {
      const addon = ADDONS_CATALOG.find((a) => a.id === id);
      if (addon) {
        addOnsMonthly += addon.monthlyPrice;
      }
    }
  }

  const addOnsTotal = addOnsMonthly * months;
  const durationDiscountAmount = roundCurrency(baseSubtotal * durationDiscountRate);
  const seniorDiscountAmount = roundCurrency(baseSubtotal * seniorDiscountRate);
  const promoDiscountAmount = roundCurrency(baseSubtotal * promoDiscountRate);
  const totalDiscount = roundCurrency(
    durationDiscountAmount + seniorDiscountAmount + promoDiscountAmount
  );

  // Cap discount at 45% of baseSubtotal so fee never becomes negative
  const maxAllowedDiscount = roundCurrency(baseSubtotal * 0.45);
  const appliedDiscount = Math.min(totalDiscount, maxAllowedDiscount);

  const taxableSubtotal = roundCurrency(baseSubtotal - appliedDiscount + addOnsTotal);
  const taxAmount = roundCurrency(taxableSubtotal * TAX_RATE);
  const grandTotal = roundCurrency(taxableSubtotal + taxAmount);

  return {
    valid: true,
    planName: plan.name,
    monthlyPrice: plan.monthlyPrice,
    months,
    baseSubtotal,
    durationDiscountRate,
    durationDiscountAmount,
    seniorDiscountRate,
    seniorDiscountAmount,
    promoDiscountRate,
    promoDiscountAmount,
    promoStatus,
    appliedPromoCode: promoStatus === 'applied' ? normalizedPromo : null,
    addOnsTotal,
    appliedDiscount,
    taxableSubtotal,
    taxAmount,
    grandTotal
  };
}

export function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Computes expiry ISO date string (YYYY-MM-DD) from startDate and durationMonths.
 */
export function calculateExpiryDate(startDateStr, durationMonths) {
  const start = new Date(`${startDateStr}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return '';
  }
  const expiry = new Date(start);
  expiry.setMonth(expiry.getMonth() + Number(durationMonths));
  return expiry.toISOString().split('T')[0];
}

/**
 * Evaluates a member's real-time membership status relative to a reference date.
 * Returns { status: 'Active' | 'Expiring Soon' | 'Expired' | 'Frozen', daysRemaining: number }
 */
export function evaluateMembershipStatus(member, referenceDateStr) {
  const refDate = new Date(`${referenceDateStr}T00:00:00`);
  const expDate = new Date(`${member.expiryDate}T00:00:00`);
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil((expDate.getTime() - refDate.getTime()) / msPerDay);

  if (member.frozen) {
    return { status: 'Frozen', daysRemaining };
  }
  if (daysRemaining < 0) {
    return { status: 'Expired', daysRemaining };
  }
  if (daysRemaining <= 7) {
    return { status: 'Expiring Soon', daysRemaining };
  }
  return { status: 'Active', daysRemaining };
}

/**
 * Validates member registration form fields (used for Black-Box & UI validation).
 */
export function validateMemberInput(formData, existingMembers = [], editingId = null) {
  const errors = {};
  const fullName = String(formData.fullName || '').trim();
  const email = String(formData.email || '').trim().toLowerCase();
  const phone = String(formData.phone || '').trim();
  const age = Number(formData.age);
  const durationMonths = Number(formData.durationMonths);

  if (fullName.length < 3 || !/^[a-zA-Z\s.'-]+$/.test(fullName)) {
    errors.fullName = 'Enter a valid full name (at least 3 letters, no numbers).';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address (e.g., alex@example.com).';
  } else {
    const duplicate = existingMembers.find(
      (m) => m.email.toLowerCase() === email && m.id !== editingId
    );
    if (duplicate) {
      errors.email = 'A member with this email address is already registered.';
    }
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid phone number (10 to 15 digits).';
  }

  if (Number.isNaN(age) || age < 16 || age > 100) {
    errors.age = 'Age must be between 16 and 100.';
  }

  if (!formData.planId || !MEMBERSHIP_PLANS.some((p) => p.id === formData.planId)) {
    errors.planId = 'Please select a membership plan.';
  }

  if (Number.isNaN(durationMonths) || durationMonths < 1 || durationMonths > 24) {
    errors.durationMonths = 'Duration must be between 1 and 24 months.';
  }

  if (!formData.startDate) {
    errors.startDate = 'Please select a valid start date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
