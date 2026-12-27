import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  CheckCircle2,
  Wifi,
  Tv,
  IndianRupee,
  ShieldCheck,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import {
  BroadbandPlan,
  NavRoute,
  ServiceCategory,
  ServiceDivision,
  Subscriber,
} from '../../types/portal';
import { AddPlanModal } from '../modals/PortalModals';

interface RechargePlansScreenProps {
  serviceDivision: ServiceDivision;
  plans: BroadbandPlan[];
  subscribers: Subscriber[];
  preselectedSubscriberId?: string | null;
  onNavigate: (route: NavRoute) => void;
  onExecuteRecharge: (params: {
    subscriberId: string;
    planId: string;
    collectedFromCustomer: number;
    paymentMode: 'UPI' | 'Cash' | 'Collector Cash';
  }) => void;
  onAddPlan: (plan: BroadbandPlan) => void;
  onDeletePlan: (planId: string) => void;
}

export const RechargePlansScreen: React.FC<RechargePlansScreenProps> = ({
  serviceDivision,
  plans,
  subscribers,
  preselectedSubscriberId,
  onNavigate,
  onExecuteRecharge,
  onAddPlan,
  onDeletePlan,
}) => {
  const [catalogTab, setCatalogTab] = useState<ServiceCategory>(
    serviceDivision === 'cable_tv' ? 'cable_tv' : 'broadband'
  );
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<string>(
    preselectedSubscriberId || subscribers[0]?.id || 'SUB-98214'
  );
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[1]?.id || 'plan-100m');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Cash' | 'Collector Cash'>('UPI');
  const [collectedAmount, setCollectedAmount] = useState<string>('');
  const [subFilter, setSubFilter] = useState('');

  // Sync catalogTab when serviceDivision changes
  useEffect(() => {
    if (serviceDivision === 'cable_tv' || serviceDivision === 'broadband') {
      setCatalogTab(serviceDivision);
    }
  }, [serviceDivision]);

  // Keep selected subscriber & plan aligned with active catalogTab unless preselected
  useEffect(() => {
    if (preselectedSubscriberId) {
      setSelectedSubId(preselectedSubscriberId);
      const found = subscribers.find((s) => s.id === preselectedSubscriberId);
      if (found) {
        setCatalogTab(found.serviceType);
        setSelectedPlanId(found.planId);
      }
      return;
    }
    const matchingPlans = plans.filter((p) => p.serviceType === catalogTab);
    if (matchingPlans.length > 0 && !matchingPlans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(matchingPlans[0].id);
    }
    const matchingSubs = subscribers.filter((s) => s.serviceType === catalogTab);
    if (matchingSubs.length > 0 && !matchingSubs.some((s) => s.id === selectedSubId)) {
      setSelectedSubId(matchingSubs[0].id);
    }
  }, [catalogTab, preselectedSubscriberId, plans, subscribers]);

  const tabPlans = useMemo(
    () => plans.filter((p) => p.serviceType === catalogTab),
    [plans, catalogTab]
  );

  const tabSubscribers = useMemo(
    () => subscribers.filter((s) => s.serviceType === catalogTab),
    [subscribers, catalogTab]
  );

  const selectedSub = useMemo(
    () =>
      subscribers.find((s) => s.id === selectedSubId) ||
      tabSubscribers[0] ||
      subscribers[0],
    [subscribers, tabSubscribers, selectedSubId]
  );

  const selectedPlan = useMemo(
    () => tabPlans.find((p) => p.id === selectedPlanId) || tabPlans[0] || null,
    [tabPlans, selectedPlanId]
  );

  useEffect(() => {
    if (selectedPlan) {
      setCollectedAmount(selectedPlan.mrpWithGst.toFixed(2));
    } else {
      setCollectedAmount('');
    }
  }, [selectedPlan]);

  const filteredSubs = useMemo(() => {
    const q = subFilter.trim().toLowerCase();
    if (!q) return tabSubscribers;
    return tabSubscribers.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        (s.stbNumber && s.stbNumber.toLowerCase().includes(q))
    );
  }, [tabSubscribers, subFilter]);

  const collectedNum = Math.max(0, parseFloat(collectedAmount) || 0);
  const remainingDue = selectedPlan
    ? Math.max(0, Number((selectedPlan.mrpWithGst - collectedNum).toFixed(2)))
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub || !selectedPlan) return;
    onExecuteRecharge({
      subscriberId: selectedSub.id,
      planId: selectedPlan.id,
      collectedFromCustomer: collectedNum,
      paymentMode,
    });
  };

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
                  catalogTab === 'broadband' || serviceDivision === 'broadband'
                    ? 'broadband-dashboard'
                    : 'cable-tv-dashboard'
                )
              }
              className="hover:text-[#00263f] cursor-pointer"
            >
              {catalogTab === 'broadband' || serviceDivision === 'broadband'
                ? 'Broadband Dashboard'
                : 'Cable TV Dashboard'}
            </button>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span className="text-[#00263f] font-semibold">Recharge &amp; Plans</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            {catalogTab === 'cable_tv'
              ? 'Cable TV STB Recharge & Channel Bouquet Packs'
              : 'Instant Broadband Recharge & Fiber Plans'}
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Switch between 1. Cable TV STB Bouquets and 2. Broadband Fiber Plans with instant
            CAS / RADIUS activation.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddPlanModal(true)}
            className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>
              Add New {catalogTab === 'cable_tv' ? 'Cable TV Pack' : 'Broadband Plan'}
            </span>
          </button>

          <div className="inline-flex p-1 bg-[#eff4ff] rounded-xl border border-[#dce9ff]">
            <button
              type="button"
              onClick={() => setCatalogTab('cable_tv')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                catalogTab === 'cable_tv'
                  ? 'bg-[#ff8928] text-white shadow-xs'
                  : 'text-[#42474e] hover:text-[#00263f]'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>1. Cable TV Packs</span>
            </button>
            <button
              type="button"
              onClick={() => setCatalogTab('broadband')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                catalogTab === 'broadband'
                  ? 'bg-[#0b3c5d] text-white shadow-xs'
                  : 'text-[#42474e] hover:text-[#00263f]'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>2. Broadband Plans</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Plans Grid + Instant Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Plan Catalog (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-[16px] font-bold text-[#00263f]">
              {catalogTab === 'cable_tv'
                ? '1. Digital Cable TV Bouquets & NCF Packs'
                : '2. Fiber Broadband & IPTV Plans'}
            </h2>
            <span className="text-[12px] text-[#42474e]">
              {tabPlans.length > 0
                ? 'Click a card to select, or delete/add plans anytime'
                : 'No plans in this section yet'}
            </span>
          </div>

          {tabPlans.length === 0 ? (
            <div className="bg-white rounded-xl p-8 border-2 border-dashed border-[#dce9ff] flex flex-col items-center justify-center text-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
                {catalogTab === 'cable_tv' ? (
                  <Tv className="w-6 h-6" />
                ) : (
                  <Wifi className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="text-[15.5px] font-bold text-[#00263f]">
                  No {catalogTab === 'cable_tv' ? 'Cable TV STB Packs' : 'Broadband Plans'} Found
                </h3>
                <p className="text-[12.5px] text-[#42474e] mt-1 max-w-md">
                  Create your own custom{' '}
                  {catalogTab === 'cable_tv' ? 'STB channel packs' : 'broadband plans'} with MRP,
                  wholesale cost, and validity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPlanModal(true)}
                className="px-4 py-2.5 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-bold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  Add First {catalogTab === 'cable_tv' ? 'Cable TV Pack' : 'Broadband Plan'}
                </span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {tabPlans.map((plan) => {
                const isSelected = plan.id === selectedPlan?.id;
                return (
                  <div
                    key={plan.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedPlanId(plan.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPlanId(plan.id);
                      }
                    }}
                    className={`text-left bg-white rounded-xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#ff8928] ring-2 ring-[#ff8928]/25 shadow-sm'
                        : 'border-[#e5eeff] hover:border-[#0b3c5d]/40 shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-code-data text-[11px] font-bold text-[#0b3c5d] uppercase block">
                            {plan.serviceType === 'cable_tv'
                              ? `${plan.channelCount || plan.speedMbps} Channels (${plan.hdChannels ?? 0} HD) • ${plan.validityDays}D`
                              : `${plan.speedMbps} Mbps • ${plan.validityDays} Days`}
                          </span>
                          <h3 className="text-[16px] font-bold text-[#00263f] mt-0.5">
                            {plan.name}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {plan.popular && (
                            <span className="bg-[#ffdcc6] text-[#642f00] text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                              Most Popular
                            </span>
                          )}
                          <button
                            type="button"
                            title={`Delete ${plan.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePlan(plan.id);
                            }}
                            className="p-1.5 rounded-lg bg-[#eff4ff] hover:bg-[#ffdad6] text-[#ba1a1a] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-code-data text-[24px] font-bold text-[#00263f]">
                          ₹{plan.mrpWithGst.toFixed(2)}
                        </span>
                        <span className="text-[11.5px] text-[#42474e]">MRP incl. 18% GST</span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-[#42474e]">
                        {plan.serviceType === 'cable_tv' ? (
                          <Tv className="w-3.5 h-3.5 text-[#ff8928] shrink-0" />
                        ) : (
                          <Wifi className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
                        )}
                        <span>{plan.dataLimit}</span>
                      </div>

                      {plan.ottIncluded && (
                        <div className="mt-2 flex items-center flex-wrap gap-1">
                          {plan.ottIncluded.map((tag) => (
                            <span
                              key={tag}
                              className="bg-[#eff4ff] text-[#00263f] text-[10.5px] font-semibold px-1.5 py-0.5 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#eff4ff] flex items-center justify-between text-[11.5px]">
                      <span className="text-[#42474e]">
                        Wholesale:{' '}
                        <b className="font-code-data text-[#00263f]">
                          ₹{plan.lcoWholesaleCost.toFixed(0)}
                        </b>
                      </span>
                      <span className="font-code-data font-bold text-[#10b981]">
                        LCO Margin: ₹{plan.lcoCommission.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Instant Recharge Terminal (5 cols) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl p-5 shadow-xs border border-[#e5eeff] flex flex-col gap-4 self-start"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#eff4ff]">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
                {catalogTab === 'cable_tv' ? (
                  <Tv className="w-5 h-5" />
                ) : (
                  <Zap className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-[#00263f]">
                  {catalogTab === 'cable_tv'
                    ? 'STB / Bouquet Recharge Terminal'
                    : 'Fiber Recharge Terminal'}
                </h2>
                <p className="text-[11.5px] text-[#42474e]">
                  {catalogTab === 'cable_tv'
                    ? 'CAS Headend Auto-Activation (Clears E-16)'
                    : 'RADIUS + OLT Auto-Provisioning Enabled'}
                </p>
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#10b981]" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-[#00263f]">
              1. Select {catalogTab === 'cable_tv' ? 'Cable TV Subscriber (STB)' : 'Broadband Subscriber'}
            </label>
            <input
              type="text"
              value={subFilter}
              onChange={(e) => setSubFilter(e.target.value)}
              placeholder={
                catalogTab === 'cable_tv'
                  ? 'Filter by CATV ID, STB No, name or mobile...'
                  : 'Filter by SUB ID, name or mobile...'
              }
              className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff] focus:bg-white focus:border-[#0b3c5d] focus:outline-none"
            />
            <select
              value={selectedSub?.id || ''}
              onChange={(e) => setSelectedSubId(e.target.value)}
              className="px-3 py-2.5 bg-white rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#c2c7ce] focus:border-[#0b3c5d] focus:outline-none"
            >
              {filteredSubs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name} ({s.stbNumber || s.zone}){' '}
                  {s.dueAmount > 0 ? `[Due ₹${s.dueAmount}]` : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedSub && (
            <div className="p-3 bg-[#eff4ff] rounded-lg flex items-center justify-between text-[12px]">
              <div>
                <span className="font-semibold text-[#00263f] block">{selectedSub.name}</span>
                <span className="font-code-data text-[11px] text-[#42474e]">
                  {selectedSub.stbNumber ? `${selectedSub.stbNumber} • ` : ''}
                  {selectedSub.oltPort} • {selectedSub.phone}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#42474e] block">Current Due</span>
                <span className="font-code-data font-bold text-[#ff8928]">
                  ₹{selectedSub.dueAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-semibold text-[#00263f]">
              2. Customer Collection Mode &amp; Paid Amount
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Cash', 'Collector Cash'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`py-2 px-2 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                    paymentMode === mode
                      ? 'bg-[#0b3c5d] text-white border-[#0b3c5d]'
                      : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff] hover:bg-[#e5eeff]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <div className="relative mt-1">
              <IndianRupee className="w-4 h-4 text-[#42474e] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                step="0.01"
                min="0"
                value={collectedAmount}
                onChange={(e) => setCollectedAmount(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-[#eff4ff] rounded-lg font-code-data text-[14px] font-bold text-[#00263f] border border-[#dce9ff] focus:bg-white focus:border-[#0b3c5d] focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-[#eff4ff] rounded-xl p-3.5 flex flex-col gap-2 text-[12.5px]">
            <div className="flex justify-between">
              <span className="text-[#42474e]">Selected Pack:</span>
              <span className="font-semibold text-[#00263f]">
                {selectedPlan ? selectedPlan.name : 'No plan selected'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#42474e]">Pack MRP (incl. GST):</span>
              <span className="font-code-data font-semibold text-[#00263f]">
                ₹{selectedPlan ? selectedPlan.mrpWithGst.toFixed(2) : '0.00'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#42474e]">Collector / Area:</span>
              <span className="font-semibold text-[#00263f]">
                {selectedSub?.collectorName || 'Office Counter'} ({selectedSub?.zone || 'KOL'})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#42474e]">Your LCO Commission:</span>
              <span className="font-code-data font-bold text-[#10b981]">
                +₹{selectedPlan ? selectedPlan.lcoCommission.toFixed(2) : '0.00'}
              </span>
            </div>
            {remainingDue > 0 && (
              <div className="flex justify-between pt-1.5 border-t border-[#d3e4fe]">
                <span className="text-[#964900] font-semibold">New Pending Due Balance:</span>
                <span className="font-code-data font-bold text-[#ff8928]">
                  ₹{remainingDue.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {selectedPlan ? (
            <button
              type="submit"
              disabled={!selectedSub}
              className="w-full py-3 bg-[#ff8928] hover:bg-[#964900] disabled:opacity-50 text-white text-[13.5px] font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{`Confirm & Activate ${selectedPlan.name}`}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddPlanModal(true)}
              className="w-full py-3 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[13.5px] font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add a Plan First to Recharge</span>
            </button>
          )}
        </form>
      </div>

      {showAddPlanModal && (
        <AddPlanModal
          defaultServiceType={catalogTab}
          onClose={() => setShowAddPlanModal(false)}
          onAddPlan={(plan) => {
            onAddPlan(plan);
            setCatalogTab(plan.serviceType);
            setSelectedPlanId(plan.id);
          }}
        />
      )}
    </div>
  );
};
