import React, { useMemo, useState } from 'react';
import {
  IndianRupee,
  Download,
  ArrowDownLeft,
  UserCheck,
  ShieldCheck,
  QrCode,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import {
  CollectionTransaction,
  NavRoute,
  ServiceDivision,
} from '../../types/portal';

interface CollectionsBillingScreenProps {
  serviceDivision: ServiceDivision;
  transactions: CollectionTransaction[];
  onNavigate: (route: NavRoute) => void;
  onOpenAddPayment: () => void;
  onOpenBulkPaymentImport: () => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const CollectionsBillingScreen: React.FC<CollectionsBillingScreenProps> = ({
  serviceDivision,
  transactions,
  onNavigate,
  onOpenAddPayment,
  onOpenBulkPaymentImport,
  onOpenSubscriberDetail,
  onNotify,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | CollectionTransaction['type']>('all');
  const [collectorFilter, setCollectorFilter] = useState<string>('all');

  const scopedTransactions = useMemo(() => {
    if (serviceDivision === 'all') return transactions;
    return transactions.filter((t) => !t.serviceType || t.serviceType === serviceDivision);
  }, [transactions, serviceDivision]);

  const collectors = useMemo(
    () =>
      Array.from(
        new Set(scopedTransactions.map((t) => t.collectorName).filter(Boolean) as string[])
      ).sort(),
    [scopedTransactions]
  );

  const filtered = useMemo(() => {
    return scopedTransactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (collectorFilter !== 'all' && t.collectorName !== collectorFilter) return false;
      return true;
    });
  }, [scopedTransactions, typeFilter, collectorFilter]);

  const totalCollected = useMemo(
    () => scopedTransactions.reduce((acc, t) => acc + t.amount, 0),
    [scopedTransactions]
  );

  const totalUpiRecoveries = useMemo(
    () =>
      scopedTransactions
        .filter((t) => t.type === 'upi_collection')
        .reduce((acc, t) => acc + t.amount, 0),
    [scopedTransactions]
  );

  const totalCashAndCollector = useMemo(
    () =>
      scopedTransactions
        .filter(
          (t) =>
            t.type === 'cash_collection' ||
            t.type === 'collector_settlement' ||
            t.type === 'plan_renewal'
        )
        .reduce((acc, t) => acc + t.amount, 0),
    [scopedTransactions]
  );

  const handleExportCsv = () => {
    const header = [
      'Receipt ID',
      'Timestamp',
      'Type',
      'Description',
      'Collector',
      'Area',
      'Reference',
      'Amount (INR)',
    ];
    const rows = filtered.map((t) => [
      t.id,
      t.timestamp,
      t.type,
      `"${t.title.replaceAll('"', '""')}"`,
      t.collectorName || 'Counter',
      t.area || '-',
      t.reference,
      t.amount.toFixed(2),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `purusattyamam-collections-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded Collections & Billing ledger CSV.', 'success');
  };

  return (
    <div className="flex flex-col w-full gap-5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[#42474e] text-[12px] font-medium">
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  serviceDivision === 'broadband'
                    ? 'broadband-dashboard'
                    : 'cable-tv-dashboard'
                )
              }
              className="hover:text-[#00263f] cursor-pointer"
            >
              {serviceDivision === 'broadband' ? 'Broadband Dashboard' : 'Cable TV Dashboard'}
            </button>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span className="text-[#00263f] font-semibold">Collections &amp; Billing</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            Collections &amp; Collector Billing Ledger
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Track direct UPI reminder payments, collector-wise field cash collections, and
            subscriber renewal receipts.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAddPayment}
            className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Payment Entry</span>
          </button>
          <button
            type="button"
            onClick={onOpenBulkPaymentImport}
            className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Bulk Payment Excel Import</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Collection KPI Cards (No Wallet) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#00263f] text-white rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#cee5ff] uppercase tracking-wider">
                Total Recorded Collections
              </span>
              <div className="font-code-data text-[30px] font-bold mt-1">
                ₹{totalCollected.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-[#6ffbbe]" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[12px]">
            <span className="text-[#6ffbbe] flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Direct Bank / Cash Settlement
            </span>
            <span className="font-code-data text-[#dce9ff]">
              {scopedTransactions.length} Receipts
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider">
                Direct UPI Reminder Collections
              </span>
              <div className="font-code-data text-[28px] font-bold text-[#10b981] mt-1">
                ₹{totalUpiRecoveries.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#10b981] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[12px] text-[#42474e] mt-3">
            Direct subscriber UPI payments received via WhatsApp &amp; SMS payment links.
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider">
                Field Collector Cash &amp; Desk Pay
              </span>
              <div className="font-code-data text-[28px] font-bold text-[#ff8928] mt-1">
                ₹{totalCashAndCollector.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[12px] text-[#42474e] mt-3">
            Cash &amp; desk renewals collected directly by area field collectors.
          </p>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden">
        <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#eff4ff]">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-[16px] font-bold text-[#00263f]">
              Subscriber Payment &amp; Collector Ledger (Receipt History)
            </h2>
            <select
              value={collectorFilter}
              onChange={(e) => setCollectorFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#eff4ff] rounded-lg text-[12px] font-semibold text-[#00263f] border border-[#dce9ff]"
            >
              <option value="all">All Collectors</option>
              {collectors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg flex-wrap">
            {(
              [
                { id: 'all', label: 'All Receipts' },
                { id: 'upi_collection', label: 'UPI Collections' },
                { id: 'cash_collection', label: 'Cash Receipts' },
                { id: 'collector_settlement', label: 'Collector Batches' },
                { id: 'plan_renewal', label: 'Plan Renewals' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-2.5 py-1 rounded text-[11.5px] transition-colors cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase tracking-wider border-b border-[#e5eeff]">
                <th className="py-2.5 px-4">Receipt ID &amp; Time</th>
                <th className="py-2.5 px-4">Description</th>
                <th className="py-2.5 px-4">Collector &amp; Area</th>
                <th className="py-2.5 px-4">Mode</th>
                <th className="py-2.5 px-4">Reference</th>
                <th className="py-2.5 px-4 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
              {filtered.map((txn) => (
                <tr key={txn.id} className="hover:bg-[#eff4ff]/50">
                  <td className="py-2.5 px-4">
                    <div className="font-code-data font-bold text-[#00263f]">{txn.id}</div>
                    <div className="font-code-data text-[11px] text-[#42474e]">{txn.timestamp}</div>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-[#0b1c30]">{txn.title}</div>
                    {txn.subscriberId && (
                      <button
                        type="button"
                        onClick={() => onOpenSubscriberDetail(txn.subscriberId!)}
                        className="text-[11.5px] font-semibold text-[#0b3c5d] hover:text-[#ff8928] hover:underline cursor-pointer mt-0.5 inline-flex items-center gap-1"
                      >
                        <span>
                          {txn.subscriberName || txn.subscriberId} ({txn.subscriberId})
                        </span>
                        <span className="text-[10.5px] text-[#42474e] font-normal">
                          • View Recharge &amp; Payment History
                        </span>
                      </button>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#00263f]">
                      {txn.collectorName || 'Office Counter'}
                    </div>
                    <div className="text-[11px] text-[#42474e]">{txn.area || 'South Kolkata'}</div>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#eff4ff] text-[#00263f]">
                      <ArrowDownLeft className="w-3 h-3 text-[#10b981]" />
                      {txn.paymentMode || txn.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-code-data text-[11.5px] text-[#42474e]">
                    {txn.reference}
                  </td>
                  <td className="py-2.5 px-4 text-right font-code-data font-bold text-[#10b981]">
                    +₹{txn.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
