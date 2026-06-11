import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { PatientPicker } from '@/components/ui/PatientPicker';
import { Plus, Search, Receipt, DollarSign, Printer, Download, Eye, CreditCard } from 'lucide-react';
import type { Invoice } from '@/types';

const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'warning' | 'danger'> = { paid: 'success', partial: 'warning', unpaid: 'danger' };
  return m[s] || 'danger';
};

export function BillingPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [showPayment, setShowPayment] = useState<Invoice | null>(null);
  const [showInvoice, setShowInvoice] = useState<Invoice | null>(null);

  const filtered = useMemo(() => {
    return s.invoices
      .filter(inv => {
        const matchSearch = `${inv.patientName} ${inv.invoiceNumber}`.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || inv.paymentStatus === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [s.invoices, search, statusFilter]);

  const totalRevenue = s.invoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalOutstanding = s.invoices.reduce((sum, i) => sum + i.dueAmount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
              <DollarSign size={20} />
            </div>
            <div>
              <p className="text-sm text-surface-500">Total Revenue</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">₹{totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600">
              <DollarSign size={20} />
            </div>
            <div>
              <p className="text-sm text-surface-500">Outstanding</p>
              <p className="text-xl font-bold text-red-600">₹{totalOutstanding.toLocaleString()}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
              <Receipt size={20} />
            </div>
            <div>
              <p className="text-sm text-surface-500">Total Invoices</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">{s.invoices.length}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div />
        <Button icon={<Plus size={18} />} onClick={() => setShowForm(true)}>Create Invoice</Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search invoices..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={18} />} />
          </div>
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'paid', label: 'Paid' },
              { value: 'partial', label: 'Partial' },
              { value: 'unpaid', label: 'Unpaid' },
            ]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Receipt size={48} />} title="No invoices found" action={{ label: 'Create Invoice', onClick: () => setShowForm(true) }} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Invoice #</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Patient</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Total</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Paid</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Due</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inv => (
                  <tr key={inv.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="py-3 px-4 font-mono text-xs text-surface-600 dark:text-surface-400">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4">
                      <button onClick={() => s.navigate('patient-detail', inv.patientId)} className="text-primary-600 dark:text-primary-400 hover:underline font-medium">
                        {inv.patientName}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{inv.date}</td>
                    <td className="py-3 px-4 text-right font-semibold text-surface-900 dark:text-white">₹{inv.totalAmount}</td>
                    <td className="py-3 px-4 text-right text-emerald-600">₹{inv.paidAmount}</td>
                    <td className="py-3 px-4 text-right text-red-600">₹{inv.dueAmount}</td>
                    <td className="py-3 px-4"><Badge variant={statusBadge(inv.paymentStatus)}>{inv.paymentStatus}</Badge></td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setShowInvoice(inv)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500" title="View">
                          <Eye size={16} />
                        </button>
                        {inv.dueAmount > 0 && (
                          <button onClick={() => setShowPayment(inv)} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600" title="Add Payment">
                            <CreditCard size={16} />
                          </button>
                        )}
                        <button onClick={() => window.print()} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500" title="Print">
                          <Printer size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <InvoiceForm open={showForm} onClose={() => setShowForm(false)} />
      {showPayment && <PaymentForm open={!!showPayment} onClose={() => setShowPayment(null)} invoice={showPayment} />}
      {showInvoice && <InvoicePreview open={!!showInvoice} onClose={() => setShowInvoice(null)} invoice={showInvoice} />}
    </div>
  );
}

function InvoiceForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore();
  const [patientId, setPatientId] = useState('');
  const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);

  const patient = s.patients.find(p => p.id === patientId);
  const patientTreatments = patientId ? s.getPatientTreatments(patientId) : [];

  const total = patientTreatments
    .filter(t => selectedTreatments.includes(t.id))
    .reduce((sum, t) => sum + t.cost, 0);

  const handlePatientChange = (id: string) => {
    setPatientId(id);
    setSelectedTreatments([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || selectedTreatments.length === 0) return;

    const treatments = patientTreatments
      .filter(t => selectedTreatments.includes(t.id))
      .map(t => ({ name: t.treatmentName, cost: t.cost, toothNumber: t.toothNumber }));

    s.addInvoice({
      patientId: patient.id,
      patientName: `${patient.firstName} ${patient.lastName}`,
      treatments,
      totalAmount: total,
      paidAmount: 0,
      dueAmount: total,
      paymentStatus: 'unpaid',
      date: new Date().toISOString().split('T')[0],
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create Invoice" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PatientPicker value={patientId} onChange={handlePatientChange} />

        {patient && (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Select Treatments</label>
              {patientTreatments.length === 0 ? (
                <p className="text-sm text-surface-500">No treatments found for this patient</p>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {patientTreatments.map(t => (
                    <label key={t.id} className="flex items-center gap-3 p-3 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTreatments.includes(t.id)}
                        onChange={e => {
                          setSelectedTreatments(prev =>
                            e.target.checked ? [...prev, t.id] : prev.filter(id => id !== t.id)
                          );
                        }}
                        className="rounded"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-surface-900 dark:text-white">{t.treatmentName}</p>
                        <p className="text-xs text-surface-500">{t.date} · {t.toothNumber ? `Tooth #${t.toothNumber}` : 'General'}</p>
                      </div>
                      <span className="font-semibold text-surface-900 dark:text-white">₹{t.cost}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {selectedTreatments.length > 0 && (
              <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                <div className="flex justify-between text-lg font-bold text-surface-900 dark:text-white">
                  <span>Total</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!patientId || selectedTreatments.length === 0}>Generate Invoice</Button>
        </div>
      </form>
    </Modal>
  );
}

function PaymentForm({ open, onClose, invoice }: { open: boolean; onClose: () => void; invoice: Invoice }) {
  const s = useStore();
  const [amount, setAmount] = useState(invoice.dueAmount.toString());
  const [method, setMethod] = useState<'cash' | 'card' | 'upi' | 'bank_transfer' | 'other'>('cash');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    s.addPayment({
      invoiceId: invoice.id,
      amount: parseFloat(amount),
      method,
      date: new Date().toISOString().split('T')[0],
      notes,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Add Payment - ${invoice.invoiceNumber}`} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-700/50">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-surface-500">Total Amount</span>
            <span className="font-medium text-surface-900 dark:text-white">₹{invoice.totalAmount}</span>
          </div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-surface-500">Paid</span>
            <span className="text-emerald-600">₹{invoice.paidAmount}</span>
          </div>
          <div className="flex justify-between text-sm font-bold">
            <span className="text-red-600">Due</span>
            <span className="text-red-600">₹{invoice.dueAmount}</span>
          </div>
        </div>

        <Input label="Amount *" type="number" value={amount} onChange={e => setAmount(e.target.value)} required />
        <Select
          label="Payment Method"
          value={method}
          onChange={e => setMethod(e.target.value as typeof method)}
          options={[
            { value: 'cash', label: 'Cash' },
            { value: 'card', label: 'Card' },
            { value: 'upi', label: 'UPI' },
            { value: 'bank_transfer', label: 'Bank Transfer' },
            { value: 'other', label: 'Other' },
          ]}
        />
        <Input label="Notes" value={notes} onChange={e => setNotes(e.target.value)} />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Record Payment</Button>
        </div>
      </form>
    </Modal>
  );
}

function InvoicePreview({ open, onClose, invoice }: { open: boolean; onClose: () => void; invoice: Invoice }) {
  const s = useStore();

  return (
    <Modal open={open} onClose={onClose} title="Invoice Preview" size="lg">
      <div className="bg-white dark:bg-surface-800 p-8 rounded-xl" id="invoice-print">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">{s.settings.clinicName}</h2>
            <p className="text-sm text-surface-500 mt-1">{s.settings.address}</p>
            <p className="text-sm text-surface-500">{s.settings.phone} · {s.settings.email}</p>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-bold text-surface-900 dark:text-white">INVOICE</h3>
            <p className="text-sm text-surface-500 mt-1">{invoice.invoiceNumber}</p>
            <p className="text-sm text-surface-500">Date: {invoice.date}</p>
          </div>
        </div>

        {/* Patient */}
        <div className="mb-6 p-4 bg-surface-50 dark:bg-surface-700/50 rounded-xl">
          <p className="text-sm text-surface-500">Bill To:</p>
          <p className="font-semibold text-surface-900 dark:text-white">{invoice.patientName}</p>
        </div>

        {/* Items */}
        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="border-b-2 border-surface-200 dark:border-surface-700">
              <th className="text-left py-2 font-medium text-surface-500">#</th>
              <th className="text-left py-2 font-medium text-surface-500">Treatment</th>
              <th className="text-left py-2 font-medium text-surface-500">Tooth</th>
              <th className="text-right py-2 font-medium text-surface-500">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.treatments.map((t, i) => (
              <tr key={i} className="border-b border-surface-100 dark:border-surface-700/50">
                <td className="py-3 text-surface-600 dark:text-surface-400">{i + 1}</td>
                <td className="py-3 text-surface-900 dark:text-white">{t.name}</td>
                <td className="py-3 text-surface-600 dark:text-surface-400">{t.toothNumber ? `#${t.toothNumber}` : '-'}</td>
                <td className="py-3 text-right font-medium text-surface-900 dark:text-white">₹{t.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-surface-500">Subtotal</span>
              <span className="font-medium text-surface-900 dark:text-white">₹{invoice.totalAmount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-surface-500">Paid</span>
              <span className="text-emerald-600">₹{invoice.paidAmount}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t-2 border-surface-200 dark:border-surface-700 pt-2">
              <span className="text-surface-900 dark:text-white">Balance Due</span>
              <span className={invoice.dueAmount > 0 ? 'text-red-600' : 'text-emerald-600'}>₹{invoice.dueAmount}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-surface-200 dark:border-surface-700 text-center">
          <p className="text-xs text-surface-400">Thank you for choosing {s.settings.clinicName}</p>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <Button variant="secondary" icon={<Printer size={16} />} onClick={() => window.print()}>Print</Button>
        <Button icon={<Download size={16} />} onClick={() => {
          // Simple text export
          const text = `Invoice: ${invoice.invoiceNumber}\nPatient: ${invoice.patientName}\nDate: ${invoice.date}\nTotal: ₹${invoice.totalAmount}\nPaid: ₹${invoice.paidAmount}\nDue: ₹${invoice.dueAmount}`;
          const blob = new Blob([text], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url; a.download = `${invoice.invoiceNumber}.txt`; a.click();
        }}>Download</Button>
      </div>
    </Modal>
  );
}
