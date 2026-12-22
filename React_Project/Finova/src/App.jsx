import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoadingSpinner from './components/common/LoadingSpinner';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Customers = lazy(() => import('./pages/Customers'));
const LoanApplications = lazy(() => import('./pages/LoanApplications'));
const LoanVerification = lazy(() => import('./pages/LoanVerification'));
const ActiveLoans = lazy(() => import('./pages/ActiveLoans'));
const EmiPayments = lazy(() => import('./pages/EmiPayments'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));

function PublicOnlyLogin() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <FinanceProvider>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-slate-50">
                  <LoadingSpinner label="Loading Finova Finance..." />
                </div>
              }
            >
              <Routes>
                <Route path="/login" element={<PublicOnlyLogin />} />

                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route
                    path="customers"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <Customers />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="loan-applications" element={<LoanApplications />} />
                  <Route path="loan-verification" element={<LoanVerification />} />
                  <Route path="active-loans" element={<ActiveLoans />} />
                  <Route path="emi-payments" element={<EmiPayments />} />
                  <Route path="transactions" element={<Transactions />} />
                  <Route
                    path="reports"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <Reports />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="settings" element={<Settings />} />
                </Route>

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
          </FinanceProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
