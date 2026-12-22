export const INCOME_CATEGORIES = [
  'Salary',
  'Freelancing',
  'Business',
  'Investment Returns',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Education',
  'Healthcare',
  'Entertainment',
  'Bills',
  'Travel',
  'Others',
];

export const CATEGORY_COLORS = {
  Food: '#F59E0B',
  Shopping: '#7C3AED',
  Transportation: '#2563EB',
  Education: '#0EA5E9',
  Healthcare: '#EF4444',
  Entertainment: '#EC4899',
  Bills: '#0F294A',
  Travel: '#10B981',
  Others: '#64748B',
  Salary: '#10B981',
  Freelancing: '#7C3AED',
  Business: '#1E3A8A',
  'Investment Returns': '#0EA5E9',
  Other: '#64748B',
};

export const STORAGE_KEYS = {
  INCOMES: 'fintrack_incomes',
  EXPENSES: 'fintrack_expenses',
  BUDGETS: 'fintrack_budgets',
  THEME: 'fintrack_theme',
  PROFILE: 'fintrack_profile',
  INITIALIZED: 'fintrack_initialized',
};

export const DEFAULT_PROFILE = {
  name: 'Arjun Mehta',
  email: 'arjun.mehta@fintrack.in',
  role: 'Personal Account',
};

export const DEFAULT_CATEGORY_BUDGETS = {
  Food: 10000,
  Shopping: 7000,
  Transportation: 4500,
  Education: 5000,
  Healthcare: 4000,
  Entertainment: 3500,
  Bills: 9000,
  Travel: 6000,
  Others: 3000,
};
