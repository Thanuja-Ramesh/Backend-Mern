import { createContext, useContext, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { INITIAL_ADMIN, INITIAL_VERIFIER } from '../data/seedData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [adminAccount, setAdminAccount] = useLocalStorage(
    'finova_admin_account_in',
    INITIAL_ADMIN
  );
  const [verifierAccount, setVerifierAccount] = useLocalStorage(
    'finova_verifier_account_in',
    INITIAL_VERIFIER
  );
  const [session, setSession] = useLocalStorage('finova_session_in', null);
  const [currency, setCurrency] = useLocalStorage('finova_currency_v2', 'INR');

  const loginAsAdmin = useCallback(
    (email, password) => {
      const normalized = (email || '').trim().toLowerCase();
      if (
        normalized === adminAccount.email.toLowerCase() &&
        password === adminAccount.password
      ) {
        const userSession = {
          role: 'admin',
          id: adminAccount.id,
          name: adminAccount.name,
          email: adminAccount.email,
          title: adminAccount.title,
        };
        setSession(userSession);
        return { success: true, user: userSession };
      }
      return { success: false, error: 'Invalid administrator email or password.' };
    },
    [adminAccount, setSession]
  );

  const loginAsVerifier = useCallback(
    (email, password) => {
      const normalized = (email || '').trim().toLowerCase();
      if (
        normalized === verifierAccount.email.toLowerCase() &&
        password === verifierAccount.password
      ) {
        const userSession = {
          role: 'verifier',
          id: verifierAccount.id,
          name: verifierAccount.name,
          email: verifierAccount.email,
          title: verifierAccount.title,
        };
        setSession(userSession);
        return { success: true, user: userSession };
      }
      return {
        success: false,
        error: 'Invalid verification team email or password.',
      };
    },
    [verifierAccount, setSession]
  );

  const loginAsCustomer = useCallback(
    (identifier, password, customers) => {
      const cleanId = (identifier || '').trim().toLowerCase();
      const matched = customers.find(
        (c) =>
          c.email.toLowerCase() === cleanId ||
          c.id.toLowerCase() === cleanId
      );

      if (!matched) {
        return { success: false, error: 'No customer account found with that Email or ID.' };
      }
      if (matched.status === 'Suspended') {
        return {
          success: false,
          error: 'This customer account is currently suspended. Please contact Finova Support.',
        };
      }
      const expectedPassword = matched.password || 'Customer@123';
      if (password !== expectedPassword) {
        return { success: false, error: 'Incorrect customer password.' };
      }

      const userSession = {
        role: 'customer',
        id: matched.id,
        name: matched.fullName,
        email: matched.email,
        title: 'Finova Member',
      };
      setSession(userSession);
      return { success: true, user: userSession };
    },
    [setSession]
  );

  const logout = useCallback(() => {
    setSession(null);
  }, [setSession]);

  const updateAdminProfile = useCallback(
    (updates) => {
      setAdminAccount((prev) => {
        const next = { ...prev, ...updates };
        setSession((curr) =>
          curr && curr.role === 'admin'
            ? { ...curr, name: next.name, email: next.email, title: next.title }
            : curr
        );
        return next;
      });
    },
    [setAdminAccount, setSession]
  );

  const updateAdminPassword = useCallback(
    (newPassword) => {
      setAdminAccount((prev) => ({ ...prev, password: newPassword }));
    },
    [setAdminAccount]
  );

  const updateVerifierProfile = useCallback(
    (updates) => {
      setVerifierAccount((prev) => {
        const next = { ...prev, ...updates };
        setSession((curr) =>
          curr && curr.role === 'verifier'
            ? { ...curr, name: next.name, email: next.email, title: next.title }
            : curr
        );
        return next;
      });
    },
    [setVerifierAccount, setSession]
  );

  const updateVerifierPassword = useCallback(
    (newPassword) => {
      setVerifierAccount((prev) => ({ ...prev, password: newPassword }));
    },
    [setVerifierAccount]
  );

  const syncCustomerSession = useCallback(
    (customer) => {
      setSession((curr) =>
        curr && curr.role === 'customer' && curr.id === customer.id
          ? { ...curr, name: customer.fullName, email: customer.email }
          : curr
      );
    },
    [setSession]
  );

  const resetAdminAccount = useCallback(() => {
    setAdminAccount(INITIAL_ADMIN);
    setVerifierAccount(INITIAL_VERIFIER);
  }, [setAdminAccount, setVerifierAccount]);

  const value = useMemo(
    () => ({
      session,
      adminAccount,
      verifierAccount,
      currency,
      setCurrency,
      isAuthenticated: Boolean(session),
      isAdmin: session?.role === 'admin',
      isVerifier: session?.role === 'verifier',
      isCustomer: session?.role === 'customer',
      loginAsAdmin,
      loginAsVerifier,
      loginAsCustomer,
      logout,
      updateAdminProfile,
      updateAdminPassword,
      updateVerifierProfile,
      updateVerifierPassword,
      syncCustomerSession,
      resetAdminAccount,
    }),
    [
      session,
      adminAccount,
      verifierAccount,
      currency,
      setCurrency,
      loginAsAdmin,
      loginAsVerifier,
      loginAsCustomer,
      logout,
      updateAdminProfile,
      updateAdminPassword,
      updateVerifierProfile,
      updateVerifierPassword,
      syncCustomerSession,
      resetAdminAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
