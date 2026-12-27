import React, { useEffect, useState } from 'react';
import {
  X,
  UserPlus,
  Send,
  Zap,
  Power,
  CheckCircle2,
  Phone,
  Headset,
  BarChart2,
  Settings,
  PlusCircle,
  Tv,
  Wifi,
  MapPin,
  UserCheck,
  History,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';
import {
  BroadbandPlan,
  CollectionTransaction,
  Collector,
  MessageTemplate,
  RechargeRecord,
  ServiceCategory,
  ServiceDivision,
  Subscriber,
  TemplateLang,
} from '../../types/portal';

/* 1. Add Subscriber Modal (Supports 1. Cable TV & 2. Broadband + Area & Collector) */
export const AddSubscriberModal: React.FC<{
  defaultDivision: ServiceDivision;
  plans: BroadbandPlan[];
  areas: string[];
  collectors: Collector[];
  onClose: () => void;
  onAddSubscriber: (params: {
    serviceType: ServiceCategory;
    name: string;
    phone: string;
    zone: string;
    collectorName: string;
    address: string;
    oltPort: string;
    stbNumber?: string;
    vcNumber?: string;
    planId: string;
    dueAmount: number;
  }) => void;
}> = ({ defaultDivision, plans, areas, collectors, onClose, onAddSubscriber }) => {
  const [serviceType, setServiceType] = useState<ServiceCategory>(
    defaultDivision === 'broadband' ? 'broadband' : 'cable_tv'
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [zone, setZone] = useState(areas[0] || 'Jadavpur');
  const [customZone, setCustomZone] = useState('');
  const [collectorName, setCollectorName] = useState(
    collectors[0]?.name || 'Subrata Mondal'
  );
  const [address, setAddress] = useState('');
  const [oltPort, setOltPort] = useState(
    serviceType === 'cable_tv' ? 'RF-NODE-02' : 'OLT-04-P02'
  );
  const [stbNumber, setStbNumber] = useState('STB-44918200');
  const [vcNumber, setVcNumber] = useState('VC-91058200');
  const servicePlans = plans.filter((p) => p.serviceType === serviceType);
  const [planId, setPlanId] = useState(servicePlans[0]?.id || '');
  const [dueAmount, setDueAmount] = useState('0');

  useEffect(() => {
    const filtered = plans.filter((p) => p.serviceType === serviceType);
    setPlanId(filtered[0]?.id || '');
    setOltPort(serviceType === 'cable_tv' ? 'RF-NODE-02' : 'OLT-04-P02');
  }, [serviceType, plans]);

  // Auto-suggest matching collector when area changes
  const handleAreaChange = (newZone: string) => {
    setZone(newZone);
    if (newZone !== '__custom__') {
      const matchedCollector = collectors.find((c) => c.primaryAreas.includes(newZone));
      if (matchedCollector) {
        setCollectorName(matchedCollector.name);
      }
    }
  };

  const resolvedZone = zone === '__custom__' ? customZone.trim() || 'Jadavpur' : zone;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddSubscriber({
      serviceType,
      name: name.trim(),
      phone: phone.trim(),
      zone: resolvedZone,
      collectorName,
      address: address.trim() || `${resolvedZone}, South Kolkata`,
      oltPort,
      stbNumber: serviceType === 'cable_tv' ? stbNumber.trim() : undefined,
      vcNumber: serviceType === 'cable_tv' ? vcNumber.trim() : undefined,
      planId,
      dueAmount: Math.max(0, parseFloat(dueAmount) || 0),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-3.5"
      >
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#ff8928]" />
            <h3 className="text-[16px] font-bold text-[#00263f]">
              Add New Customer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#42474e] hover:text-[#00263f] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Service Division Toggle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setServiceType('cable_tv')}
            className={`py-2 px-3 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer ${
              serviceType === 'cable_tv'
                ? 'bg-[#ff8928] text-white border-[#ff8928]'
                : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff]'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>1. Cable TV (STB)</span>
          </button>
          <button
            type="button"
            onClick={() => setServiceType('broadband')}
            className={`py-2 px-3 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer ${
              serviceType === 'broadband'
                ? 'bg-[#0b3c5d] text-white border-[#0b3c5d]'
                : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff]'
            }`}
          >
            <Wifi className="w-4 h-4" />
            <span>2. Broadband (Fiber)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">Customer Name *</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Soumyajit Ghosh"
              className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">WhatsApp / Mobile *</label>
            <input
              required
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98300 XXXXX"
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            />
          </div>
        </div>

        {/* Area & Collector Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#f8f9ff] p-3 rounded-xl border border-[#dce9ff]">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-bold text-[#00263f] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#ff8928]" /> Select Area *
            </label>
            <select
              value={zone}
              onChange={(e) => handleAreaChange(e.target.value)}
              className="px-3 py-2 bg-white rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#dce9ff]"
            >
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
              <option value="__custom__">+ Custom Area Name...</option>
            </select>
            {zone === '__custom__' && (
              <input
                required
                type="text"
                value={customZone}
                onChange={(e) => setCustomZone(e.target.value)}
                placeholder="Type area / locality name..."
                className="mt-1 px-3 py-1.5 bg-white rounded-lg text-[12.5px] border border-[#ff8928]"
              />
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-bold text-[#00263f] flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-[#0b3c5d]" /> Assigned Collector *
            </label>
            <select
              value={collectorName}
              onChange={(e) => setCollectorName(e.target.value)}
              className="px-3 py-2 bg-white rounded-lg text-[13px] font-semibold text-[#00263f] border border-[#dce9ff]"
            >
              {collectors.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              {serviceType === 'cable_tv' ? 'CATV RF Node' : 'OLT PON Port'}
            </label>
            <select
              value={oltPort}
              onChange={(e) => setOltPort(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            >
              {serviceType === 'cable_tv'
                ? ['01', '02', '03', '04', '05', '06'].map((n) => (
                    <option key={n} value={`RF-NODE-${n}`}>
                      RF-NODE-{n}
                    </option>
                  ))
                : ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08'].map((p) => (
                    <option key={p} value={`OLT-04-${p}`}>
                      OLT-04-{p}
                    </option>
                  ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">Opening Due (₹)</label>
            <input
              type="number"
              min="0"
              step="1"
              value={dueAmount}
              onChange={(e) => setDueAmount(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            />
          </div>
        </div>

        {serviceType === 'cable_tv' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">
                Set-Top Box (STB) Serial No
              </label>
              <input
                type="text"
                value={stbNumber}
                onChange={(e) => setStbNumber(e.target.value)}
                className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">
                Viewing Card (VC) No
              </label>
              <input
                type="text"
                value={vcNumber}
                onChange={(e) => setVcNumber(e.target.value)}
                className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
              />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">Installation Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Flat / Street / Landmark"
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">
            {serviceType === 'cable_tv' ? 'Channel Bouquet' : 'Broadband Plan'}
          </label>
          <select
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          >
            {servicePlans.length === 0 ? (
              <option value="">No plan added yet (Standard / Custom)</option>
            ) : (
              servicePlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.mrpWithGst})
                </option>
              ))
            )}
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#ff8928] hover:bg-[#964900] text-white text-[13.5px] font-bold rounded-lg cursor-pointer"
        >
          {serviceType === 'cable_tv'
            ? 'Activate STB & Add Cable TV Customer'
            : 'Provision ONU & Add Broadband Customer'}
        </button>
      </form>
    </div>
  );
};

/* 2. Subscriber Detail Modal (with Recharge History & Payment History) */
export const SubscriberDetailModal: React.FC<{
  subscriber: Subscriber;
  rechargeHistory: RechargeRecord[];
  paymentHistory: CollectionTransaction[];
  onClose: () => void;
  onSendReminder: (id: string, channel: 'whatsapp' | 'sms') => void;
  onRecordRecovery: (id: string) => void;
  onOpenPaymentEntry: (id: string) => void;
  onStartRecharge: (id: string) => void;
  onToggleSuspend: (id: string) => void;
}> = ({
  subscriber,
  rechargeHistory,
  paymentHistory,
  onClose,
  onSendReminder,
  onRecordRecovery,
  onOpenPaymentEntry,
  onStartRecharge,
  onToggleSuspend,
}) => {
  const isCable = subscriber.serviceType === 'cable_tv';
  const [historyTab, setHistoryTab] = useState<'recharges' | 'payments' | 'timeline'>('recharges');

  const totalPaidHistory = paymentHistory.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="fixed inset-0 bg-[#00263f]/55 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#dce9ff] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#eff4ff] border-b border-[#dce9ff] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10.5px] font-bold px-2 py-0.5 rounded uppercase ${
                  isCable ? 'bg-[#ffdcc6] text-[#642f00]' : 'bg-[#dce9ff] text-[#00263f]'
                }`}
              >
                {isCable ? '1. Cable TV' : '2. Broadband'}
              </span>
              <span className="font-code-data text-[12px] font-bold text-[#0b3c5d]">
                {subscriber.id} • {subscriber.oltPort}
              </span>
              <span
                className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                  subscriber.status === 'active'
                    ? 'bg-[#6ffbbe] text-[#002a1a]'
                    : 'bg-[#ffdcc6] text-[#642f00]'
                }`}
              >
                {subscriber.expiryLabel}
              </span>
            </div>
            <h3 className="text-[19px] font-bold text-[#00263f] mt-1">{subscriber.name}</h3>
            <p className="text-[12px] text-[#42474e]">{subscriber.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#42474e] hover:text-[#00263f] rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          {/* Customer Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f8f9ff] p-3.5 rounded-xl border border-[#dce9ff] text-[12px]">
            <div>
              <span className="text-[#42474e] text-[10.5px] block">Area</span>
              <span className="font-bold text-[#00263f]">{subscriber.zone}</span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">Under Collector</span>
              <span className="font-bold text-[#0b3c5d]">{subscriber.collectorName}</span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">Mobile / WhatsApp</span>
              <span className="font-code-data font-bold text-[#00263f]">{subscriber.phone}</span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">
                {isCable ? 'STB / VC Number' : 'ONU MAC Address'}
              </span>
              <span className="font-code-data font-bold text-[#00263f] truncate block">
                {isCable
                  ? `${subscriber.stbNumber || subscriber.macAddress}`
                  : subscriber.macAddress}
              </span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">
                {isCable ? 'Active Bouquet' : 'Active Plan'}
              </span>
              <span className="font-semibold text-[#00263f]">{subscriber.planName}</span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">
                {isCable ? 'RF Signal' : 'Optical Rx'}
              </span>
              <span
                className={`font-code-data font-bold ${
                  isCable
                    ? (subscriber.rfSignalDbUv || 68) < 58
                      ? 'text-[#ba1a1a]'
                      : 'text-[#10b981]'
                    : subscriber.onuPowerDbm < -25
                    ? 'text-[#ba1a1a]'
                    : 'text-[#10b981]'
                }`}
              >
                {isCable
                  ? `${(subscriber.rfSignalDbUv || 68).toFixed(1)} dBµV`
                  : `${subscriber.onuPowerDbm.toFixed(1)} dBm`}
              </span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">Current Paid / Bill</span>
              <span className="font-code-data font-bold text-[#10b981]">
                ₹{subscriber.paidAmount.toFixed(0)} / ₹{subscriber.totalBill.toFixed(0)}
              </span>
            </div>
            <div>
              <span className="text-[#42474e] text-[10.5px] block">Pending Due</span>
              <span
                className={`font-code-data font-bold text-[14px] ${
                  subscriber.dueAmount > 0 ? 'text-[#ff8928]' : 'text-[#10b981]'
                }`}
              >
                ₹{subscriber.dueAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPaymentEntry(subscriber.id);
              }}
              className="px-3.5 py-2 bg-[#10b981] hover:bg-[#059669] text-white text-[12px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <IndianRupee className="w-3.5 h-3.5" /> Record Payment
            </button>

            <button
              type="button"
              onClick={() => {
                onStartRecharge(subscriber.id);
                onClose();
              }}
              className="px-3.5 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> Renew / Recharge
            </button>

            {subscriber.dueAmount > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => onSendReminder(subscriber.id, 'whatsapp')}
                  className="px-3 py-2 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#00263f] text-[12px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#10b981]" /> Send WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRecordRecovery(subscriber.id);
                    onClose();
                  }}
                  className="px-3 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[12px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Quick Clear Due
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onToggleSuspend(subscriber.id)}
              className={`px-3 py-2 rounded-lg text-[12px] font-bold flex items-center gap-1.5 cursor-pointer ${
                subscriber.status === 'suspended'
                  ? 'bg-[#6ffbbe] text-[#002a1a]'
                  : 'bg-[#ffdad6] text-[#93000a]'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {subscriber.status === 'suspended'
                ? isCable
                  ? 'Activate STB'
                  : 'Restore Line'
                : isCable
                ? 'E-16 Cut-off'
                : 'Suspend Line'}
            </button>
          </div>

          {/* Recharge & Payment History Section */}
          <div className="border border-[#dce9ff] rounded-xl overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-[#eff4ff] border-b border-[#dce9ff] flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-1 bg-white rounded-lg border border-[#dce9ff]">
                <button
                  type="button"
                  onClick={() => setHistoryTab('recharges')}
                  className={`px-3 py-1 rounded-md text-[12px] flex items-center gap-1.5 cursor-pointer transition-colors ${
                    historyTab === 'recharges'
                      ? 'bg-[#0b3c5d] text-white font-bold'
                      : 'text-[#42474e] hover:text-[#00263f] font-semibold'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Recharge History ({rechargeHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab('payments')}
                  className={`px-3 py-1 rounded-md text-[12px] flex items-center gap-1.5 cursor-pointer transition-colors ${
                    historyTab === 'payments'
                      ? 'bg-[#10b981] text-white font-bold'
                      : 'text-[#42474e] hover:text-[#00263f] font-semibold'
                  }`}
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Payment History ({paymentHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTab('timeline')}
                  className={`px-3 py-1 rounded-md text-[12px] flex items-center gap-1.5 cursor-pointer transition-colors ${
                    historyTab === 'timeline'
                      ? 'bg-[#ff8928] text-white font-bold'
                      : 'text-[#42474e] hover:text-[#00263f] font-semibold'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>All Activity</span>
                </button>
              </div>

              <span className="font-code-data text-[11.5px] font-bold text-[#00263f]">
                Lifetime Paid: ₹{totalPaidHistory.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto">
              {historyTab === 'recharges' && (
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead className="bg-[#f8f9ff] text-[#00263f] text-[10.5px] font-bold uppercase border-b border-[#eff4ff] sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Date &amp; Time</th>
                      <th className="py-2 px-3">Plan / Bouquet Recharged</th>
                      <th className="py-2 px-3">Validity / Until</th>
                      <th className="py-2 px-3">Channel</th>
                      <th className="py-2 px-3 text-right">Plan MRP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    {rechargeHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-[#42474e]">
                          No recharge records found for this customer yet.
                        </td>
                      </tr>
                    ) : (
                      rechargeHistory.map((rch) => (
                        <tr key={rch.id} className="hover:bg-[#eff4ff]/50">
                          <td className="py-2 px-3 font-code-data text-[11px]">
                            <div className="font-bold text-[#00263f]">{rch.rechargedAt}</div>
                            <div className="text-[#42474e]">{rch.id}</div>
                          </td>
                          <td className="py-2 px-3 font-semibold text-[#00263f]">
                            {rch.planName}
                          </td>
                          <td className="py-2 px-3 text-[11.5px] text-[#42474e]">
                            {rch.validityDays}d • Until {rch.validUntil}
                          </td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded bg-[#eff4ff] text-[#00263f] text-[11px] font-semibold">
                              {rch.channel}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right font-code-data font-bold text-[#00263f]">
                            ₹{rch.amount.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {historyTab === 'payments' && (
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead className="bg-[#f8f9ff] text-[#00263f] text-[10.5px] font-bold uppercase border-b border-[#eff4ff] sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Payment Date</th>
                      <th className="py-2 px-3">Receipt &amp; Reference</th>
                      <th className="py-2 px-3">Mode</th>
                      <th className="py-2 px-3">Collector</th>
                      <th className="py-2 px-3 text-right">Amount Paid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    {paymentHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-[#42474e]">
                          No payment receipts logged for this customer yet.
                        </td>
                      </tr>
                    ) : (
                      paymentHistory.map((pay) => (
                        <tr key={pay.id} className="hover:bg-[#eff4ff]/50">
                          <td className="py-2 px-3 font-code-data text-[11px] text-[#00263f] font-semibold">
                            {pay.timestamp}
                          </td>
                          <td className="py-2 px-3">
                            <div className="font-code-data font-bold text-[#00263f]">{pay.id}</div>
                            <div className="font-code-data text-[10.5px] text-[#42474e]">
                              {pay.reference}
                            </div>
                          </td>
                          <td className="py-2 px-3">
                            <span className="px-2 py-0.5 rounded-full bg-[#6ffbbe]/40 text-[#002a1a] text-[11px] font-semibold">
                              {pay.paymentMode || pay.type.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-[#00263f] font-medium">
                            {pay.collectorName || 'Office Counter'}
                          </td>
                          <td className="py-2 px-3 text-right font-code-data font-bold text-[#10b981]">
                            +₹{pay.amount.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {historyTab === 'timeline' && (
                <div className="divide-y divide-[#eff4ff]">
                  {[
                    ...rechargeHistory.map((r) => ({
                      kind: 'recharge' as const,
                      id: r.id,
                      time: r.rechargedAt,
                      title: `Recharged ${r.planName} (${r.validityDays} Days)`,
                      meta: `${r.channel} • Valid until ${r.validUntil}`,
                      amount: r.amount,
                    })),
                    ...paymentHistory.map((p) => ({
                      kind: 'payment' as const,
                      id: p.id,
                      time: p.timestamp,
                      title: `Payment Received (${p.paymentMode || p.type.replace('_', ' ')})`,
                      meta: `${p.collectorName || 'Office Counter'} • Ref: ${p.reference}`,
                      amount: p.amount,
                    })),
                  ].length === 0 ? (
                    <div className="py-6 text-center text-[12px] text-[#42474e]">
                      No recharge or payment activity recorded yet.
                    </div>
                  ) : (
                    [
                      ...rechargeHistory.map((r) => ({
                        kind: 'recharge' as const,
                        id: r.id,
                        time: r.rechargedAt,
                        title: `Recharged ${r.planName} (${r.validityDays} Days)`,
                        meta: `${r.channel} • Valid until ${r.validUntil}`,
                        amount: r.amount,
                      })),
                      ...paymentHistory.map((p) => ({
                        kind: 'payment' as const,
                        id: p.id,
                        time: p.timestamp,
                        title: `Payment Received (${p.paymentMode || p.type.replace('_', ' ')})`,
                        meta: `${p.collectorName || 'Office Counter'} • Ref: ${p.reference}`,
                        amount: p.amount,
                      })),
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#eff4ff]/40"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              item.kind === 'payment'
                                ? 'bg-[#6ffbbe]/40 text-[#002a1a]'
                                : 'bg-[#ffdcc6] text-[#964900]'
                            }`}
                          >
                            {item.kind === 'payment' ? (
                              <IndianRupee className="w-3.5 h-3.5" />
                            ) : (
                              <RefreshCw className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-semibold text-[#00263f] truncate">
                              {item.title}
                            </div>
                            <div className="font-code-data text-[10.5px] text-[#42474e] truncate">
                              {item.time} • {item.meta}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-code-data text-[12.5px] font-bold shrink-0 ${
                            item.kind === 'payment' ? 'text-[#10b981]' : 'text-[#00263f]'
                          }`}
                        >
                          {item.kind === 'payment' ? '+' : ''}₹{item.amount.toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. Create Template Modal */
export const CreateTemplateModal: React.FC<{
  onClose: () => void;
  onCreateTemplate: (tpl: MessageTemplate) => void;
}> = ({ onClose, onCreateTemplate }) => {
  const [label, setLabel] = useState('');
  const [metaId, setMetaId] = useState('waba_custom_notice_v1');
  const [bnBody, setBnBody] = useState(
    'Dear {{Customer_Name}} ({{Subscriber_ID}}), please clear your due balance of ₹{{Due_Amount}} at {{Quick_UPI_Link}}.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onCreateTemplate({
      id: `tpl-${Date.now()}`,
      code: 'Custom',
      label: label.trim(),
      metaId: metaId.trim() || 'waba_custom_v1',
      metaStatus: 'APPROVED',
      category: 'Utility / Billing',
      bodies: {
        bn: bnBody,
        en: bnBody,
        hi: bnBody,
      } as Record<TemplateLang, string>,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-3.5"
      >
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#ff8928]" />
            <h3 className="text-[16px] font-bold text-[#00263f]">
              Create New Template
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#42474e] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">Template Display Title</label>
          <input
            required
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Template D: Cable TV & Broadband Combo Offer"
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">Meta HSM Slug</label>
          <input
            type="text"
            value={metaId}
            onChange={(e) => setMetaId(e.target.value)}
            className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[12.5px] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">Message Body</label>
          <textarea
            rows={4}
            value={bnBody}
            onChange={(e) => setBnBody(e.target.value)}
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-bold rounded-lg cursor-pointer"
        >
          Save &amp; Submit to WhatsApp Cloud API
        </button>
      </form>
    </div>
  );
};

/* 4. Delivery Analytics Modal */
export const DeliveryAnalyticsModal: React.FC<{
  waSent: number;
  smsSent: number;
  recoveredAmount: number;
  onClose: () => void;
}> = ({ waSent, smsSent, recoveredAmount, onClose }) => (
  <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-4">
      <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-[#0b3c5d]" />
          <h3 className="text-[16px] font-bold text-[#00263f]">Delivery &amp; Conversion Funnel</h3>
        </div>
        <button type="button" onClick={onClose} className="p-1 text-[#42474e] cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-2.5 text-[13px]">
        <div className="p-3 bg-[#eff4ff] rounded-lg flex justify-between">
          <span>WhatsApp Dispatched Today</span>
          <b className="font-code-data text-[#00263f]">{waSent}</b>
        </div>
        <div className="p-3 bg-[#eff4ff] rounded-lg flex justify-between">
          <span>SMS DLT Fallback Sent</span>
          <b className="font-code-data text-[#00263f]">{smsSent}</b>
        </div>
        <div className="p-3 bg-[#eff4ff] rounded-lg flex justify-between">
          <span>Read Rate (Double Blue Tick)</span>
          <b className="font-code-data text-[#10b981]">91.4%</b>
        </div>
        <div className="p-3 bg-[#eff4ff] rounded-lg flex justify-between">
          <span>UPI Deep-Link Click-Through</span>
          <b className="font-code-data text-[#ff8928]">48.6%</b>
        </div>
        <div className="p-3 bg-[#00263f] text-white rounded-lg flex justify-between">
          <span>Recovered Amount Today</span>
          <b className="font-code-data text-[#6ffbbe]">₹{recoveredAmount.toFixed(2)}</b>
        </div>
      </div>
    </div>
  </div>
);

/* 5. Gateway Settings Modal */
export const GatewaySettingsModal: React.FC<{
  onClose: () => void;
  onSave: () => void;
}> = ({ onClose, onSave }) => {
  const [fallbackMins, setFallbackMins] = useState('15');
  const [dltHeader, setDltHeader] = useState('PRSTTM');

  return (
    <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#0b3c5d]" />
            <h3 className="text-[16px] font-bold text-[#00263f]">
              Sender Profile &amp; DLT Routing
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#42474e] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">WABA Business Number</label>
          <input
            readOnly
            value="+91 99330 66486 (Verified)"
            className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] text-[#42474e] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">TRAI DLT Sender Header</label>
          <input
            value={dltHeader}
            onChange={(e) => setDltHeader(e.target.value)}
            className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] font-bold text-[#00263f] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">
            SMS Fallback Delay (if WA undelivered)
          </label>
          <select
            value={fallbackMins}
            onChange={(e) => setFallbackMins(e.target.value)}
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          >
            <option value="5">After 5 Minutes</option>
            <option value="15">After 15 Minutes</option>
            <option value="30">After 30 Minutes</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            onSave();
            onClose();
          }}
          className="w-full py-2.5 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[13px] font-bold rounded-lg cursor-pointer"
        >
          Save Gateway Routing
        </button>
      </div>
    </div>
  );
};

/* 6. Support NOC Modal */
export const SupportNocModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-4">
      <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
        <div className="flex items-center gap-2">
          <Headset className="w-5 h-5 text-[#ff8928]" />
          <h3 className="text-[16px] font-bold text-[#00263f]">24x7 LCO NOC Support Desk</h3>
        </div>
        <button type="button" onClick={onClose} className="p-1 text-[#42474e] cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 bg-[#eff4ff] rounded-xl flex flex-col gap-2">
        <span className="text-[11px] font-semibold text-[#42474e] uppercase">
          Cluster KOL-S-04 Emergency Line
        </span>
        <div className="font-code-data text-[20px] font-bold text-[#00263f] flex items-center gap-2">
          <Phone className="w-5 h-5 text-[#10b981]" /> +91 9933066486
        </div>
        <p className="text-[12px] text-[#42474e]">
          Direct CATV Headend CAS desk, fiber backhaul NOC, RADIUS reset, and WABA DLT template
          support.
        </p>
      </div>

      <div className="text-[12px] text-[#42474e] flex flex-col gap-1.5">
        <div className="flex justify-between">
          <span>Primary Backhaul Ring:</span>
          <b className="text-[#10b981]">South Kolkata 10G-Ring A (Nominal)</b>
        </div>
        <div className="flex justify-between">
          <span>CATV CAS Headend:</span>
          <b className="text-[#10b981]">Jadavpur Digital Headend (Online)</b>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2 bg-[#0b3c5d] text-white text-[13px] font-semibold rounded-lg cursor-pointer"
      >
        Close
      </button>
    </div>
  </div>
);

/* 7. Add New Plan / Bouquet Pack Modal */
export const AddPlanModal: React.FC<{
  defaultServiceType: ServiceCategory;
  onClose: () => void;
  onAddPlan: (plan: BroadbandPlan) => void;
}> = ({ defaultServiceType, onClose, onAddPlan }) => {
  const [serviceType, setServiceType] = useState<ServiceCategory>(defaultServiceType);
  const [name, setName] = useState('');
  const [mrpWithGst, setMrpWithGst] = useState(
    defaultServiceType === 'cable_tv' ? '300' : '799'
  );
  const [wholesaleCost, setWholesaleCost] = useState(
    defaultServiceType === 'cable_tv' ? '160' : '440'
  );
  const [validityDays, setValidityDays] = useState('30');
  const [channelOrSpeed, setChannelOrSpeed] = useState(
    defaultServiceType === 'cable_tv' ? '250' : '100'
  );
  const [hdChannels, setHdChannels] = useState('45');
  const [description, setDescription] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [popular, setPopular] = useState(false);

  const mrpNum = Math.max(0, parseFloat(mrpWithGst) || 0);
  const wholesaleNum = Math.max(0, parseFloat(wholesaleCost) || 0);
  const commission = Number((mrpNum - wholesaleNum).toFixed(2));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || mrpNum <= 0) return;

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const isCable = serviceType === 'cable_tv';
    const countOrSpeedNum = Math.max(1, parseInt(channelOrSpeed, 10) || (isCable ? 200 : 100));

    onAddPlan({
      id: `${isCable ? 'catv' : 'plan'}-${Date.now()}`,
      serviceType,
      name: name.trim(),
      speedMbps: countOrSpeedNum,
      channelCount: isCable ? countOrSpeedNum : undefined,
      hdChannels: isCable ? Math.max(0, parseInt(hdChannels, 10) || 0) : undefined,
      validityDays: Math.max(1, parseInt(validityDays, 10) || 30),
      dataLimit:
        description.trim() ||
        (isCable
          ? `${countOrSpeedNum} Channels Bouquet Pack`
          : 'Unlimited High-Speed Fiber'),
      mrpWithGst: Number(mrpNum.toFixed(2)),
      lcoWholesaleCost: Number(wholesaleNum.toFixed(2)),
      lcoCommission: commission,
      activeCount: 0,
      popular,
      ottIncluded: tags.length > 0 ? tags : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#00263f]/55 z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 shadow-2xl border border-[#dce9ff] flex flex-col gap-3.5"
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-[#eff4ff]">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#ff8928]" />
            <h3 className="text-[16px] font-bold text-[#00263f]">
              Add New {serviceType === 'cable_tv' ? 'Cable TV STB Pack' : 'Broadband Plan'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#42474e] hover:text-[#00263f] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Service Division Toggle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setServiceType('cable_tv')}
            className={`py-2 px-3 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer ${
              serviceType === 'cable_tv'
                ? 'bg-[#ff8928] text-white border-[#ff8928]'
                : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff]'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>1. Cable TV Pack</span>
          </button>
          <button
            type="button"
            onClick={() => setServiceType('broadband')}
            className={`py-2 px-3 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer ${
              serviceType === 'broadband'
                ? 'bg-[#0b3c5d] text-white border-[#0b3c5d]'
                : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff]'
            }`}
          >
            <Wifi className="w-4 h-4" />
            <span>2. Broadband Plan</span>
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">
            {serviceType === 'cable_tv' ? 'Bouquet / Pack Name *' : 'Broadband Plan Name *'}
          </label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              serviceType === 'cable_tv'
                ? 'e.g. Bangla Family HD Pack'
                : 'e.g. Fiber Turbo 150M'
            }
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              Customer MRP (₹) *
            </label>
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={mrpWithGst}
              onChange={(e) => setMrpWithGst(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] font-bold text-[#00263f] border border-[#dce9ff]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              Wholesale Cost (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={wholesaleCost}
              onChange={(e) => setWholesaleCost(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              Validity (Days)
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={validityDays}
              onChange={(e) => setValidityDays(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-semibold text-[#00263f]">
              {serviceType === 'cable_tv' ? 'Total Channels' : 'Speed (Mbps)'}
            </label>
            <input
              type="number"
              min="1"
              value={channelOrSpeed}
              onChange={(e) => setChannelOrSpeed(e.target.value)}
              className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
            />
          </div>
          {serviceType === 'cable_tv' ? (
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">HD Channels</label>
              <input
                type="number"
                min="0"
                value={hdChannels}
                onChange={(e) => setHdChannels(e.target.value)}
                className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] border border-[#dce9ff]"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">LCO Margin</label>
              <div className="px-3 py-2 bg-[#eff4ff] rounded-lg font-code-data text-[13px] font-bold text-[#10b981] border border-[#dce9ff]">
                ₹{commission.toFixed(2)}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">
            {serviceType === 'cable_tv'
              ? 'Included Channels / Bouquet Details'
              : 'Data Limit / FUP Details'}
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              serviceType === 'cable_tv'
                ? 'e.g. Star Jalsha, Zee Bangla, Sony Ten Sports'
                : 'e.g. Unlimited (3300 GB FUP)'
            }
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[12px] font-semibold text-[#00263f]">
            Highlight Badges (comma separated, optional)
          </label>
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="e.g. NCF Included, HD Sports"
            className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff]"
          />
        </div>

        <div className="flex items-center justify-between bg-[#eff4ff] px-3 py-2.5 rounded-lg">
          <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#00263f] cursor-pointer">
            <input
              type="checkbox"
              checked={popular}
              onChange={(e) => setPopular(e.target.checked)}
              className="w-4 h-4 accent-[#ff8928] rounded"
            />
            <span>Mark as &ldquo;Most Popular&rdquo;</span>
          </label>
          <span className="font-code-data text-[12px] font-bold text-[#10b981]">
            Margin: ₹{commission.toFixed(2)}
          </span>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#ff8928] hover:bg-[#964900] text-white text-[13.5px] font-bold rounded-lg cursor-pointer"
        >
          Save &amp; Add Plan Card
        </button>
      </form>
    </div>
  );
};
