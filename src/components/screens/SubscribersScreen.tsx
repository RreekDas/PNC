import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  FileSpreadsheet,
  Search,
  Send,
  Zap,
  Wifi,
  Tv,
  Power,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  Collector,
  NavRoute,
  ServiceDivision,
  Subscriber,
  SubscriberStatus,
} from '../../types/portal';

interface SubscribersScreenProps {
  serviceDivision: ServiceDivision;
  subscribers: Subscriber[];
  collectors: Collector[];
  onNavigate: (route: NavRoute) => void;
  onOpenAddSubscriber: () => void;
  onOpenBulkImport: () => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
  onStartRechargeForSubscriber: (subscriberId: string) => void;
  onSendSingleReminder: (subscriberId: string, channel: 'whatsapp' | 'sms') => void;
  onToggleSuspendSubscriber: (subscriberId: string) => void;
}

export const SubscribersScreen: React.FC<SubscribersScreenProps> = ({
  serviceDivision,
  subscribers,
  collectors,
  onNavigate,
  onOpenAddSubscriber,
  onOpenBulkImport,
  onOpenSubscriberDetail,
  onStartRechargeForSubscriber,
  onSendSingleReminder,
  onToggleSuspendSubscriber,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SubscriberStatus>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [collectorFilter, setCollectorFilter] = useState<string>('all');

  const scopedSubscribers = useMemo(() => {
    if (serviceDivision === 'all') return subscribers;
    return subscribers.filter((s) => s.serviceType === serviceDivision);
  }, [subscribers, serviceDivision]);

  const zones = useMemo(
    () => Array.from(new Set(scopedSubscribers.map((s) => s.zone))).sort(),
    [scopedSubscribers]
  );

  const collectorOptions = useMemo(
    () =>
      Array.from(
        new Set([
          ...collectors.map((c) => c.name),
          ...scopedSubscribers.map((s) => s.collectorName),
        ])
      ).sort(),
    [collectors, scopedSubscribers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedSubscribers.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (zoneFilter !== 'all' && s.zone !== zoneFilter) return false;
      if (collectorFilter !== 'all' && s.collectorName !== collectorFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.oltPort.toLowerCase().includes(q) ||
        s.macAddress.toLowerCase().includes(q) ||
        (s.stbNumber && s.stbNumber.toLowerCase().includes(q)) ||
        (s.vcNumber && s.vcNumber.toLowerCase().includes(q)) ||
        s.zone.toLowerCase().includes(q) ||
        s.collectorName.toLowerCase().includes(q)
      );
    });
  }, [scopedSubscribers, query, statusFilter, zoneFilter, collectorFilter]);

  const counts = useMemo(
    () => ({
      all: scopedSubscribers.length,
      active: scopedSubscribers.filter((s) => s.status === 'active').length,
      expiring: scopedSubscribers.filter(
        (s) => s.status === 'expiring_today' || s.status === 'due_soon'
      ).length,
      overdue: scopedSubscribers.filter((s) => s.status === 'overdue' || s.status === 'suspended')
        .length,
    }),
    [scopedSubscribers]
  );

  return (
    <div className="flex flex-col w-full gap-5">
      {/* Header */}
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
            <span className="text-[#00263f] font-semibold">Subscribers Directory</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            {serviceDivision === 'cable_tv'
              ? 'Cable TV Subscribers & STB Registry'
              : serviceDivision === 'broadband'
              ? 'Broadband Subscribers & ONU Registry'
              : 'Subscribers Directory (Cable TV STB & Broadband ONU Registry)'}
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Manage active Cable TV (STB/VC) &amp; FTTH Broadband (ONU/MAC) subscribers, signal
            health, and instant line activation.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 self-start xl:self-auto">
          <button
            type="button"
            onClick={onOpenAddSubscriber}
            className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Customer</span>
          </button>
          <button
            type="button"
            onClick={onOpenBulkImport}
            className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Bulk Excel Import (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-xl p-3.5 border border-[#e5eeff] shadow-xs">
          <span className="text-[11px] font-semibold text-[#42474e] uppercase">
            Total Registered
          </span>
          <span className="font-code-data text-[22px] font-bold text-[#00263f] block mt-1">
            {counts.all}
          </span>
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#e5eeff] shadow-xs">
          <span className="text-[11px] font-semibold text-[#42474e] uppercase">
            Active &amp; Paid
          </span>
          <span className="font-code-data text-[22px] font-bold text-[#10b981] block mt-1">
            {counts.active}
          </span>
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#e5eeff] shadow-xs">
          <span className="text-[11px] font-semibold text-[#42474e] uppercase">
            Expiring / Due Soon
          </span>
          <span className="font-code-data text-[22px] font-bold text-[#ff8928] block mt-1">
            {counts.expiring}
          </span>
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#e5eeff] shadow-xs">
          <span className="text-[11px] font-semibold text-[#42474e] uppercase">
            Overdue / Cut-off
          </span>
          <span className="font-code-data text-[22px] font-bold text-[#ba1a1a] block mt-1">
            {counts.overdue}
          </span>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden flex flex-col">
        <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-4 h-4 text-[#42474e] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, name, mobile, STB or MAC..."
                className="pl-9 pr-3 py-1.5 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff] focus:bg-white focus:border-[#0b3c5d] focus:outline-none w-64"
              />
            </div>

            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#eff4ff] rounded-lg text-[12.5px] font-medium text-[#00263f] border border-[#dce9ff] focus:outline-none"
            >
              <option value="all">All Areas</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>

            <select
              value={collectorFilter}
              onChange={(e) => setCollectorFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#eff4ff] rounded-lg text-[12.5px] font-medium text-[#00263f] border border-[#dce9ff] focus:outline-none"
            >
              <option value="all">All Collectors</option>
              {collectorOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg flex-wrap">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'expiring_today', label: 'Expiring Today' },
                { id: 'overdue', label: 'Overdue' },
                { id: 'suspended', label: 'Suspended' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded text-[11.5px] transition-colors cursor-pointer ${
                  statusFilter === tab.id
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
                <th className="py-2.5 px-3">Subscriber &amp; Service</th>
                <th className="py-2.5 px-3">Area &amp; Collector</th>
                <th className="py-2.5 px-3">Mobile</th>
                <th className="py-2.5 px-3">Hardware / Signal</th>
                <th className="py-2.5 px-3">Plan / Bouquet</th>
                <th className="py-2.5 px-3 text-right">Due Balance</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
              {filtered.map((sub) => {
                const isCable = sub.serviceType === 'cable_tv';
                const weakSignal = isCable
                  ? (sub.rfSignalDbUv || 68) < 58
                  : sub.onuPowerDbm < -25;
                return (
                  <tr key={sub.id} className="hover:bg-[#eff4ff]/50 transition-colors">
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenSubscriberDetail(sub.id)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#00263f]">{sub.name}</span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              isCable
                                ? 'bg-[#ffdcc6] text-[#642f00]'
                                : 'bg-[#dce9ff] text-[#00263f]'
                            }`}
                          >
                            {isCable ? 'Cable TV' : 'Broadband'}
                          </span>
                        </div>
                        <div className="font-code-data text-[11px] text-[#42474e]">
                          {sub.id}
                        </div>
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#00263f]">{sub.zone}</div>
                      <div className="text-[11px] text-[#42474e]">{sub.collectorName}</div>
                    </td>
                    <td className="py-2.5 px-3 font-code-data text-[12px] whitespace-nowrap">
                      {sub.phone}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-code-data text-[11.5px] font-semibold text-[#00263f]">
                        {isCable ? sub.stbNumber || sub.oltPort : sub.oltPort}
                      </div>
                      <div
                        className={`font-code-data text-[11px] flex items-center gap-1 ${
                          weakSignal ? 'text-[#ba1a1a] font-bold' : 'text-[#10b981]'
                        }`}
                      >
                        {weakSignal ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : isCable ? (
                          <Tv className="w-3 h-3" />
                        ) : (
                          <Wifi className="w-3 h-3" />
                        )}
                        {isCable
                          ? `${(sub.rfSignalDbUv || 68).toFixed(1)} dBµV`
                          : `${sub.onuPowerDbm.toFixed(1)} dBm`}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="bg-[#e5eeff] px-2 py-0.5 rounded text-[11px] font-semibold text-[#00263f] whitespace-nowrap">
                        {sub.planName}
                      </span>
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-code-data font-bold ${
                        sub.dueAmount > 0 ? 'text-[#ff8928]' : 'text-[#10b981]'
                      }`}
                    >
                      {sub.dueAmount > 0 ? `₹${sub.dueAmount.toFixed(2)}` : '₹0.00'}
                    </td>
                    <td className="py-2.5 px-3">
                      {sub.status === 'active' ? (
                        <span className="inline-flex items-center gap-1 bg-[#6ffbbe] text-[#002a1a] px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3" /> {sub.expiryLabel}
                        </span>
                      ) : sub.status === 'suspended' ? (
                        <span className="inline-flex items-center gap-1 bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap">
                          {isCable ? 'E-16 Deactivated' : 'Suspended'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-[#ffdcc6] text-[#642f00] px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap">
                          {sub.expiryLabel}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onStartRechargeForSubscriber(sub.id)}
                          title="Recharge Plan"
                          className="px-2 py-1 bg-[#ff8928] hover:bg-[#964900] text-white text-[11px] font-semibold rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Zap className="w-3 h-3" /> Recharge
                        </button>
                        {sub.dueAmount > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onSendSingleReminder(
                                sub.id,
                                sub.channel === 'sms' ? 'sms' : 'whatsapp'
                              )
                            }
                            title="Send Reminder"
                            className="p-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#10b981] rounded cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleSuspendSubscriber(sub.id)}
                          title={
                            sub.status === 'suspended'
                              ? 'Restore / Send CAS Hit'
                              : 'Suspend Connection'
                          }
                          className={`p-1.5 rounded cursor-pointer ${
                            sub.status === 'suspended'
                              ? 'bg-[#6ffbbe] text-[#002a1a]'
                              : 'bg-[#eff4ff] hover:bg-[#ffdad6] text-[#ba1a1a]'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenSubscriberDetail(sub.id)}
                          title="Inspect Details"
                          className="p-1.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#00263f] rounded cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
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
    </div>
  );
};
