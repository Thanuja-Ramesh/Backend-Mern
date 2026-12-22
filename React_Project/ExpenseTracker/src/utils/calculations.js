import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from './constants';
import { formatMonthLabel, getMonthKey, getTodayISO } from './formatters';

export function sumAmounts(items) {
  return items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}

/**
 * Combine incomes and expenses into a unified transaction array.
 */
export function combineTransactions(incomes, expenses) {
  const normalizedIncomes = incomes.map((item) => ({
    ...item,
    type: 'income',
  }));
  const normalizedExpenses = expenses.map((item) => ({
    ...item,
    type: 'expense',
  }));

  return [...normalizedIncomes, ...normalizedExpenses].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const prev = new Date(year, month - 2, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
}

function calcDeltaPct(current, previous) {
  if (!previous || previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/**
 * Compute dashboard summary KPIs.
 */
export function calculateSummary(incomes, expenses, targetMonth = getMonthKey()) {
  const totalIncome = sumAmounts(incomes);
  const totalExpenses = sumAmounts(expenses);
  const totalBalance = totalIncome - totalExpenses;

  const prevMonth = getPreviousMonthKey(targetMonth);

  const monthlyIncomeItems = incomes.filter(
    (item) => getMonthKey(item.date) === targetMonth
  );
  const monthlyExpenseItems = expenses.filter(
    (item) => getMonthKey(item.date) === targetMonth
  );

  const prevIncome = sumAmounts(
    incomes.filter((item) => getMonthKey(item.date) === prevMonth)
  );
  const prevExpenses = sumAmounts(
    expenses.filter((item) => getMonthKey(item.date) === prevMonth)
  );

  const monthlyIncome = sumAmounts(monthlyIncomeItems);
  const monthlyExpenses = sumAmounts(monthlyExpenseItems);
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate =
    monthlyIncome > 0
      ? Math.round((monthlySavings / monthlyIncome) * 1000) / 10
      : 0;

  return {
    totalBalance,
    totalIncome,
    totalExpenses,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate,
    incomeChangePct: calcDeltaPct(monthlyIncome, prevIncome),
    expenseChangePct: calcDeltaPct(monthlyExpenses, prevExpenses),
    targetMonth,
  };
}

/**
 * Build category breakdown for expenses (all-time or filtered by monthKey).
 */
export function getCategoryExpenseBreakdown(expenses, monthKey = null) {
  const filtered = monthKey
    ? expenses.filter((item) => getMonthKey(item.date) === monthKey)
    : expenses;

  const totalsMap = {};
  filtered.forEach((item) => {
    const cat = item.category || 'Others';
    totalsMap[cat] = (totalsMap[cat] || 0) + (Number(item.amount) || 0);
  });

  const totalSpent = sumAmounts(filtered);

  return Object.entries(totalsMap)
    .map(([category, amount]) => ({
      name: category,
      category,
      value: Math.round(amount * 100) / 100,
      percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 1000) / 10 : 0,
      color: CATEGORY_COLORS[category] || '#64748B',
    }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Return the highest spending category from a list of expenses.
 */
export function getHighestSpendingCategory(expenses, monthKey = null) {
  const breakdown = getCategoryExpenseBreakdown(expenses, monthKey);
  return breakdown.length > 0 ? breakdown[0] : null;
}

/**
 * Build monthly income vs expense series for the last N months.
 */
export function getMonthlySeries(incomes, expenses, monthsCount = 6) {
  const now = new Date();
  const monthKeys = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthKeys.push(key);
  }

  const incomeByMonth = {};
  const expenseByMonth = {};

  incomes.forEach((item) => {
    const key = getMonthKey(item.date);
    incomeByMonth[key] = (incomeByMonth[key] || 0) + (Number(item.amount) || 0);
  });

  expenses.forEach((item) => {
    const key = getMonthKey(item.date);
    expenseByMonth[key] = (expenseByMonth[key] || 0) + (Number(item.amount) || 0);
  });

  return monthKeys.map((key) => {
    const income = Math.round((incomeByMonth[key] || 0) * 100) / 100;
    const expense = Math.round((expenseByMonth[key] || 0) * 100) / 100;
    const savings = Math.round((income - expense) * 100) / 100;
    return {
      monthKey: key,
      month: formatMonthLabel(key),
      income,
      expense,
      savings,
      savingsRate: income > 0 ? Math.round((savings / income) * 1000) / 10 : 0,
    };
  });
}

/**
 * Build daily spending series for the current month (Monthly Spending Overview).
 */
export function getCurrentMonthDailySpending(expenses, monthKey = getMonthKey()) {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const todayISO = getTodayISO();
  const isCurrentMonth = monthKey === todayISO.slice(0, 7);

  const dailyMap = {};
  let maxExpenseDay = 1;
  expenses
    .filter((item) => getMonthKey(item.date) === monthKey)
    .forEach((item) => {
      const dayNum = Number(item.date.slice(8, 10));
      if (dayNum > maxExpenseDay) maxExpenseDay = dayNum;
      dailyMap[dayNum] = (dailyMap[dayNum] || 0) + (Number(item.amount) || 0);
    });

  const maxDay = isCurrentMonth
    ? Math.min(daysInMonth, Math.max(Number(todayISO.slice(8, 10)), maxExpenseDay))
    : daysInMonth;

  const series = [];
  let cumulative = 0;
  for (let day = 1; day <= maxDay; day++) {
    const amount = Math.round((dailyMap[day] || 0) * 100) / 100;
    cumulative += amount;
    series.push({
      day: String(day).padStart(2, '0'),
      label: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`,
      amount,
      cumulative: Math.round(cumulative * 100) / 100,
    });
  }
  return series;
}

/**
 * Build weekly spending line chart data over the last 7 days.
 */
export function getWeeklySpendingSeries(expenses) {
  const days = [];
  const dailyMap = {};

  expenses.forEach((item) => {
    dailyMap[item.date] = (dailyMap[item.date] || 0) + (Number(item.amount) || 0);
  });

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const weekday = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const shortDate = `${String(d.getDate()).padStart(2, '0')}/${String(
      d.getMonth() + 1
    ).padStart(2, '0')}`;

    days.push({
      date: iso,
      day: `${weekday} (${shortDate})`,
      shortDay: weekday,
      amount: Math.round((dailyMap[iso] || 0) * 100) / 100,
    });
  }

  return days;
}

/**
 * Compute budget status for overall monthly budget and every expense category.
 */
export function calculateBudgetStatus(expenses, budgets, monthKey = getMonthKey()) {
  const monthExpenses = expenses.filter((item) => getMonthKey(item.date) === monthKey);
  const totalSpent = sumAmounts(monthExpenses);
  const monthlyLimit = Number(budgets?.monthlyBudget) || 0;
  const monthlyRemaining = monthlyLimit - totalSpent;
  const monthlyPercent =
    monthlyLimit > 0 ? Math.round((totalSpent / monthlyLimit) * 1000) / 10 : 0;

  const getStatus = (spent, limit) => {
    if (limit <= 0) return spent > 0 ? 'exceeded' : 'unset';
    const pct = (spent / limit) * 100;
    if (pct > 100) return 'exceeded';
    if (pct >= 80) return 'warning';
    return 'healthy';
  };

  const categorySpendMap = {};
  monthExpenses.forEach((item) => {
    categorySpendMap[item.category] =
      (categorySpendMap[item.category] || 0) + (Number(item.amount) || 0);
  });

  const categories = EXPENSE_CATEGORIES.map((category) => {
    const limit = Number(budgets?.categories?.[category]) || 0;
    const spent = Math.round((categorySpendMap[category] || 0) * 100) / 100;
    const remaining = Math.round((limit - spent) * 100) / 100;
    const percent = limit > 0 ? Math.round((spent / limit) * 1000) / 10 : 0;
    const status = getStatus(spent, limit);

    return {
      category,
      limit,
      spent,
      remaining,
      percent,
      status,
      color: CATEGORY_COLORS[category] || '#64748B',
    };
  });

  const alerts = [];
  const overallStatus = getStatus(totalSpent, monthlyLimit);
  if (overallStatus === 'exceeded') {
    alerts.push({
      id: 'overall-exceeded',
      level: 'danger',
      category: 'Monthly Overall Budget',
      message: `Monthly budget exceeded by ${Math.abs(monthlyRemaining).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      })}.`,
    });
  } else if (overallStatus === 'warning') {
    alerts.push({
      id: 'overall-warning',
      level: 'warning',
      category: 'Monthly Overall Budget',
      message: `You have used ${monthlyPercent}% of your overall monthly budget.`,
    });
  }

  categories.forEach((cat) => {
    if (cat.status === 'exceeded' && cat.limit > 0) {
      alerts.push({
        id: `cat-exceeded-${cat.category}`,
        level: 'danger',
        category: cat.category,
        message: `${cat.category} budget exceeded (${cat.percent}% used).`,
      });
    } else if (cat.status === 'warning') {
      alerts.push({
        id: `cat-warning-${cat.category}`,
        level: 'warning',
        category: cat.category,
        message: `${cat.category} reached ${cat.percent}% of its monthly limit.`,
      });
    }
  });

  return {
    monthKey,
    overall: {
      limit: monthlyLimit,
      spent: Math.round(totalSpent * 100) / 100,
      remaining: Math.round(monthlyRemaining * 100) / 100,
      percent: monthlyPercent,
      status: overallStatus,
    },
    categories,
    alerts,
  };
}
