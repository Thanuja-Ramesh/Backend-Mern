import { useState, useMemo } from 'react';
import {
  UserPlus,
  Search,
  Eye,
  Edit3,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Users,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { validateCustomerForm } from '../utils/validators';
import { formatCurrency, formatDate, generateUniqueId, toISODate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  registrationDate: toISODate(),
  status: 'Active',
};

export default function Customers() {
  const { customers, loans, addCustomer, updateCustomer, deleteCustomer } = useFinance();
  const { currency } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [statusFilter, setStatusFilter] = useState('All');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [deletingCustomer, setDeletingCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesQuery =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [customers, debouncedSearch, statusFilter]);

  const previewNextId = useMemo(
    () => generateUniqueId('FIN-CUST', customers, 'id', 1001),
    [customers]
  );

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormValues({ ...EMPTY_FORM, registrationDate: toISODate() });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setFormValues({
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      registrationDate: customer.registrationDate,
      status: customer.status,
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const errors = validateCustomerForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, formValues);
      showToast(`Customer ${editingCustomer.id} updated successfully.`, 'success');
    } else {
      const created = addCustomer(formValues);
      showToast(`Customer ${created.id} (${created.fullName}) added.`, 'success');
    }
    setFormModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deletingCustomer) return;
    deleteCustomer(deletingCustomer.id);
    showToast(`Customer ${deletingCustomer.fullName} removed.`, 'info');
    setDeletingCustomer(null);
  };

  const customerLoans = viewingCustomer
    ? loans.filter((l) => l.customerId === viewingCustomer.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        subtitle="Onboard borrowers, inspect account profiles, and manage customer statuses."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Customer</span>
          </button>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="finova-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, ID (FIN-CUST-...), or email"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Active', 'Inactive', 'Suspended'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      {filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching customers"
          description="No customer records match your current search or status filter."
          action={
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              + Add Customer
            </button>
          }
        />
      ) : (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Customer ID</th>
                  <th className="py-3.5 px-5">Full Name</th>
                  <th className="py-3.5 px-5">Contact</th>
                  <th className="py-3.5 px-5">Registered</th>
                  <th className="py-3.5 px-5">Loans</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCustomers.map((customer) => {
                  const custLoanCount = loans.filter(
                    (l) => l.customerId === customer.id
                  ).length;

                  return (
                    <tr
                      key={customer.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-navy-900 whitespace-nowrap">
                        {customer.id}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <AvatarBadge name={customer.fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-navy-900">{customer.fullName}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[220px]">
                              {customer.address}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <p className="text-slate-700 text-xs">{customer.email}</p>
                        <p className="text-slate-500 text-xs">{customer.phone}</p>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {formatDate(customer.registrationDate)}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold text-navy-900 tabular-nums">
                        {custLoanCount}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge status={customer.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingCustomer(customer)}
                            className="p-2 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(customer)}
                            className="p-2 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition-colors cursor-pointer"
                            title="Edit Customer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingCustomer(customer)}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingCustomer ? 'Edit Customer Record' : 'Register New Customer'}
        subtitle={
          editingCustomer
            ? `Updating account ${editingCustomer.id}`
            : `Assigned ID: ${previewNextId}`
        }
      >
        <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer ID
              </label>
              <input
                type="text"
                readOnly
                value={editingCustomer ? editingCustomer.id : previewNextId}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Account Status *
              </label>
              <select
                value={formValues.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              value={formValues.fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              placeholder="e.g., Arjun Deshmukh"
              className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                formErrors.fullName
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
            {formErrors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{formErrors.fullName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={formValues.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                placeholder="name@example.com"
                className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                  formErrors.email
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
              {formErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                value={formValues.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="+91 98765 43210"
                className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                  formErrors.phone
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
              {formErrors.phone && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address *
            </label>
            <input
              type="text"
              value={formValues.address}
              onChange={(e) => handleFieldChange('address', e.target.value)}
              placeholder="House No, Street, City, State, PIN"
              className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                formErrors.address
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
            {formErrors.address && (
              <p className="mt-1 text-xs text-rose-600">{formErrors.address}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date of Registration *
            </label>
            <input
              type="date"
              value={formValues.registrationDate}
              onChange={(e) => handleFieldChange('registrationDate', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
            >
              {editingCustomer ? 'Save Changes' : 'Create Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Details Modal */}
      <Modal
        isOpen={Boolean(viewingCustomer)}
        onClose={() => setViewingCustomer(null)}
        title="Customer Account Profile"
        subtitle={viewingCustomer?.id}
        maxWidth="max-w-2xl"
      >
        {viewingCustomer && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <h4 className="text-lg font-bold text-navy-900">
                  {viewingCustomer.fullName}
                </h4>
                <p className="text-xs font-mono text-slate-500">{viewingCustomer.id}</p>
              </div>
              <StatusBadge status={viewingCustomer.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-medium text-navy-900">{viewingCustomer.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-medium text-navy-900">{viewingCustomer.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="font-medium text-navy-900">{viewingCustomer.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Registered On</p>
                  <p className="font-medium text-navy-900">
                    {formatDate(viewingCustomer.registrationDate)}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Linked Loan Accounts ({customerLoans.length})
              </h5>
              {customerLoans.length === 0 ? (
                <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4">
                  No loan applications associated with this customer yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {customerLoans.map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">
                          {l.loanType}{' '}
                          <span className="text-xs font-mono text-slate-400">({l.id})</span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {l.durationMonths} mos @ {l.interestRate}% • EMI{' '}
                          {formatCurrency(l.monthlyEmi, currency)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-navy-900 tabular-nums">
                          {formatCurrency(l.amount, currency)}
                        </p>
                        <StatusBadge status={l.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingCustomer)}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Customer Record"
        message={`Are you sure you want to delete ${deletingCustomer?.fullName} (${deletingCustomer?.id})? Any linked loans and EMI schedules for this customer will also be removed.`}
        confirmText="Delete Customer"
        variant="danger"
      />
    </div>
  );
}
