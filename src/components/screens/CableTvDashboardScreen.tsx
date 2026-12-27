import React, { useMemo, useState } from 'react';
import {
  Tv,
  IndianRupee,
  Clock,
  Ticket,
  Zap,
  MessageSquareText,
  UserPlus,
  FileSpreadsheet,
  Radio,
  Send,
  ArrowUpRight,
  TrendingUp,
  Power,
  RefreshCw,
  Wifi,
} from 'lucide-react';
import {
  BroadbandPlan,
  CableRfNode,
  CollectionTransaction,
  NavRoute,
  Subscriber,
  SupportTicket,
} from '../../types/portal';

interface CableTvDashboardScreenProps {
  subscribers: Subscriber[];
  plans: BroadbandPlan[];
  tickets: SupportTicket[];
  rfNodes: CableRfNode[];
  transactions: CollectionTransaction[];
  onNavigate: (route: NavRoute) => void;
  onSwitchToBroadbandDashboard: () => void;
  onSendSingleReminder: (subscriberId: string, channel: 'whatsapp' | 'sms') => void;
  onStartRechargeForSubscriber: (subscriberId: string) => void;
  onToggleSuspendSubscriber: (subscriberId: string) => void;
  onOpenAddSubscriber: () => void;
  onOpenBulkImport: () => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const CATV_WEEKLY_COLLECTION = [
  { day: 'Tue', date: '10 Nov', cash: 7400, upi: 9200 },
  { day: 'Wed', date: '11 Nov', cash: 6200, upi: 11400 },
  { day: 'Thu', date: '12 Nov', cash: 8900, upi: 12100 },
  { day: 'Fri', date: '13 Nov', cash: 6800, upi: 13600 },
  { day: 'Sat', date: '14 Nov', cash: 10200, upi: 15800 },
  { day: 'Sun', date: '15 Nov', cash: 6900, upi: 14100 },
  { day: 'Mon', date: '16 Nov', cash: 5400, upi: 12450 },
];

export const CableTvDashboardScreen: React.FC<CableTvDashboardScreenProps> = ({
  subscribers,
  plans,
  tickets,
  rfNodes,
  transactions,
  onNavigate,
  onSwitchToBroadbandDashboard,
  onSendSingleReminder,
  onStartRechargeForSubscriber,
  onToggleSuspendSubscriber,
  onOpenAddSubscriber,
  onOpenBulkImport,
  onOpenSubscriberDetail,
  onNotify,
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6);
  const [casRefreshing, setCasRefreshing] = useState(false);

  const catvSubscribers = useMemo(
    () => subscribers.filter((s) => s.serviceType === 'cable_tv'),
    [subscribers]
  );
  const catvPlans = useMemo(
    () => plans.filter((p) => p.serviceType === 'cable_tv'),
    [plans]
  );
  const catvTickets = useMemo(
    () => tickets.filter((t) => t.serviceType === 'cable_tv'),
    [tickets]
  );
  const catvTransactions = useMemo(
    () => transactions.filter((t) => !t.serviceType || t.serviceType === 'cable_tv'),
    [transactions]
  );

  const dueCatvSubs = useMemo(
    () => catvSubscribers.filter((s) => s.dueAmount > 0),
    [catvSubscribers]
  );
  const totalDueCatv = useMemo(
    () => dueCatvSubs.reduce((sum, s) => sum + s.dueAmount, 0),
    [dueCatvSubs]
  );
  const totalActiveStbs = useMemo(
    () => rfNodes.reduce((acc, n) => acc + n.activeStbs, 0),
    [rfNodes]
  );
  const openCatvTickets = useMemo(
    () => catvTickets.filter((t) => t.status !== 'Resolved'),
    [catvTickets]
  );
  const e16SuspendedCount = useMemo(
    () => catvSubscribers.filter((s) => s.status === 'suspended').length,
    [catvSubscribers]
  );

  const maxWeeklyTotal = Math.max(...CATV_WEEKLY_COLLECTION.map((d) => d.cash + d.upi));
  const activeDay = CATV_WEEKLY_COLLECTION[selectedDayIdx];

  const handleBulkCasRefresh = () => {
    setCasRefreshing(true);
    setTimeout(() => {
      setCasRefreshing(false);
      onNotify(
        'CAS Headend EMM refresh hit broadcast to all 6 CATV RF Nodes (420 QAM channels synced).',
        'success'
      );
    }, 600);
  };

  return (
    <div className="flex flex-col w-full gap-5">
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[#42474e] text-[12px] font-medium">
            <span className="text-[#964900] font-bold">1. Cable TV Dashboard</span>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span>Digital CATV &amp; Set-Top Box Operations (KOL-S-04)</span>
          </div>
          <div className="flex items-center flex-wrap gap-2.5 mt-0.5">
            <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#ffdcc6] text-[#964900] inline-flex items-center justify-center shrink-0">
                <Tv className="w-4 h-4" />
              </span>
              Cable TV &amp; STB Command Center
            </h1>
            <span className="bg-[#ffdcc6] text-[#642f00] px-3 py-1 rounded-full text-[11.5px] font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              Jadavpur CAS Headend • 420 QAM Channels Live
            </span>
          </div>
          <p className="text-[12.5px] text-[#42474e]">
            Monitor active Set-Top Boxes (STBs), NCF &amp; broadcaster bouquet collections, E-16
            deactivations, and RF node signal health.
          </p>
        </div>

        {/* Quick Operations Strip */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchToBroadbandDashboard}
            className="px-3 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[12.5px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Wifi className="w-4 h-4" />
            <span>2. Broadband Dashboard</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddSubscriber}
            className="px-3.5 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
          <button
            type="button"
            onClick={onOpenBulkImport}
            className="px-3.5 py-2 bg-[#10b981] hover:bg-[#059669] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Bulk Excel Import</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('recharge-and-plans')}
            className="px-3 py-2 bg-white hover:bg-[#eff4ff] text-[#00263f] text-[12.5px] font-semibold rounded-lg shadow-xs border border-[#dce9ff] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Zap className="w-4 h-4 text-[#ff8928]" />
            <span>STB Recharge</span>
          </button>
        </div>
      </div>

      {/* Cable TV 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Active Set-Top Boxes (STBs)
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                {totalActiveStbs}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">Boxes</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <Tv className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">E-16 Cut-off: {e16SuspendedCount} STB</span>
            <span className="font-code-data text-[#002a1a] font-bold bg-[#6ffbbe] px-2 py-0.5 rounded">
              89% HD Boxes
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Monthly Cable TV Collections (CATV MTD)
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                ₹2,48,600
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#10b981] flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">NCF + Bouquet Margin:</span>
            <span className="font-code-data text-[#10b981] font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> ₹1,12,480
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Cable TV Pending Due (STB Due)
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ff8928] mt-1 block leading-tight">
                ₹{totalDueCatv.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">{dueCatvSubs.length} STBs Pending</span>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="text-[#00263f] font-bold hover:underline cursor-pointer"
            >
              Send WA Nudge →
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                RF Signal &amp; CATV Faults
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ba1a1a] mt-1 block leading-tight">
                {String(openCatvTickets.length).padStart(2, '0')}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">
                  Open Faults
                </span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdad6] text-[#93000a] flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">Avg RF: 68.4 dBµV</span>
            <button
              type="button"
              onClick={() => onNavigate('complaints-and-tickets')}
              className="text-[#00263f] font-bold hover:underline cursor-pointer"
            >
              CATV Tickets →
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: CATV Collection Chart + Bouquet Mix & CAS Headend Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#eff4ff]">
            <div>
              <h2 className="text-[16px] font-bold text-[#00263f]">
                7-Day CATV Bouquet Collection Breakdown
              </h2>
              <p className="text-[12px] text-[#42474e]">
                Daily breakdown of WhatsApp UPI STB renewals vs door-to-door cash collection.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px] font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#ff8928]" /> UPI STB Pay
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#00263f]" /> Cash Collection
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-48 pt-4 px-1">
            {CATV_WEEKLY_COLLECTION.map((item, idx) => {
              const total = item.cash + item.upi;
              const heightPct = Math.round((total / maxWeeklyTotal) * 100);
              const upiPct = Math.round((item.upi / total) * 100);
              const isSelected = idx === selectedDayIdx;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`flex flex-col items-center gap-2 h-full justify-end cursor-pointer rounded-lg p-1 transition-colors ${
                    isSelected ? 'bg-[#fff7f0]' : 'hover:bg-[#f8f9ff]'
                  }`}
                >
                  <span className="font-code-data text-[10.5px] font-semibold text-[#00263f]">
                    ₹{(total / 1000).toFixed(1)}k
                  </span>
                  <div
                    style={{ height: `${Math.max(22, heightPct)}%` }}
                    className={`w-full max-w-[38px] rounded-t-md overflow-hidden flex flex-col justify-end ${
                      isSelected ? 'ring-2 ring-[#ff8928]' : ''
                    }`}
                  >
                    <div style={{ height: `${100 - upiPct}%` }} className="w-full bg-[#00263f]" />
                    <div style={{ height: `${upiPct}%` }} className="w-full bg-[#ff8928]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#42474e]">{item.day}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#eff4ff] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-[12px]">
            <div>
              <span className="font-bold text-[#00263f]">{activeDay.date} CATV Total:</span>{' '}
              <span className="font-code-data font-bold text-[#00263f]">
                ₹{(activeDay.cash + activeDay.upi).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-4 font-code-data text-[12px]">
              <span className="text-[#964900] font-bold">
                UPI: ₹{activeDay.upi.toLocaleString('en-IN')}
              </span>
              <span className="text-[#00263f] font-bold">
                Cash: ₹{activeDay.cash.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Channel Bouquet Mix + CAS Headend Status */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#00263f]">Channel Bouquet Share</h3>
              <button
                type="button"
                onClick={() => onNavigate('recharge-and-plans')}
                className="text-[11.5px] font-semibold text-[#964900] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                All Packs <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {catvPlans.length === 0 ? (
                <div className="p-3 bg-[#eff4ff] rounded-lg text-[12px] text-[#42474e] flex flex-col gap-2">
                  <span>No Cable TV packs created yet.</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('recharge-and-plans')}
                    className="self-start px-3 py-1 bg-[#ff8928] text-white text-[11.5px] font-bold rounded cursor-pointer"
                  >
                    + Add Pack in STB Recharge
                  </button>
                </div>
              ) : (
                catvPlans.map((p) => {
                  const total = catvPlans.reduce((a, b) => a + b.activeCount, 0) || 1;
                  const pct = Math.round((p.activeCount / total) * 100);
                  return (
                    <div key={p.id} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-[#00263f] truncate pr-2">{p.name}</span>
                        <span className="font-code-data text-[#42474e] shrink-0">
                          {p.activeCount} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[#eff4ff] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#ff8928]"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-[#00263f] text-white rounded-xl p-4 shadow-xs flex flex-col justify-between flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-[#ffdcc6] uppercase tracking-wider">
                  CATV CAS &amp; RF Headend
                </span>
                <h3 className="text-[17px] font-bold mt-1">6 / 6 RF Nodes Synced</h3>
                <p className="text-[12px] text-[#dce9ff] mt-1">
                  RF-NODE-05 (Kudghat) at 54.1 dBµV. Trigger CAS EMM re-hit for scrambled STBs.
                </p>
              </div>
              <Radio className="w-6 h-6 text-[#ff8928] shrink-0" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleBulkCasRefresh}
                className="w-full py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${casRefreshing ? 'animate-spin' : ''}`} />
                <span>Send Bulk CAS EMM Re-Hit</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('olt-and-fiber-health')}
                className="w-full py-1.5 bg-[#0b3c5d] hover:bg-[#1f4a6c] text-white text-[12px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Inspect CATV RF Nodes →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Cable TV Priority STB Renewal Queue + Recent CATV Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden flex flex-col">
          <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#eff4ff]">
            <div>
              <h2 className="text-[15.5px] font-bold text-[#00263f]">
                Cable TV STB Renewals &amp; Customer List
              </h2>
              <p className="text-[12px] text-[#42474e]">
                Area &amp; Collector-wise Cable TV subscribers, WhatsApp bill link, and E-16 control.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAddSubscriber}
                className="px-2.5 py-1 bg-[#eff4ff] hover:bg-[#ffdcc6] text-[#00263f] text-[11.5px] font-bold rounded flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#ff8928]" /> + Add
              </button>
              <button
                type="button"
                onClick={onOpenBulkImport}
                className="px-2.5 py-1 bg-[#eff4ff] hover:bg-[#d1fae5] text-[#00263f] text-[11.5px] font-bold rounded flex items-center gap-1 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#10b981]" /> Excel
              </button>
              <button
                type="button"
                onClick={() => onNavigate('subscribers')}
                className="text-[12px] font-semibold text-[#964900] hover:underline whitespace-nowrap cursor-pointer ml-1"
              >
                All STBs ({catvSubscribers.length})
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase">
                  <th className="py-2 px-3">Subscriber &amp; STB</th>
                  <th className="py-2 px-3">Area &amp; Collector</th>
                  <th className="py-2 px-3">Bouquet</th>
                  <th className="py-2 px-3 text-right">Due</th>
                  <th className="py-2 px-3">RF / Status</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
                {catvSubscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#eff4ff]/50">
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenSubscriberDetail(sub.id)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        <div className="font-semibold text-[#00263f]">{sub.name}</div>
                        <div className="font-code-data text-[11px] text-[#42474e]">
                          {sub.id} • {sub.stbNumber}
                        </div>
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#00263f] text-[12px]">{sub.zone}</div>
                      <div className="text-[11px] text-[#42474e]">{sub.collectorName}</div>
                    </td>
                    <td className="py-2.5 px-3 text-[12px]">{sub.planName}</td>
                    <td
                      className={`py-2.5 px-3 text-right font-code-data font-bold ${
                        sub.dueAmount > 0 ? 'text-[#ff8928]' : 'text-[#10b981]'
                      }`}
                    >
                      ₹{sub.dueAmount.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-code-data text-[11px] text-[#00263f]">
                        {(sub.rfSignalDbUv || 68).toFixed(1)} dBµV
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap ${
                          sub.status === 'active'
                            ? 'bg-[#6ffbbe] text-[#002a1a]'
                            : 'bg-[#ffdad6] text-[#93000a]'
                        }`}
                      >
                        {sub.expiryLabel}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {sub.dueAmount > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onSendSingleReminder(
                                sub.id,
                                sub.channel === 'sms' ? 'sms' : 'whatsapp'
                              )
                            }
                            className="px-2 py-1 bg-[#10b981] hover:bg-[#059669] text-white text-[11px] font-semibold rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3 h-3" /> WA
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onStartRechargeForSubscriber(sub.id)}
                          className="px-2 py-1 bg-[#ff8928] hover:bg-[#964900] text-white text-[11px] font-semibold rounded cursor-pointer"
                        >
                          Renew
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSuspendSubscriber(sub.id)}
                          title={sub.status === 'suspended' ? 'Activate STB' : 'E-16 Cut-off'}
                          className={`p-1 rounded cursor-pointer ${
                            sub.status === 'suspended'
                              ? 'bg-[#6ffbbe] text-[#002a1a]'
                              : 'bg-[#eff4ff] text-[#ba1a1a]'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15.5px] font-bold text-[#00263f]">
              Cable TV Settlements &amp; WA Tools
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('collections-and-billing')}
              className="text-[12px] font-semibold text-[#0b3c5d] hover:underline cursor-pointer"
            >
              Ledger →
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {catvTransactions.slice(0, 4).map((txn) => (
              <div
                key={txn.id}
                onClick={() => txn.subscriberId && onOpenSubscriberDetail(txn.subscriberId)}
                className={`p-2.5 bg-[#eff4ff] rounded-lg flex items-center justify-between gap-2 ${
                  txn.subscriberId ? 'hover:bg-[#dce9ff] cursor-pointer transition-colors' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#00263f] truncate">
                    {txn.title}
                  </div>
                  <div className="font-code-data text-[11px] text-[#42474e]">
                    {txn.timestamp} • {txn.reference}
                  </div>
                </div>
                <span
                  className={`font-code-data text-[13px] font-bold shrink-0 ${
                    txn.amount >= 0 ? 'text-[#10b981]' : 'text-[#ba1a1a]'
                  }`}
                >
                  {txn.amount >= 0 ? '+' : '-'}₹{Math.abs(txn.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="mt-auto w-full py-2.5 bg-[#eff4ff] hover:bg-[#ffdcc6] text-[#00263f] text-[12.5px] font-bold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4 text-[#ff8928]" />
            <span>Open Automated Cable TV WA Reminder Engine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
