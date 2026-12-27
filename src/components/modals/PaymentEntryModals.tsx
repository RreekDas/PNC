import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  X,
  IndianRupee,
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  Search,
  UserCheck,
  Calendar,
} from 'lucide-react';
import {
  Collector,
  ServiceDivision,
  Subscriber,
} from '../../types/portal';

export type PaymentMode = 'UPI' | 'Cash' | 'Collector Cash' | 'Bank Transfer';

export interface IndividualPaymentInput {
  subscriberId: string;
  amount: number;
  paymentMode: PaymentMode;
  collectorName: string;
  dateIso: string;
  reference: string;
  notes: string;
  extendValidityIfCleared: boolean;
}

export interface BulkPaymentRowInput {
  subscriberId: string;
  amount: number;
  paymentMode: PaymentMode;
  collectorName: string;
  dateIso: string;
  reference: string;
}

/* 1. Individual Payment Entry Modal */
export const AddPaymentModal: React.FC<{
  subscribers: Subscriber[];
  collectors: Collector[];
  defaultDivision: ServiceDivision;
  preselectedSubscriberId?: string | null;
  onClose: () => void;
  onSubmitPayment: (input: IndividualPaymentInput) => void;
}> = ({
  subscribers,
  collectors,
  defaultDivision,
  preselectedSubscriberId,
  onClose,
  onSubmitPayment,
}) => {
  const initialSub = useMemo(() => {
    if (preselectedSubscriberId) {
      const found = subscribers.find((s) => s.id === preselectedSubscriberId);
      if (found) return found;
    }
    const scoped =
      defaultDivision === 'all'
        ? subscribers
        : subscribers.filter((s) => s.serviceType === defaultDivision);
    return scoped.find((s) => s.dueAmount > 0) || scoped[0] || subscribers[0];
  }, [preselectedSubscriberId, subscribers, defaultDivision]);

  const [subSearch, setSubSearch] = useState('');
  const [selectedSubId, setSelectedSubId] = useState<string>(initialSub?.id || '');
  const selectedSub = useMemo(
    () => subscribers.find((s) => s.id === selectedSubId) || initialSub,
    [subscribers, selectedSubId, initialSub]
  );

  const [amount, setAmount] = useState<string>(
    initialSub
      ? String(initialSub.dueAmount > 0 ? initialSub.dueAmount : initialSub.totalBill)
      : '0'
  );
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [collectorName, setCollectorName] = useState<string>(
    initialSub?.collectorName || collectors[0]?.name || 'Office Counter'
  );
  const [dateIso, setDateIso] = useState<string>(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState<string>(
    `PAY-${Math.floor(100000 + Math.random() * 899999)}`
  );
  const [notes, setNotes] = useState<string>('');
  const [extendValidityIfCleared, setExtendValidityIfCleared] = useState<boolean>(true);

  const filteredSubs = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return subscribers.filter((s) => {
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.zone.toLowerCase().includes(q)
      );
    });
  }, [subscribers, subSearch]);

  const handleSelectSubscriber = (id: string) => {
    setSelectedSubId(id);
    const next = subscribers.find((s) => s.id === id);
    if (next) {
      setAmount(String(next.dueAmount > 0 ? next.dueAmount : next.totalBill));
      setCollectorName(next.collectorName);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!selectedSub || isNaN(numericAmount) || numericAmount <= 0) return;
    onSubmitPayment({
      subscriberId: selectedSub.id,
      amount: Number(numericAmount.toFixed(2)),
      paymentMode,
      collectorName,
      dateIso,
      reference: reference.trim() || `RCPT-${Date.now().toString().slice(-6)}`,
      notes: notes.trim(),
      extendValidityIfCleared,
    });
    onClose();
  };

  const numericAmount = parseFloat(amount) || 0;
  const projectedDue = selectedSub
    ? Math.max(0, Number((selectedSub.dueAmount - numericAmount).toFixed(2)))
    : 0;

  return (
    <div className="fixed inset-0 bg-[#00263f]/55 z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 shadow-2xl border border-[#dce9ff] flex flex-col gap-3.5"
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#6ffbbe] text-[#002a1a] flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#00263f]">
                Record Individual Payment Entry
              </h3>
              <p className="text-[11.5px] text-[#42474e]">
                Log UPI, Cash, or Collector receipt against any Cable TV or Broadband subscriber.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#42474e] hover:text-[#00263f] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subscriber Search & Picker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-[#00263f]">
            Select Subscriber *
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#42474e] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={subSearch}
              onChange={(e) => setSubSearch(e.target.value)}
              placeholder="Filter customer by name, ID, phone or area..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#f8f9ff] rounded-lg text-[12.5px] border border-[#dce9ff] focus:outline-none focus:border-[#0b3c5d]"
            />
          </div>
          <select
            value={selectedSub?.id || ''}
            onChange={(e) => handleSelectSubscriber(e.target.value)}
            className="w-full px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#dce9ff]"
          >
            {filteredSubs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.id}) • {s.zone} • {s.dueAmount > 0 ? `Due ₹${s.dueAmount.toFixed(2)}` : 'No Due'}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Customer Billing Snapshot */}
        {selectedSub && (
          <div className="grid grid-cols-3 gap-2.5 bg-[#eff4ff] p-3 rounded-xl border border-[#dce9ff] text-[12px]">
            <div>
              <span className="text-[10.5px] text-[#42474e] block">Current Plan</span>
              <span className="font-semibold text-[#00263f] line-clamp-1">
                {selectedSub.planName}
              </span>
            </div>
            <div>
              <span className="text-[10.5px] text-[#42474e] block">Current Due</span>
              <span className="font-code-data font-bold text-[#ff8928]">
                ₹{selectedSub.dueAmount.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-[10.5px] text-[#42474e] block">Balance After Pay</span>
              <span className="font-code-data font-bold text-[#10b981]">
                ₹{projectedDue.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* Amount & Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              Payment Amount (₹) *
            </label>
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[14px] font-bold text-[#00263f] border border-[#dce9ff]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              Payment Mode *
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#dce9ff]"
            >
              <option value="UPI">UPI / QR Pay</option>
              <option value="Cash">Office Counter Cash</option>
              <option value="Collector Cash">Field Collector Cash</option>
              <option value="Bank Transfer">Bank / NEFT / IMPS</option>
            </select>
          </div>
        </div>

        {/* Collector & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f] flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-[#0b3c5d]" /> Collected By
            </label>
            <select
              value={collectorName}
              onChange={(e) => setCollectorName(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#dce9ff]"
            >
              {collectors.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
              <option value="Office Counter">Office Counter</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#ff8928]" /> Payment Date
            </label>
            <input
              required
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] text-[#00263f] border border-[#dce9ff]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              UTR / Receipt Reference
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="UTR / Cash Book No."
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[12.5px] border border-[#dce9ff]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">Remarks (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Nov billing cycle"
              className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#00263f] cursor-pointer">
          <input
            type="checkbox"
            checked={extendValidityIfCleared}
            onChange={(e) => setExtendValidityIfCleared(e.target.checked)}
            className="w-4 h-4 accent-[#10b981] rounded"
          />
          <span>Activate / extend plan validity (30 Days) if due balance is cleared</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#eff4ff] text-[#00263f] text-[13px] font-semibold rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedSub || numericAmount <= 0}
            className="px-5 py-2 bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white text-[13px] font-bold rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save Payment Receipt</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* 2. Bulk Payment Excel Import Modal */
interface ParsedPaymentRow {
  rowNum: number;
  subscriberId: string;
  rawCustomerRef: string;
  amount: number;
  paymentMode: PaymentMode;
  collectorName: string;
  dateIso: string;
  reference: string;
  valid: boolean;
  errorReason?: string;
}

const normalizeHeader = (key: string) => key.toLowerCase().replace(/[^a-z0-9]/g, '');

const normalizePhoneDigits = (val: string) => val.replace(/\D/g, '').slice(-10);

const normalizePaymentMode = (raw?: string): PaymentMode => {
  const q = (raw || '').toLowerCase().trim();
  if (q.includes('upi') || q.includes('gpay') || q.includes('qr') || q.includes('paytm')) {
    return 'UPI';
  }
  if (q.includes('collector')) return 'Collector Cash';
  if (q.includes('bank') || q.includes('neft') || q.includes('imps')) return 'Bank Transfer';
  if (q.includes('cash')) return 'Cash';
  return 'UPI';
};

export const BulkPaymentExcelImportModal: React.FC<{
  subscribers: Subscriber[];
  collectors: Collector[];
  onClose: () => void;
  onImportPayments: (rows: BulkPaymentRowInput[]) => void;
}> = ({ subscribers, collectors, onClose, onImportPayments }) => {
  const [defaultMode, setDefaultMode] = useState<PaymentMode>('Cash');
  const [defaultCollector, setDefaultCollector] = useState<string>(
    collectors[0]?.name || 'Subrata Mondal'
  );
  const [defaultDate, setDefaultDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [overrideDefaults, setOverrideDefaults] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedPaymentRow[]>([]);
  const [parseError, setParseError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadSampleExcel = () => {
    const dueOrActive = [
      ...subscribers.filter((s) => s.dueAmount > 0),
      ...subscribers.filter((s) => s.dueAmount === 0),
    ].slice(0, 5);

    const sampleRows = dueOrActive.map((sub, idx) => ({
      Subscriber_ID: sub.id,
      Customer_Name: sub.name,
      Phone: sub.phone,
      Amount: sub.dueAmount > 0 ? sub.dueAmount : sub.totalBill,
      Payment_Mode: idx % 2 === 0 ? 'UPI' : 'Collector Cash',
      Payment_Date: defaultDate,
      Collector: sub.collectorName,
      Reference: idx % 2 === 0 ? `UTR-${632018500 + idx}` : `CASH-BOOK-${104 + idx}`,
    }));

    const worksheet = XLSX.utils.json_to_sheet(sampleRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bulk_Payments');
    XLSX.writeFile(workbook, 'bulk-payment-entry-template.xlsx');
  };

  const findSubscriberMatch = (
    rawId: string,
    rawPhone: string,
    rawName: string
  ): Subscriber | undefined => {
    if (rawId) {
      const idMatch = subscribers.find(
        (s) => s.id.toLowerCase() === rawId.toLowerCase()
      );
      if (idMatch) return idMatch;
    }
    if (rawPhone) {
      const targetDigits = normalizePhoneDigits(rawPhone);
      if (targetDigits.length >= 8) {
        const phoneMatch = subscribers.find(
          (s) => normalizePhoneDigits(s.phone) === targetDigits
        );
        if (phoneMatch) return phoneMatch;
      }
    }
    if (rawName) {
      const q = rawName.toLowerCase().trim();
      const nameMatch = subscribers.find((s) => s.name.toLowerCase() === q);
      if (nameMatch) return nameMatch;
      const partialMatch = subscribers.find((s) => s.name.toLowerCase().includes(q));
      if (partialMatch) return partialMatch;
    }
    return undefined;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setParseError('Excel workbook has no sheets.');
        setParsedRows([]);
        return;
      }
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[firstSheet],
        { defval: '' }
      );
      if (rawJson.length === 0) {
        setParseError('No payment rows found in the uploaded sheet.');
        setParsedRows([]);
        return;
      }

      const mapped: ParsedPaymentRow[] = rawJson.map((raw, idx) => {
        const norm: Record<string, string> = {};
        Object.entries(raw).forEach(([k, v]) => {
          norm[normalizeHeader(k)] = String(v ?? '').trim();
        });

        const rawId =
          norm.subscriberid || norm.customerid || norm.id || norm.subid || '';
        const rawPhone =
          norm.phone || norm.mobile || norm.mobilenumber || norm.whatsapp || '';
        const rawName =
          norm.customername || norm.name || norm.subscribername || '';
        const rawAmount =
          norm.amount || norm.paidamount || norm.payment || norm.collected || '0';
        const rawMode = norm.paymentmode || norm.mode || norm.method || '';
        const rawDate = norm.paymentdate || norm.date || '';
        const rawCollector = norm.collector || norm.collectorname || norm.agent || '';
        const rawRef =
          norm.reference || norm.utr || norm.receiptno || norm.receipt || '';

        const matchedSub = findSubscriberMatch(rawId, rawPhone, rawName);
        const amount = Number(
          (parseFloat(rawAmount.replace(/[^0-9.]/g, '')) || 0).toFixed(2)
        );
        const paymentMode =
          overrideDefaults || !rawMode ? defaultMode : normalizePaymentMode(rawMode);
        const collectorName =
          overrideDefaults || !rawCollector
            ? matchedSub?.collectorName || defaultCollector
            : rawCollector;
        const dateIso =
          overrideDefaults || !rawDate || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)
            ? defaultDate
            : rawDate;

        const valid = Boolean(matchedSub && amount > 0);
        const errorReason = !matchedSub
          ? 'Customer not matched'
          : amount <= 0
          ? 'Invalid amount'
          : undefined;

        return {
          rowNum: idx + 2,
          subscriberId: matchedSub?.id || '',
          rawCustomerRef: rawName || rawId || rawPhone || 'Unknown',
          amount,
          paymentMode,
          collectorName,
          dateIso,
          reference: rawRef || `XLS-PAY-${1000 + idx}`,
          valid,
          errorReason,
        };
      });

      setParsedRows(mapped);
    } catch {
      setParseError(
        'Could not parse Excel file. Please upload a valid .xlsx, .xls, or .csv sheet.'
      );
      setParsedRows([]);
    }
  };

  const updateRowSubscriber = (idx: number, subscriberId: string) => {
    const sub = subscribers.find((s) => s.id === subscriberId);
    setParsedRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const valid = Boolean(sub && row.amount > 0);
        return {
          ...row,
          subscriberId,
          collectorName: sub ? sub.collectorName : row.collectorName,
          valid,
          errorReason: !sub ? 'Customer not matched' : row.amount <= 0 ? 'Invalid amount' : undefined,
        };
      })
    );
  };

  const updateRowAmount = (idx: number, rawVal: string) => {
    const num = Math.max(0, Number((parseFloat(rawVal) || 0).toFixed(2)));
    setParsedRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const valid = Boolean(row.subscriberId && num > 0);
        return {
          ...row,
          amount: num,
          valid,
          errorReason: !row.subscriberId
            ? 'Customer not matched'
            : num <= 0
            ? 'Invalid amount'
            : undefined,
        };
      })
    );
  };

  const updateRowMode = (idx: number, mode: PaymentMode) => {
    setParsedRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, paymentMode: mode } : row))
    );
  };

  const validRows = parsedRows.filter((r) => r.valid);
  const totalImportAmount = validRows.reduce((sum, r) => sum + r.amount, 0);

  const handleConfirm = () => {
    if (validRows.length === 0) return;
    onImportPayments(
      validRows.map((r) => ({
        subscriberId: r.subscriberId,
        amount: r.amount,
        paymentMode: overrideDefaults ? defaultMode : r.paymentMode,
        collectorName: overrideDefaults ? defaultCollector : r.collectorName,
        dateIso: overrideDefaults ? defaultDate : r.dateIso,
        reference: r.reference,
      }))
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#00263f]/55 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#dce9ff] overflow-hidden">
        <div className="px-5 py-4 bg-[#eff4ff] border-b border-[#dce9ff] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#6ffbbe] text-[#002a1a] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#00263f]">
                Bulk Payment Entry via Excel Import
              </h3>
              <p className="text-[12px] text-[#42474e]">
                Import multiple customer payments (.xlsx / .xls / .csv) matched by Subscriber ID,
                Phone, or Name.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#42474e] hover:text-[#00263f] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f8f9ff] p-3.5 rounded-xl border border-[#dce9ff]">
            <div className="text-[12px] text-[#42474e]">
              Download a pre-filled sample Excel sheet containing your active customer IDs &amp;
              pending dues, then upload it back after updating amounts.
            </div>
            <button
              type="button"
              onClick={handleDownloadSampleExcel}
              className="px-3.5 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[12.5px] font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Payment Template (.xlsx)</span>
            </button>
          </div>

          {/* Defaults */}
          <div className="bg-[#eff4ff] rounded-xl p-4 border border-[#dce9ff] flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f]">
                  Default Payment Mode
                </label>
                <select
                  value={defaultMode}
                  onChange={(e) => setDefaultMode(e.target.value as PaymentMode)}
                  className="px-3 py-2 bg-white rounded-lg text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                >
                  <option value="UPI">UPI / QR Pay</option>
                  <option value="Cash">Office Counter Cash</option>
                  <option value="Collector Cash">Field Collector Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f]">
                  Default Collector
                </label>
                <select
                  value={defaultCollector}
                  onChange={(e) => setDefaultCollector(e.target.value)}
                  className="px-3 py-2 bg-white rounded-lg text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                >
                  {collectors.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Office Counter">Office Counter</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f]">
                  Default Payment Date
                </label>
                <input
                  type="date"
                  value={defaultDate}
                  onChange={(e) => setDefaultDate(e.target.value)}
                  className="px-3 py-2 bg-white rounded-lg font-code-data text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#00263f] cursor-pointer">
              <input
                type="checkbox"
                checked={overrideDefaults}
                onChange={(e) => setOverrideDefaults(e.target.checked)}
                className="w-4 h-4 accent-[#ff8928] rounded"
              />
              <span>
                Override Excel values and apply selected Mode, Collector &amp; Date to all rows
              </span>
            </label>
          </div>

          {/* Upload Dropzone */}
          <div className="border-2 border-dashed border-[#0b3c5d]/30 bg-[#f8f9ff] rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#dce9ff] text-[#0b3c5d] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13.5px] font-bold text-[#00263f]">
                  {fileName
                    ? `Loaded: ${fileName}`
                    : 'Choose Payment Excel File (.xlsx, .xls, .csv)'}
                </div>
                <p className="text-[11.5px] text-[#42474e]">
                  Columns:{' '}
                  <span className="font-code-data">
                    Subscriber_ID, Customer_Name, Phone, Amount, Payment_Mode, Payment_Date, Collector, Reference
                  </span>
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12.5px] font-bold rounded-lg cursor-pointer shrink-0"
            >
              {fileName ? 'Change Excel File' : 'Browse Excel File'}
            </button>
          </div>

          {parseError && (
            <div className="p-3 bg-[#ffdad6] text-[#93000a] rounded-lg text-[12.5px] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="border border-[#dce9ff] rounded-xl overflow-hidden">
              <div className="px-3.5 py-2.5 bg-[#eff4ff] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="font-bold text-[#00263f]">
                  Preview: {validRows.length} valid of {parsedRows.length} payment rows (Total: ₹
                  {totalImportAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })})
                </span>
                <span className="text-[#42474e]">
                  Adjust customer match, amount, or mode below if needed
                </span>
              </div>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead className="bg-[#f8f9ff] text-[#00263f] text-[11px] font-bold uppercase sticky top-0 border-b border-[#e5eeff]">
                    <tr>
                      <th className="py-2 px-3">Row</th>
                      <th className="py-2 px-3">Matched Subscriber</th>
                      <th className="py-2 px-3 text-right">Current Due</th>
                      <th className="py-2 px-3 text-right">Amount (₹)</th>
                      <th className="py-2 px-3">Mode</th>
                      <th className="py-2 px-3">Date &amp; Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    {parsedRows.map((row, idx) => {
                      const matchedSub = subscribers.find((s) => s.id === row.subscriberId);
                      return (
                        <tr key={row.rowNum} className={row.valid ? '' : 'bg-[#ffdad6]/40'}>
                          <td className="py-2 px-3 font-code-data text-[11px]">
                            {row.valid ? (
                              <span className="text-[#10b981] font-bold">#{row.rowNum}</span>
                            ) : (
                              <span className="text-[#ba1a1a] font-bold">Err</span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <select
                              value={row.subscriberId}
                              onChange={(e) => updateRowSubscriber(idx, e.target.value)}
                              className="px-2 py-1 bg-[#eff4ff] rounded text-[11.5px] font-semibold text-[#00263f] border border-[#dce9ff] max-w-[210px]"
                            >
                              <option value="">
                                -- Unmatched ({row.rawCustomerRef}) --
                              </option>
                              {subscribers.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name} ({s.id})
                                </option>
                              ))}
                            </select>
                            {row.errorReason && (
                              <div className="text-[10.5px] text-[#ba1a1a] font-semibold mt-0.5">
                                {row.errorReason}
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-code-data text-[#42474e]">
                            {matchedSub ? `₹${matchedSub.dueAmount.toFixed(2)}` : '—'}
                          </td>
                          <td className="py-2 px-3 text-right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={row.amount}
                              onChange={(e) => updateRowAmount(idx, e.target.value)}
                              className="w-24 px-2 py-1 bg-[#eff4ff] rounded font-code-data text-right font-bold text-[#00263f] border border-[#dce9ff]"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <select
                              disabled={overrideDefaults}
                              value={overrideDefaults ? defaultMode : row.paymentMode}
                              onChange={(e) =>
                                updateRowMode(idx, e.target.value as PaymentMode)
                              }
                              className="px-2 py-1 bg-[#eff4ff] rounded text-[11.5px] border border-[#dce9ff]"
                            >
                              <option value="UPI">UPI</option>
                              <option value="Cash">Cash</option>
                              <option value="Collector Cash">Collector Cash</option>
                              <option value="Bank Transfer">Bank Transfer</option>
                            </select>
                          </td>
                          <td className="py-2 px-3 font-code-data text-[11px] text-[#42474e]">
                            <div>{overrideDefaults ? defaultDate : row.dateIso}</div>
                            <div>{row.reference}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#eff4ff] border-t border-[#dce9ff] flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#42474e]">
            {validRows.length > 0
              ? `${validRows.length} payment(s) totaling ₹${totalImportAmount.toFixed(2)} ready to post.`
              : 'Upload a payment Excel sheet to preview & post receipts.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white text-[#00263f] text-[12.5px] font-semibold rounded-lg border border-[#dce9ff] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={validRows.length === 0}
              onClick={handleConfirm}
              className={`px-4 py-2 text-white text-[12.5px] font-bold rounded-lg flex items-center gap-1.5 ${
                validRows.length > 0
                  ? 'bg-[#10b981] hover:bg-[#059669] cursor-pointer'
                  : 'bg-[#72777e]/40 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Import {validRows.length} Payments</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
