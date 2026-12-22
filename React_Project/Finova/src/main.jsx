import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// One-time cleanup of any legacy pre-Indian-names LocalStorage entries
if (typeof window !== 'undefined' && !window.localStorage.getItem('finova_indian_seed_v1')) {
  [
    'finova_customers',
    'finova_loans',
    'finova_emi_schedules',
    'finova_transactions',
    'finova_verifications',
    'finova_admin_account',
    'finova_verifier_account',
    'finova_session',
    'finova_customers_in',
    'finova_loans_in',
    'finova_emi_schedules_in',
    'finova_transactions_in',
    'finova_verifications_in',
    'finova_admin_account_in',
    'finova_verifier_account_in',
    'finova_session_in',
  ].forEach((k) => window.localStorage.removeItem(k));
  window.localStorage.setItem('finova_indian_seed_v1', 'true');
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
