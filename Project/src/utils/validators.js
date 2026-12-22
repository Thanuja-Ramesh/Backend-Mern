/**
 * Form validation helpers for Finova Finance.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,18}$/;

export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  if (!PHONE_REGEX.test(phone.trim())) return 'Enter a valid phone number (7-18 digits).';
  return '';
}

export function validateCustomerForm(values) {
  const errors = {};
  if (!values.fullName || values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  const emailErr = validateEmail(values.email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = validatePhone(values.phone);
  if (phoneErr) errors.phone = phoneErr;

  if (!values.address || values.address.trim().length < 5) {
    errors.address = 'Please enter a valid street address.';
  }
  if (!values.registrationDate) {
    errors.registrationDate = 'Registration date is required.';
  }
  if (!values.status) {
    errors.status = 'Account status is required.';
  }
  return errors;
}

export function validateLoanForm(values) {
  const errors = {};
  if (!values.customerId) {
    errors.customerId = 'Please select a customer.';
  }
  if (!values.loanType) {
    errors.loanType = 'Please select a loan type.';
  }
  const amount = Number(values.amount);
  if (!amount || amount < 500 || amount > 5000000) {
    errors.amount = 'Loan amount must be between 500 and 5,000,000.';
  }
  const rate = Number(values.interestRate);
  if (Number.isNaN(rate) || rate < 1 || rate > 45) {
    errors.interestRate = 'Interest rate must be between 1% and 45%.';
  }
  const duration = Number(values.durationMonths);
  if (!duration || duration < 3 || duration > 360) {
    errors.durationMonths = 'Duration must be between 3 and 360 months.';
  }
  return errors;
}

export function validateTransactionForm(values) {
  const errors = {};
  if (!values.customerId) {
    errors.customerId = 'Please select a customer.';
  }
  if (!values.type) {
    errors.type = 'Transaction type is required.';
  }
  const amount = Number(values.amount);
  if (!amount || amount <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  }
  if (!values.date) {
    errors.date = 'Transaction date is required.';
  }
  if (!values.status) {
    errors.status = 'Status is required.';
  }
  return errors;
}

export function validatePasswordForm(values, currentActualPassword) {
  const errors = {};
  if (!values.currentPassword) {
    errors.currentPassword = 'Current password is required.';
  } else if (values.currentPassword !== currentActualPassword) {
    errors.currentPassword = 'Current password does not match.';
  }

  if (!values.newPassword || values.newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters.';
  } else if (values.newPassword === values.currentPassword) {
    errors.newPassword = 'New password must differ from current password.';
  }

  if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}
