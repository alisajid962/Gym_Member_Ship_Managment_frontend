/**
 * Fictional sample dataset for PulseCore Gym Membership Management System.
 * Strictly uses fictional/sample data per SQE project requirements.
 */

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function addDaysISO(baseDateStr, offsetDays) {
  const d = new Date(`${baseDateStr}T00:00:00`);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function createInitialMembers(referenceDateStr) {
  return [
    {
      id: 'MEM-1001',
      fullName: 'Amina Tariq',
      email: 'amina.tariq@samplemail.edu',
      phone: '0300-4521890',
      age: 23,
      emergencyContact: 'Tariq Mahmood (0300-1112233)',
      planId: 'pro',
      durationMonths: 12,
      startDate: addDaysISO(referenceDateStr, -240),
      expiryDate: addDaysISO(referenceDateStr, 125),
      addOnIds: ['locker'],
      promoCode: 'FIT10',
      totalPaid: 611.98,
      checkedIn: true,
      lastCheckIn: 'Today, 07:45 PM',
      frozen: false
    },
    {
      id: 'MEM-1002',
      fullName: 'Bilal Hassan',
      email: 'bilal.hassan@samplemail.edu',
      phone: '0321-8894120',
      age: 29,
      emergencyContact: 'Sara Hassan (0321-7789001)',
      planId: 'elite',
      durationMonths: 6,
      startDate: addDaysISO(referenceDateStr, -176),
      expiryDate: addDaysISO(referenceDateStr, 4),
      addOnIds: ['pt', 'nutrition'],
      promoCode: '',
      totalPaid: 844.83,
      checkedIn: true,
      lastCheckIn: 'Today, 08:02 PM',
      frozen: false
    },
    {
      id: 'MEM-1003',
      fullName: 'Zainab Farooq',
      email: 'zainab.f@samplemail.edu',
      phone: '0333-9023411',
      age: 21,
      emergencyContact: 'Farooq Ali (0333-4455667)',
      planId: 'student',
      durationMonths: 3,
      startDate: addDaysISO(referenceDateStr, -95),
      expiryDate: addDaysISO(referenceDateStr, -5),
      addOnIds: [],
      promoCode: 'STUDENT15',
      totalPaid: 58.91,
      checkedIn: false,
      lastCheckIn: '6 days ago',
      frozen: false
    },
    {
      id: 'MEM-1004',
      fullName: 'Omar Siddiqui',
      email: 'omar.siddiqui@samplemail.edu',
      phone: '0345-6123987',
      age: 67,
      emergencyContact: 'Nadia Siddiqui (0345-9988112)',
      planId: 'starter',
      durationMonths: 12,
      startDate: addDaysISO(referenceDateStr, -60),
      expiryDate: addDaysISO(referenceDateStr, 305),
      addOnIds: ['locker'],
      promoCode: '',
      totalPaid: 407.11,
      checkedIn: false,
      lastCheckIn: 'Yesterday, 09:15 AM',
      frozen: false
    },
    {
      id: 'MEM-1005',
      fullName: 'Hira Naveed',
      email: 'hira.naveed@samplemail.edu',
      phone: '0312-7745123',
      age: 26,
      emergencyContact: 'Naveed Iqbal (0312-3344556)',
      planId: 'pro',
      durationMonths: 6,
      startDate: addDaysISO(referenceDateStr, -178),
      expiryDate: addDaysISO(referenceDateStr, 2),
      addOnIds: ['nutrition'],
      promoCode: 'NEWYEAR20',
      totalPaid: 360.36,
      checkedIn: true,
      lastCheckIn: 'Today, 07:18 PM',
      frozen: false
    },
    {
      id: 'MEM-1006',
      fullName: 'Daniyal Raza',
      email: 'daniyal.raza@samplemail.edu',
      phone: '0301-5567892',
      age: 34,
      emergencyContact: 'Kamran Raza (0301-9900112)',
      planId: 'starter',
      durationMonths: 1,
      startDate: addDaysISO(referenceDateStr, -12),
      expiryDate: addDaysISO(referenceDateStr, 18),
      addOnIds: [],
      promoCode: '',
      totalPaid: 30.45,
      checkedIn: false,
      lastCheckIn: '2 days ago',
      frozen: true
    }
  ];
}

export const INITIAL_CLASSES = [
  {
    id: 'CLS-01',
    title: 'HIIT Metabolic Burn',
    trainer: 'Coach Hamza K.',
    time: '06:30 PM – 07:15 PM',
    zone: 'Functional Turf',
    intensity: 'High',
    capacity: 18,
    enrolledIds: ['MEM-1001', 'MEM-1005']
  },
  {
    id: 'CLS-02',
    title: 'Powerlifting Foundations',
    trainer: 'Coach Sana M.',
    time: '07:30 PM – 08:30 PM',
    zone: 'Strength Studio',
    intensity: 'Moderate-High',
    capacity: 12,
    enrolledIds: ['MEM-1002']
  },
  {
    id: 'CLS-03',
    title: 'Spin & Endurance Sprint',
    trainer: 'Coach Rayyan A.',
    time: '08:00 AM – 08:45 AM',
    zone: 'Cardio Deck',
    intensity: 'High',
    capacity: 20,
    enrolledIds: ['MEM-1001', 'MEM-1004']
  },
  {
    id: 'CLS-04',
    title: 'Mobility & Recovery Flow',
    trainer: 'Coach Mehwish Z.',
    time: '09:00 AM – 09:45 AM',
    zone: 'Recovery Studio',
    intensity: 'Low-Moderate',
    capacity: 15,
    enrolledIds: ['MEM-1004', 'MEM-1005']
  }
];

export const INITIAL_ACTIVITY = [
  {
    id: 'ACT-1',
    type: 'checkin',
    message: 'Bilal Hassan (MEM-1002) checked in at Main Turnstile',
    time: '2 mins ago'
  },
  {
    id: 'ACT-2',
    type: 'checkin',
    message: 'Amina Tariq (MEM-1001) checked in — Pro Performance',
    time: '19 mins ago'
  },
  {
    id: 'ACT-3',
    type: 'warning',
    message: 'Hira Naveed (MEM-1005) membership expires in 2 days',
    time: '45 mins ago'
  },
  {
    id: 'ACT-4',
    type: 'renewal',
    message: 'Omar Siddiqui (MEM-1004) booked Spin & Endurance Sprint',
    time: '1 hr ago'
  }
];
