import React, { useMemo, useState } from 'react';
import {
  Wifi,
  IndianRupee,
  Clock,
  Ticket,
  Zap,
  MessageSquareText,
  UserPlus,
  Router,
  Send,
  ArrowUpRight,
  TrendingUp,
  Tv,
  Activity,
} from 'lucide-react';
import {
  BroadbandPlan,
  CollectionTransaction,
  NavRoute,
  OltNode,
  Subscriber,
  SupportTicket,
} from '../../types/portal';

interface BroadbandDashboardScreenProps {
  subscribers: Subscriber[];
  plans: BroadbandPlan[];
  tickets: SupportTicket[];
  oltNodes: OltNode[];
  transactions: CollectionTransaction[];
  recoveredTodayAmount: number;
  onNavigate: (route: NavRoute) => void;
  onSwitchToCableTvDashboard: () => void;
  onSendSingleReminder: (subscriberId: string, channel: 'whatsapp' | 'sms') => void;
  onStartRechargeForSubscriber: (subscriberId: string) => void;
  onOpenAddSubscriber: () => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
}

const FIBER_WEEKLY_COLLECTION = [
  { day: 'Tue', date: '10 Nov', cash: 6800, upi: 12600 },
  { day: 'Wed', date: '11 Nov', cash: 5600, upi: 15000 },
  { day: 'Thu', date: '12 Nov', cash: 7600, upi: 17000 },
  { day: 'Fri', date: '13 Nov', cash: 6600, upi: 17600 },
  { day: 'Sat', date: '14 Nov', cash: 9000, upi: 22600 },
  { day: 'Sun', date: '15 Nov', cash: 5700, upi: 20800 },
  { day: 'Mon', date: '16 Nov', cash: 4400, upi: 16150 },
];

export const BroadbandDashboardScreen: React.FC<BroadbandDashboardScreenProps> = ({
  subscribers,
  plans,
  tickets,
  oltNodes,
  transactions,
  recoveredTodayAmount,
  onNavigate,
  onSwitchToCableTvDashboard,
  onSendSingleReminder,
  onStartRechargeForSubscriber,
  onOpenAddSubscriber,
  onOpenSubscriberDetail,
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6);

  const fiberSubscribers = useMemo(
    () => subscribers.filter((s) => s.serviceType === 'broadband'),
    [subscribers]
  );
  const fiberPlans = useMemo(
    () => plans.filter((p) => p.serviceType === 'broadband'),
    [plans]
  );
  const fiberTickets = useMemo(
    () => tickets.filter((t) => t.serviceType === 'broadband'),
    [tickets]
  );
  const fiberTransactions = useMemo(
    () => transactions.filter((t) => !t.serviceType || t.serviceType === 'broadband'),
    [transactions]
  );

  const dueFiberSubs = useMemo(
    () => fiberSubscribers.filter((s) => s.dueAmount > 0),
    [fiberSubscribers]
  );
  const totalDueFiber = useMemo(
    () => dueFiberSubs.reduce((sum, s) => sum + s.dueAmount, 0),
    [dueFiberSubs]
  );
  const totalActiveOnus = useMemo(
    () => oltNodes.reduce((acc, n) => acc + n.activeOnus, 0),
    [oltNodes]
  );
  const openFiberTickets = useMemo(
    () => fiberTickets.filter((t) => t.status !== 'Resolved'),
    [fiberTickets]
  );

  const maxWeeklyTotal = Math.max(...FIBER_WEEKLY_COLLECTION.map((d) => d.cash + d.upi));
  const activeDay = FIBER_WEEKLY_COLLECTION[selectedDayIdx];

  return (
    <div className="flex flex-col w-full gap-5">
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[#42474e] text-[12px] font-medium">
            <span className="text-[#0b3c5d] font-bold">2. Broadband Dashboard</span>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span>FTTH Fiber Internet &amp; OLT Operations (KOL-S-04)</span>
          </div>
          <div className="flex items-center flex-wrap gap-2.5 mt-0.5">
            <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#dce9ff] text-[#0b3c5d] inline-flex items-center justify-center shrink-0">
                <Wifi className="w-4 h-4" />
              </span>
              Broadband Service Dashboard (FTTH Fiber &amp; OLT Command Center)
            </h1>
            <span className="bg-[#dce9ff] text-[#00263f] px-3 py-1 rounded-full text-[11.5px] font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              18 OLT Nodes Online • 99.98% Uptime • 4.2ms Latency
            </span>
          </div>
          <p className="text-[12.5px] text-[#42474e]">
            Monitor active FTTH Fiber ONUs, high-speed plan renewals, optical Rx dBm diagnostics,
            and WhatsApp billing recoveries.
          </p>
        </div>

        {/* Quick Operations Strip */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchToCableTvDashboard}
            className="px-3 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12.5px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Tv className="w-4 h-4" />
            <span>Switch to 1. Cable TV Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('recharge-and-plans')}
            className="px-3.5 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Fiber Plan Recharge</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddSubscriber}
            className="px-3 py-2 bg-white hover:bg-[#eff4ff] text-[#00263f] text-[13px] font-semibold rounded-lg shadow-xs border border-[#dce9ff] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>New ONU</span>
          </button>
        </div>
      </div>

      {/* Broadband 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Active Fiber Subscribers (ONUs)
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                {totalActiveOnus}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">ONUs</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#00263f] flex items-center justify-center">
              <Wifi className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">PPP / RADIUS Sessions:</span>
            <span className="font-code-data text-[#002a1a] font-bold bg-[#6ffbbe] px-2 py-0.5 rounded">
              99.4% Online
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Monthly Broadband Revenue (Fiber MTD)
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                ₹{(418920 + recoveredTodayAmount).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#10b981] flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">Est. LCO Margin:</span>
            <span className="font-code-data text-[#10b981] font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> ₹1,86,420
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Fiber Broadband Pending Due
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ff8928] mt-1 block leading-tight">
                ₹{totalDueFiber.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#42474e]">{dueFiberSubs.length} Accounts Pending</span>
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
                Red LOS &amp; Fiber Fault Tickets
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ba1a1a] mt-1 block leading-tight">
                {String(openFiberTickets.length).padStart(2, '0')}{' '}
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
            <span className="text-[#42474e]">OLT Uptime: 99.98%</span>
            <button
              type="button"
              onClick={() => onNavigate('complaints-and-tickets')}
              className="text-[#00263f] font-bold hover:underline cursor-pointer"
            >
              Fiber Tickets →
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Fiber Collection Chart + Speed Tier Mix & OLT Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#eff4ff]">
            <div>
              <h2 className="text-[16px] font-bold text-[#00263f]">
                7-Day Fiber Collection Breakdown
              </h2>
              <p className="text-[12px] text-[#42474e]">
                Daily UPI deep-link renewals vs LCO desk/collector cash broadband collections.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px] font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0b3c5d]" /> UPI Auto-Pay
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10b981]" /> Cash / Desk
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-48 pt-4 px-1">
            {FIBER_WEEKLY_COLLECTION.map((item, idx) => {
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
                    isSelected ? 'bg-[#eff4ff]' : 'hover:bg-[#f8f9ff]'
                  }`}
                >
                  <span className="font-code-data text-[10.5px] font-semibold text-[#00263f]">
                    ₹{(total / 1000).toFixed(1)}k
                  </span>
                  <div
                    style={{ height: `${Math.max(22, heightPct)}%` }}
                    className={`w-full max-w-[38px] rounded-t-md overflow-hidden flex flex-col justify-end ${
                      isSelected ? 'ring-2 ring-[#0b3c5d]' : ''
                    }`}
                  >
                    <div style={{ height: `${100 - upiPct}%` }} className="w-full bg-[#10b981]" />
                    <div style={{ height: `${upiPct}%` }} className="w-full bg-[#0b3c5d]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#42474e]">{item.day}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#eff4ff] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-[12px]">
            <div>
              <span className="font-bold text-[#00263f]">{activeDay.date} Fiber Total:</span>{' '}
              <span className="font-code-data font-bold text-[#00263f]">
                ₹{(activeDay.cash + activeDay.upi).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center gap-4 font-code-data text-[12px]">
              <span className="text-[#0b3c5d] font-bold">
                UPI: ₹{activeDay.upi.toLocaleString('en-IN')}
              </span>
              <span className="text-[#10b981] font-bold">
                Cash: ₹{activeDay.cash.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Fiber Speed Tier Mix + OLT Ring Card */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#00263f]">Fiber Speed Tier Mix</h3>
              <button
                type="button"
                onClick={() => onNavigate('recharge-and-plans')}
                className="text-[11.5px] font-semibold text-[#0b3c5d] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                All Plans <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {fiberPlans.slice(0, 4).map((p) => {
                const total = fiberPlans.reduce((a, b) => a + b.activeCount, 0) || 1;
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
                        className="h-full rounded-full bg-[#0b3c5d]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#00263f] text-white rounded-xl p-4 shadow-xs flex flex-col justify-between flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-[#6ffbbe] uppercase tracking-wider">
                  OLT Fiber Backhaul Ring
                </span>
                <h3 className="text-[17px] font-bold mt-1">18 / 18 OLT Nodes Online</h3>
                <p className="text-[12px] text-[#dce9ff] mt-1">
                  OLT-04-P07 (Kasba) &amp; P08 (Garia) show -25.6 to -26.8 dBm attenuation.
                </p>
              </div>
              <Router className="w-6 h-6 text-[#6ffbbe] shrink-0" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11.5px] font-code-data text-[#cee5ff]">
                <span className="flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-[#6ffbbe]" /> 10G Uplink Load: 42%
                </span>
                <span>Avg Rx: -18.4 dBm</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('olt-and-fiber-health')}
                className="w-full py-2 bg-[#0b3c5d] hover:bg-[#1f4a6c] text-white text-[12px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Inspect OLT Optical Matrix →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Broadband Priority Renewal Queue + Recent Fiber Settlements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-[#eff4ff]">
            <div>
              <h2 className="text-[15.5px] font-bold text-[#00263f]">
                Priority Fiber Broadband Renewals &amp; Due Accounts
              </h2>
              <p className="text-[12px] text-[#42474e]">
                Optical Rx level, overdue status, WhatsApp nudge, and instant plan renewal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subscribers')}
              className="text-[12px] font-semibold text-[#0b3c5d] hover:underline whitespace-nowrap cursor-pointer"
            >
              All ONUs ({fiberSubscribers.length})
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase">
                  <th className="py-2 px-3">Subscriber &amp; OLT</th>
                  <th className="py-2 px-3">Area &amp; Collector</th>
                  <th className="py-2 px-3">Plan</th>
                  <th className="py-2 px-3 text-right">Due</th>
                  <th className="py-2 px-3">Rx / Status</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
                {fiberSubscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#eff4ff]/50">
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenSubscriberDetail(sub.id)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        <div className="font-semibold text-[#00263f]">{sub.name}</div>
                        <div className="font-code-data text-[11px] text-[#42474e]">
                          {sub.id} • {sub.oltPort}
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
                      <div
                        className={`font-code-data text-[11px] font-bold ${
                          sub.onuPowerDbm < -25 ? 'text-[#ba1a1a]' : 'text-[#10b981]'
                        }`}
                      >
                        {sub.onuPowerDbm.toFixed(1)} dBm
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
                          className="px-2 py-1 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[11px] font-semibold rounded cursor-pointer"
                        >
                          Renew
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
              Broadband Settlements &amp; WA Tools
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
            {fiberTransactions.slice(0, 4).map((txn) => (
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
            className="mt-auto w-full py-2.5 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#00263f] text-[12.5px] font-bold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4 text-[#0b3c5d]" />
            <span>Open Automated Broadband WA Reminder Engine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
