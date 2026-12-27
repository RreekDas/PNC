import React, { useMemo, useState } from 'react';
import { Download, TrendingUp, IndianRupee, MessageCircle, Award } from 'lucide-react';
import { BroadbandPlan, NavRoute, ServiceDivision } from '../../types/portal';

interface ReportsCommissionScreenProps {
  serviceDivision: ServiceDivision;
  plans: BroadbandPlan[];
  recoveredTodayAmount: number;
  waSentCount: number;
  onNavigate: (route: NavRoute) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const MONTHLY_TREND = [
  { month: 'Jun', gross: 584400, wholesale: 324100, commission: 260300 },
  { month: 'Jul', gross: 602900, wholesale: 333600, commission: 269300 },
  { month: 'Aug', gross: 618200, wholesale: 342800, commission: 275400 },
  { month: 'Sep', gross: 634600, wholesale: 350900, commission: 283700 },
  { month: 'Oct', gross: 651800, wholesale: 360200, commission: 291600 },
  { month: 'Nov (MTD)', gross: 667520, wholesale: 368400, commission: 299120 },
];

export const ReportsCommissionScreen: React.FC<ReportsCommissionScreenProps> = ({
  serviceDivision,
  plans,
  recoveredTodayAmount,
  waSentCount,
  onNavigate,
  onNotify,
}) => {
  const [period, setPeriod] = useState<'6m' | 'mtd'>('6m');

  const scopedPlans = useMemo(() => {
    if (serviceDivision === 'all') return plans;
    return plans.filter((p) => p.serviceType === serviceDivision);
  }, [plans, serviceDivision]);

  const planTotals = useMemo(
    () =>
      scopedPlans.map((p) => ({
        ...p,
        grossMonthly: p.mrpWithGst * p.activeCount,
        marginMonthly: p.lcoCommission * p.activeCount,
      })),
    [scopedPlans]
  );

  const totalMarginProjected = useMemo(
    () => planTotals.reduce((acc, p) => acc + p.marginMonthly, 0),
    [planTotals]
  );

  const maxGross = Math.max(...MONTHLY_TREND.map((m) => m.gross));

  const handleDownloadStatement = () => {
    const header = [
      'Division',
      'Plan / Pack Name',
      'Active Subscribers',
      'MRP (INR)',
      'Wholesale (INR)',
      'LCO Margin/Sub',
      'Projected Monthly Margin',
    ];
    const rows = planTotals.map((p) => [
      p.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband',
      `"${p.name}"`,
      p.activeCount,
      p.mrpWithGst.toFixed(2),
      p.lcoWholesaleCost.toFixed(2),
      p.lcoCommission.toFixed(2),
      p.marginMonthly.toFixed(2),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `purusattyamam-commission-${serviceDivision}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Commission & GST Statement CSV downloaded.', 'success');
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
            <span className="text-[#00263f] font-semibold">Reports &amp; Commission</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            Revenue, Commission &amp; Dunning Analytics (LCO Margin &amp; Recovery Reports)
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Wholesale vs retail margin ledger for Cable TV bouquets and Broadband fiber plans in
            WB-4029.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg">
            <button
              type="button"
              onClick={() => setPeriod('6m')}
              className={`px-3 py-1 rounded text-[12px] cursor-pointer ${
                period === '6m'
                  ? 'bg-white text-[#00263f] font-bold shadow-xs'
                  : 'text-[#42474e]'
              }`}
            >
              6 Months
            </button>
            <button
              type="button"
              onClick={() => setPeriod('mtd')}
              className={`px-3 py-1 rounded text-[12px] cursor-pointer ${
                period === 'mtd'
                  ? 'bg-white text-[#00263f] font-bold shadow-xs'
                  : 'text-[#42474e]'
              }`}
            >
              Nov MTD
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadStatement}
            className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Statement</span>
          </button>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              Projected Monthly Margin
            </span>
            <IndianRupee className="w-4 h-4 text-[#10b981]" />
          </div>
          <div className="font-code-data text-[26px] font-bold text-[#00263f] mt-1">
            ₹{totalMarginProjected.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11.5px] text-[#10b981] font-semibold">
            44.7% avg LCO retention
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              WA Reminder ROI Today
            </span>
            <MessageCircle className="w-4 h-4 text-[#ff8928]" />
          </div>
          <div className="font-code-data text-[26px] font-bold text-[#ff8928] mt-1">
            ₹{recoveredTodayAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11.5px] text-[#42474e]">
            From {waSentCount} WhatsApp dispatches
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              MoM Growth (KOL-S-04)
            </span>
            <TrendingUp className="w-4 h-4 text-[#0b3c5d]" />
          </div>
          <div className="font-code-data text-[26px] font-bold text-[#00263f] mt-1">+8.4%</div>
          <span className="text-[11.5px] text-[#10b981] font-semibold">
            Highest in South Kolkata Zone
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              Partner Tier Bonus
            </span>
            <Award className="w-4 h-4 text-[#ff8928]" />
          </div>
          <div className="font-code-data text-[26px] font-bold text-[#00263f] mt-1">
            Gold LCO
          </div>
          <span className="text-[11.5px] text-[#42474e]">+1.5% slab bonus unlocked</span>
        </div>
      </div>

      {/* 6-Month Chart + Plan Margin Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs flex flex-col gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-[#00263f]">
              Monthly Gross Billing vs Net LCO Commission
            </h2>
            <p className="text-[12px] text-[#42474e]">
              {period === '6m'
                ? 'Last 6 billing cycles across Cable TV & Broadband'
                : 'Current November cycle comparison'}
            </p>
          </div>

          <div className="grid grid-cols-6 gap-2.5 items-end h-52 pt-4">
            {(period === '6m' ? MONTHLY_TREND : MONTHLY_TREND.slice(-2)).map((m) => {
              const totalH = Math.round((m.gross / maxGross) * 100);
              const commPct = Math.round((m.commission / m.gross) * 100);
              return (
                <div key={m.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-code-data text-[10.5px] font-bold text-[#00263f]">
                    ₹{(m.commission / 1000).toFixed(0)}k
                  </span>
                  <div
                    style={{ height: `${Math.max(20, totalH)}%` }}
                    className="w-full max-w-[44px] rounded-t-md overflow-hidden flex flex-col justify-end bg-[#dce9ff]"
                  >
                    <div
                      style={{ height: `${commPct}%` }}
                      className="w-full bg-[#0b3c5d]"
                      title={`Commission: ₹${m.commission}`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#42474e] text-center">
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 text-[11.5px] text-[#42474e] pt-1 border-t border-[#eff4ff]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#0b3c5d]" /> Net LCO Commission
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#dce9ff]" /> Broadcaster / Bandwidth Cost
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs overflow-hidden flex flex-col">
          <h2 className="text-[16px] font-bold text-[#00263f] mb-3">
            Plan &amp; Bouquet Commission Breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase">
                  <th className="py-2 px-3">Plan / Bouquet</th>
                  <th className="py-2 px-3 text-right">Active</th>
                  <th className="py-2 px-3 text-right">Margin/Sub</th>
                  <th className="py-2 px-3 text-right">Total Margin</th>
                </tr>
              </thead>
              <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
                {planTotals.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#42474e]">
                      No plans added in this division yet.
                    </td>
                  </tr>
                ) : (
                  planTotals.map((p) => (
                    <tr key={p.id} className="hover:bg-[#eff4ff]/50">
                      <td className="py-2.5 px-3 font-semibold text-[#00263f]">
                        <span
                          className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mr-1.5 ${
                            p.serviceType === 'cable_tv'
                              ? 'bg-[#ffdcc6] text-[#642f00]'
                              : 'bg-[#dce9ff] text-[#00263f]'
                          }`}
                        >
                          {p.serviceType === 'cable_tv' ? 'CATV' : 'ISP'}
                        </span>
                        {p.name}
                      </td>
                      <td className="py-2.5 px-3 text-right font-code-data">{p.activeCount}</td>
                      <td className="py-2.5 px-3 text-right font-code-data text-[#42474e]">
                        ₹{p.lcoCommission.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-code-data font-bold text-[#10b981]">
                        ₹{p.marginMonthly.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
