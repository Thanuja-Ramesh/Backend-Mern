import {
  DEFAULT_CATEGORY_BUDGETS,
  DEFAULT_PROFILE,
  STORAGE_KEYS,
} from './constants';

export function generateId(prefix = 'tx') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function buildOffsetDate(monthsAgo, dayOfMonth) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(dayOfMonth, maxDay);
  const finalDay =
    monthsAgo === 0 ? Math.min(clampedDay, now.getDate()) : clampedDay;
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(Math.max(1, finalDay)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildRecentDayOffset(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedData() {
  const incomes = [
    {
      id: generateId('inc'),
      category: 'Salary',
      amount: 85000,
      date: buildOffsetDate(0, 1),
      description: 'Monthly Tech Salary Credit',
      createdAt: Date.now() - 100000,
    },
    {
      id: generateId('inc'),
      category: 'Freelancing',
      amount: 18500,
      date: buildOffsetDate(0, 10),
      description: 'UI/UX Dashboard Design Sprint',
      createdAt: Date.now() - 90000,
    },
    {
      id: generateId('inc'),
      category: 'Investment Returns',
      amount: 4200,
      date: buildOffsetDate(0, 14),
      description: 'Nifty 50 Index Dividend Payout',
      createdAt: Date.now() - 80000,
    },
    {
      id: generateId('inc'),
      category: 'Salary',
      amount: 85000,
      date: buildOffsetDate(1, 1),
      description: 'Monthly Tech Salary Credit',
      createdAt: Date.now() - 200000,
    },
    {
      id: generateId('inc'),
      category: 'Business',
      amount: 14000,
      date: buildOffsetDate(1, 18),
      description: 'SaaS Template Licensing Revenue',
      createdAt: Date.now() - 190000,
    },
    {
      id: generateId('inc'),
      category: 'Salary',
      amount: 82000,
      date: buildOffsetDate(2, 1),
      description: 'Monthly Tech Salary Credit',
      createdAt: Date.now() - 300000,
    },
    {
      id: generateId('inc'),
      category: 'Freelancing',
      amount: 12000,
      date: buildOffsetDate(2, 20),
      description: 'React Landing Page Optimization',
      createdAt: Date.now() - 290000,
    },
    {
      id: generateId('inc'),
      category: 'Salary',
      amount: 82000,
      date: buildOffsetDate(3, 1),
      description: 'Monthly Tech Salary Credit',
      createdAt: Date.now() - 400000,
    },
    {
      id: generateId('inc'),
      category: 'Investment Returns',
      amount: 6500,
      date: buildOffsetDate(3, 15),
      description: 'Mutual Fund Quarterly Redemption',
      createdAt: Date.now() - 390000,
    },
    {
      id: generateId('inc'),
      category: 'Salary',
      amount: 82000,
      date: buildOffsetDate(4, 1),
      description: 'Monthly Tech Salary Credit',
      createdAt: Date.now() - 500000,
    },
    {
      id: generateId('inc'),
      category: 'Other',
      amount: 5500,
      date: buildOffsetDate(4, 22),
      description: 'Annual Cashback & Tax Refund',
      createdAt: Date.now() - 490000,
    },
  ];

  const expenses = [
    {
      id: generateId('exp'),
      category: 'Bills',
      amount: 6200,
      date: buildOffsetDate(0, 3),
      description: 'Electricity, Fiber Internet & Mobile Postpaid',
      createdAt: Date.now() - 95000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 4850,
      date: buildOffsetDate(0, 6),
      description: 'Monthly Organic Groceries & Essentials',
      createdAt: Date.now() - 90000,
    },
    {
      id: generateId('exp'),
      category: 'Education',
      amount: 3200,
      date: buildOffsetDate(0, 9),
      description: 'Frontend Architecture Course Subscription',
      createdAt: Date.now() - 85000,
    },
    {
      id: generateId('exp'),
      category: 'Shopping',
      amount: 4950,
      date: buildRecentDayOffset(6),
      description: 'Winter Jacket & Running Shoes',
      createdAt: Date.now() - 80000,
    },
    {
      id: generateId('exp'),
      category: 'Transportation',
      amount: 1450,
      date: buildRecentDayOffset(5),
      description: 'Metro Smart Card & Airport Cab',
      createdAt: Date.now() - 75000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 2250,
      date: buildRecentDayOffset(4),
      description: 'Weekend Team Dinner & Cafe',
      createdAt: Date.now() - 70000,
    },
    {
      id: generateId('exp'),
      category: 'Healthcare',
      amount: 1500,
      date: buildRecentDayOffset(3),
      description: 'Annual Dental Checkup & Pharmacy',
      createdAt: Date.now() - 65000,
    },
    {
      id: generateId('exp'),
      category: 'Entertainment',
      amount: 1800,
      date: buildRecentDayOffset(2),
      description: 'IMAX Movie Tickets & Streaming Bundle',
      createdAt: Date.now() - 60000,
    },
    {
      id: generateId('exp'),
      category: 'Shopping',
      amount: 2500,
      date: buildRecentDayOffset(1),
      description: 'Mechanical Keyboard Desk Accessories',
      createdAt: Date.now() - 55000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 1500,
      date: buildRecentDayOffset(0),
      description: 'Fresh Produce & Coffee Beans',
      createdAt: Date.now() - 50000,
    },
    {
      id: generateId('exp'),
      category: 'Transportation',
      amount: 950,
      date: buildRecentDayOffset(0),
      description: 'Fuel Refill',
      createdAt: Date.now() - 45000,
    },
    {
      id: generateId('exp'),
      category: 'Bills',
      amount: 8400,
      date: buildOffsetDate(1, 4),
      description: 'Home Utilities & Broadband',
      createdAt: Date.now() - 200000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 9200,
      date: buildOffsetDate(1, 11),
      description: 'Groceries & Dining Out',
      createdAt: Date.now() - 195000,
    },
    {
      id: generateId('exp'),
      category: 'Travel',
      amount: 11500,
      date: buildOffsetDate(1, 19),
      description: 'Weekend Hill Station Getaway',
      createdAt: Date.now() - 190000,
    },
    {
      id: generateId('exp'),
      category: 'Shopping',
      amount: 5800,
      date: buildOffsetDate(1, 24),
      description: 'Home Office Ergonomic Stand',
      createdAt: Date.now() - 185000,
    },
    {
      id: generateId('exp'),
      category: 'Bills',
      amount: 7900,
      date: buildOffsetDate(2, 5),
      description: 'Rent Maintenance & Utilities',
      createdAt: Date.now() - 300000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 8600,
      date: buildOffsetDate(2, 14),
      description: 'Supermarket & Weekly Lunches',
      createdAt: Date.now() - 295000,
    },
    {
      id: generateId('exp'),
      category: 'Healthcare',
      amount: 3400,
      date: buildOffsetDate(2, 21),
      description: 'Full Body Health Panel',
      createdAt: Date.now() - 290000,
    },
    {
      id: generateId('exp'),
      category: 'Transportation',
      amount: 3800,
      date: buildOffsetDate(2, 26),
      description: 'Fuel & Commute Pass',
      createdAt: Date.now() - 285000,
    },
    {
      id: generateId('exp'),
      category: 'Bills',
      amount: 8100,
      date: buildOffsetDate(3, 5),
      description: 'Utilities & Cloud Backups',
      createdAt: Date.now() - 400000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 7900,
      date: buildOffsetDate(3, 12),
      description: 'Monthly Groceries & Bakery',
      createdAt: Date.now() - 395000,
    },
    {
      id: generateId('exp'),
      category: 'Education',
      amount: 6400,
      date: buildOffsetDate(3, 17),
      description: 'Cloud Certification Exam Voucher',
      createdAt: Date.now() - 390000,
    },
    {
      id: generateId('exp'),
      category: 'Entertainment',
      amount: 2900,
      date: buildOffsetDate(3, 25),
      description: 'Concert Pass & Gaming',
      createdAt: Date.now() - 385000,
    },
    {
      id: generateId('exp'),
      category: 'Bills',
      amount: 7600,
      date: buildOffsetDate(4, 3),
      description: 'Electricity & Fiber Plan',
      createdAt: Date.now() - 500000,
    },
    {
      id: generateId('exp'),
      category: 'Food',
      amount: 8100,
      date: buildOffsetDate(4, 15),
      description: 'Groceries & Family Brunch',
      createdAt: Date.now() - 495000,
    },
    {
      id: generateId('exp'),
      category: 'Others',
      amount: 2800,
      date: buildOffsetDate(4, 21),
      description: 'Gift Hampers & Courier',
      createdAt: Date.now() - 490000,
    },
  ];

  const budgets = {
    monthlyBudget: 50000,
    categories: { ...DEFAULT_CATEGORY_BUDGETS },
  };

  return { incomes, expenses, budgets };
}

export function loadInitialFinanceState() {
  const isInitialized = readStorage(STORAGE_KEYS.INITIALIZED, false);

  if (!isInitialized) {
    const seed = createSeedData();
    writeStorage(STORAGE_KEYS.INCOMES, seed.incomes);
    writeStorage(STORAGE_KEYS.EXPENSES, seed.expenses);
    writeStorage(STORAGE_KEYS.BUDGETS, seed.budgets);
    writeStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE);
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    return {
      incomes: seed.incomes,
      expenses: seed.expenses,
      budgets: seed.budgets,
      profile: DEFAULT_PROFILE,
      theme: readStorage(STORAGE_KEYS.THEME, 'light'),
    };
  }

  return {
    incomes: readStorage(STORAGE_KEYS.INCOMES, []),
    expenses: readStorage(STORAGE_KEYS.EXPENSES, []),
    budgets: readStorage(STORAGE_KEYS.BUDGETS, {
      monthlyBudget: 50000,
      categories: { ...DEFAULT_CATEGORY_BUDGETS },
    }),
    profile: readStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
    theme: readStorage(STORAGE_KEYS.THEME, 'light'),
  };
}
