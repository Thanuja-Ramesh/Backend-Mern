import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_PROFILE,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  STORAGE_KEYS,
} from '../utils/constants';
import {
  calculateBudgetStatus,
  calculateSummary,
  combineTransactions,
} from '../utils/calculations';
import {
  createSeedData,
  generateId,
  loadInitialFinanceState,
  writeStorage,
} from '../utils/storage';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [initialState] = useState(() => loadInitialFinanceState());

  const [incomes, setIncomes] = useState(initialState.incomes);
  const [expenses, setExpenses] = useState(initialState.expenses);
  const [budgets, setBudgets] = useState(initialState.budgets);
  const [profile, setProfile] = useState(initialState.profile);
  const [theme, setThemeState] = useState(
    initialState.theme === 'dark' ? 'dark' : 'light'
  );
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 220);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.INCOMES, incomes);
  }, [incomes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.EXPENSES, expenses);
  }, [expenses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.BUDGETS, budgets);
  }, [budgets]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const validateTransaction = useCallback((payload, validCategories) => {
    const amount = Number(payload.amount);
    const description = String(payload.description || '').trim();
    const date = String(payload.date || '').trim();
    const category = String(payload.category || '').trim();

    if (!validCategories.includes(category)) {
      return { valid: false, error: 'Please select a valid category.' };
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return { valid: false, error: 'Amount must be greater than ₹0.' };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { valid: false, error: 'Please choose a valid transaction date.' };
    }
    if (!description) {
      return { valid: false, error: 'Description cannot be empty.' };
    }

    return {
      valid: true,
      cleaned: {
        category,
        amount: Math.round(amount * 100) / 100,
        date,
        description,
      },
    };
  }, []);

  const addIncome = useCallback(
    (payload) => {
      const check = validateTransaction(payload, INCOME_CATEGORIES);
      if (!check.valid) {
        notify(check.error, 'error');
        return false;
      }
      const newRecord = {
        id: generateId('inc'),
        ...check.cleaned,
        createdAt: Date.now(),
      };
      setIncomes((prev) => [newRecord, ...prev]);
      notify('Income added successfully.', 'success');
      return true;
    },
    [notify, validateTransaction]
  );

  const updateIncome = useCallback(
    (id, payload) => {
      const check = validateTransaction(payload, INCOME_CATEGORIES);
      if (!check.valid) {
        notify(check.error, 'error');
        return false;
      }
      setIncomes((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...check.cleaned } : item))
      );
      notify('Income record updated.', 'success');
      return true;
    },
    [notify, validateTransaction]
  );

  const deleteIncome = useCallback(
    (id) => {
      setIncomes((prev) => prev.filter((item) => item.id !== id));
      notify('Income record deleted.', 'info');
    },
    [notify]
  );

  const addExpense = useCallback(
    (payload) => {
      const check = validateTransaction(payload, EXPENSE_CATEGORIES);
      if (!check.valid) {
        notify(check.error, 'error');
        return false;
      }
      const newRecord = {
        id: generateId('exp'),
        ...check.cleaned,
        createdAt: Date.now(),
      };
      setExpenses((prev) => [newRecord, ...prev]);
      notify('Expense added successfully.', 'success');
      return true;
    },
    [notify, validateTransaction]
  );

  const updateExpense = useCallback(
    (id, payload) => {
      const check = validateTransaction(payload, EXPENSE_CATEGORIES);
      if (!check.valid) {
        notify(check.error, 'error');
        return false;
      }
      setExpenses((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...check.cleaned } : item))
      );
      notify('Expense record updated.', 'success');
      return true;
    },
    [notify, validateTransaction]
  );

  const deleteExpense = useCallback(
    (id) => {
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      notify('Expense record deleted.', 'info');
    },
    [notify]
  );

  const updateMonthlyBudget = useCallback(
    (amount) => {
      const parsed = Number(amount);
      if (!Number.isFinite(parsed) || parsed < 0) {
        notify('Monthly budget must be ₹0 or greater.', 'error');
        return false;
      }
      setBudgets((prev) => ({
        ...prev,
        monthlyBudget: Math.round(parsed * 100) / 100,
      }));
      notify('Monthly budget updated.', 'success');
      return true;
    },
    [notify]
  );

  const updateCategoryBudget = useCallback(
    (category, amount) => {
      const parsed = Number(amount);
      if (!EXPENSE_CATEGORIES.includes(category)) {
        notify('Invalid expense category.', 'error');
        return false;
      }
      if (!Number.isFinite(parsed) || parsed < 0) {
        notify('Category budget must be ₹0 or greater.', 'error');
        return false;
      }
      setBudgets((prev) => ({
        ...prev,
        categories: {
          ...prev.categories,
          [category]: Math.round(parsed * 100) / 100,
        },
      }));
      notify(`${category} budget saved.`, 'success');
      return true;
    },
    [notify]
  );

  const updateAllBudgets = useCallback(
    (nextMonthly, nextCategories) => {
      const monthly = Number(nextMonthly);
      if (!Number.isFinite(monthly) || monthly < 0) {
        notify('Monthly budget must be a valid non-negative number.', 'error');
        return false;
      }
      const cleanedCategories = {};
      for (const cat of EXPENSE_CATEGORIES) {
        const val = Number(nextCategories[cat] ?? 0);
        if (!Number.isFinite(val) || val < 0) {
          notify(`Budget for ${cat} must be ₹0 or greater.`, 'error');
          return false;
        }
        cleanedCategories[cat] = Math.round(val * 100) / 100;
      }
      setBudgets({
        monthlyBudget: Math.round(monthly * 100) / 100,
        categories: cleanedCategories,
      });
      notify('All budget limits updated.', 'success');
      return true;
    },
    [notify]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((mode) => {
    setThemeState(mode === 'dark' ? 'dark' : 'light');
  }, []);

  const updateProfile = useCallback(
    (nextProfile) => {
      const name = String(nextProfile.name || '').trim();
      const email = String(nextProfile.email || '').trim();
      if (!name || !email) {
        notify('Name and email are required.', 'error');
        return false;
      }
      setProfile({
        name,
        email,
        role: String(nextProfile.role || DEFAULT_PROFILE.role).trim(),
      });
      notify('Profile preferences saved.', 'success');
      return true;
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    const seed = createSeedData();
    setIncomes(seed.incomes);
    setExpenses(seed.expenses);
    setBudgets(seed.budgets);
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    notify('Sample financial data restored.', 'success');
  }, [notify]);

  const clearAllData = useCallback(() => {
    setIncomes([]);
    setExpenses([]);
    setBudgets({
      monthlyBudget: 0,
      categories: Object.fromEntries(
        EXPENSE_CATEGORIES.map((cat) => [cat, 0])
      ),
    });
    writeStorage(STORAGE_KEYS.INITIALIZED, true);
    notify('All transaction and budget records cleared.', 'info');
  }, [notify]);

  const allTransactions = useMemo(
    () => combineTransactions(incomes, expenses),
    [incomes, expenses]
  );

  const summary = useMemo(
    () => calculateSummary(incomes, expenses),
    [incomes, expenses]
  );

  const budgetStatus = useMemo(
    () => calculateBudgetStatus(expenses, budgets),
    [expenses, budgets]
  );

  const value = useMemo(
    () => ({
      incomes,
      expenses,
      budgets,
      profile,
      theme,
      isLoading,
      toasts,
      allTransactions,
      summary,
      budgetStatus,
      addIncome,
      updateIncome,
      deleteIncome,
      addExpense,
      updateExpense,
      deleteExpense,
      updateMonthlyBudget,
      updateCategoryBudget,
      updateAllBudgets,
      toggleTheme,
      setTheme,
      updateProfile,
      resetDemoData,
      clearAllData,
      notify,
      dismissToast,
    }),
    [
      incomes,
      expenses,
      budgets,
      profile,
      theme,
      isLoading,
      toasts,
      allTransactions,
      summary,
      budgetStatus,
      addIncome,
      updateIncome,
      deleteIncome,
      addExpense,
      updateExpense,
      deleteExpense,
      updateMonthlyBudget,
      updateCategoryBudget,
      updateAllBudgets,
      toggleTheme,
      setTheme,
      updateProfile,
      resetDemoData,
      clearAllData,
      notify,
      dismissToast,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside FinanceProvider');
  }
  return ctx;
}
