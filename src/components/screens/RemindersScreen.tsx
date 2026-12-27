import React, { useMemo, useRef, useState } from 'react';
import {
  PlusCircle,
  RefreshCw,
  BarChart2,
  SlidersHorizontal,
  Clock,
  Send,
  IndianRupee,
  MessageSquareWarning,
  Bot,
  MessageCircle,
  MessageSquare,
  Settings,
  CheckCheck,
  Zap,
  Phone,
  Eye,
  Pencil,
  AlertCircle,
  History,
  BadgeCheck,
  QrCode,
  MoreVertical,
  Lock,
} from 'lucide-react';
import {
  AutomationRule,
  DispatchLogItem,
  MessageTemplate,
  NavRoute,
  ServiceDivision,
  Subscriber,
  TemplateLang,
} from '../../types/portal';

interface RemindersScreenProps {
  serviceDivision: ServiceDivision;
  subscribers: Subscriber[];
  rules: AutomationRule[];
  templates: MessageTemplate[];
  dispatchLogs: DispatchLogItem[];
  sentTodayCount: number;
  waSentCount: number;
  smsSentCount: number;
  recoveredTodayAmount: number;
  recoveredCount: number;
  onNavigate: (route: NavRoute) => void;
  onToggleRule: (ruleId: string) => void;
  onUpdateTemplateBody: (templateId: string, lang: TemplateLang, newBody: string) => void;
  onSendSingleReminder: (subscriberId: string, channel: 'whatsapp' | 'sms') => void;
  onSendBulkWhatsApp: (subscriberIds: string[]) => void;
  onSimulatePaymentRecovery: (subscriberId: string) => void;
  onRunImmediateSync: () => void;
  onOpenNewTemplate: () => void;
  onOpenAnalytics: () => void;
  onOpenGatewaySettings: () => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const VARIABLE_TAGS = [
  '{{Customer_Name}}',
  '{{Subscriber_ID}}',
  '{{Plan_Name}}',
  '{{Due_Amount}}',
  '{{Paid_Amount}}',
  '{{Expiry_Date}}',
  '{{Quick_UPI_Link}}',
  '{{LCO_Phone}}',
];

export const RemindersScreen: React.FC<RemindersScreenProps> = ({
  serviceDivision,
  subscribers,
  rules,
  templates,
  dispatchLogs,
  sentTodayCount,
  waSentCount,
  smsSentCount,
  recoveredTodayAmount,
  recoveredCount,
  onNavigate,
  onToggleRule,
  onUpdateTemplateBody,
  onSendSingleReminder,
  onSendBulkWhatsApp,
  onSimulatePaymentRecovery,
  onRunImmediateSync,
  onOpenNewTemplate,
  onOpenAnalytics,
  onOpenGatewaySettings,
  onOpenSubscriberDetail,
  onNotify,
}) => {
  const [selectedLang, setSelectedLang] = useState<TemplateLang>('en');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || 'tpl-a');
  const [queueFilter, setQueueFilter] = useState<'all' | 'today' | 'failed'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'SUB-98214',
    'SUB-98188',
    'CATV-51024',
  ]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [syncing, setSyncing] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || templates[0],
    [templates, selectedTemplateId]
  );

  const activeTemplateBody = activeTemplate?.bodies[selectedLang] || '';

  const scopedSubscribers = useMemo(() => {
    if (serviceDivision === 'all') return subscribers;
    return subscribers.filter((s) => s.serviceType === serviceDivision);
  }, [subscribers, serviceDivision]);

  // Operational metrics
  const dueSubscribers = useMemo(
    () => scopedSubscribers.filter((s) => s.dueAmount > 0),
    [scopedSubscribers]
  );
  const totalDueAmount = useMemo(
    () => dueSubscribers.reduce((sum, s) => sum + s.dueAmount, 0),
    [dueSubscribers]
  );
  const waOptInPct = useMemo(() => {
    if (dueSubscribers.length === 0) return 0;
    const opted = dueSubscribers.filter((s) => s.waOptIn).length;
    return Math.round((opted / dueSubscribers.length) * 100);
  }, [dueSubscribers]);
  const failedSubscribers = useMemo(
    () => dueSubscribers.filter((s) => s.channel === 'failed'),
    [dueSubscribers]
  );
  const activeHooksCount = useMemo(() => rules.filter((r) => r.enabled).length, [rules]);

  // Filtered queue list
  const filteredQueue = useMemo(() => {
    if (queueFilter === 'failed') {
      return dueSubscribers.filter((s) => s.channel === 'failed');
    }
    if (queueFilter === 'today') {
      return dueSubscribers.filter(
        (s) => s.status === 'expiring_today' || s.status === 'due_soon'
      );
    }
    return dueSubscribers;
  }, [dueSubscribers, queueFilter]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredQueue.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedQueue = useMemo(
    () => filteredQueue.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredQueue, safePage]
  );

  const allVisibleSelected =
    pagedQueue.length > 0 && pagedQueue.every((s) => selectedIds.includes(s.id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pagedQueue.some((s) => s.id === id)));
    } else {
      const merged = new Set([...selectedIds, ...pagedQueue.map((s) => s.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleInsertTag = (tag: string) => {
    if (!activeTemplate) return;
    const el = textareaRef.current;
    if (!el) {
      onUpdateTemplateBody(activeTemplate.id, selectedLang, `${activeTemplateBody} ${tag}`);
      return;
    }
    const start = el.selectionStart ?? activeTemplateBody.length;
    const end = el.selectionEnd ?? activeTemplateBody.length;
    const updated =
      activeTemplateBody.slice(0, start) + tag + activeTemplateBody.slice(end);
    onUpdateTemplateBody(activeTemplate.id, selectedLang, updated);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + tag.length, start + tag.length);
    });
  };

  const previewSub = useMemo(() => {
    if (serviceDivision === 'cable_tv') {
      return (
        dueSubscribers[0] ||
        scopedSubscribers[0] ||
        subscribers[0]
      );
    }
    return (
      scopedSubscribers.find((s) => s.id === 'SUB-98214') ||
      dueSubscribers[0] ||
      scopedSubscribers[0] ||
      subscribers[0]
    );
  }, [scopedSubscribers, dueSubscribers, subscribers, serviceDivision]);

  const renderedWhatsappPreview = useMemo(() => {
    const name = previewSub.name;
    const expiryText = previewSub.expiryLabel;
    return activeTemplateBody
      .replaceAll('{{Customer_Name}}', name)
      .replaceAll('{{Subscriber_ID}}', previewSub.id)
      .replaceAll('{{Plan_Name}}', previewSub.planName)
      .replaceAll('{{Due_Amount}}', previewSub.dueAmount.toFixed(2))
      .replaceAll('{{Paid_Amount}}', previewSub.paidAmount.toFixed(2))
      .replaceAll('{{Expiry_Date}}', expiryText)
      .replaceAll(
        '{{Quick_UPI_Link}}',
        `pay.purusattyamam.net/pay/${previewSub.id}`
      )
      .replaceAll('{{LCO_Phone}}', '+91 9933066486');
  }, [activeTemplateBody, previewSub, selectedLang]);

  const handleSyncClick = () => {
    setSyncing(true);
    onRunImmediateSync();
    setTimeout(() => setSyncing(false), 600);
  };

  const recoveryRatePct =
    totalDueAmount + recoveredTodayAmount > 0
      ? ((recoveredTodayAmount / (totalDueAmount + recoveredTodayAmount)) * 100).toFixed(1)
      : '37.1';

  return (
    <div className="flex flex-col w-full gap-5">
      {/* Header Breadcrumb & Actions Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-2 text-[#42474e] text-[12px] font-medium">
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  serviceDivision === 'broadband'
                    ? 'broadband-dashboard'
                    : 'cable-tv-dashboard'
                )
              }
              className="hover:text-[#00263f] transition-colors cursor-pointer"
            >
              {serviceDivision === 'broadband' ? 'Broadband Dashboard' : 'Cable TV Dashboard'}
            </button>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span className="text-[#42474e]">
              {serviceDivision === 'cable_tv'
                ? '1. Cable TV Reminders'
                : serviceDivision === 'broadband'
                ? '2. Broadband Reminders'
                : 'Communications & Alerts'}
            </span>
            <span className="text-[#c2c7ce] font-code-data">/</span>
            <span className="text-[#00263f] font-semibold">Automated Due &amp; Bill Reminders</span>
          </nav>

          <div className="flex items-center flex-wrap gap-2.5 mt-1">
            <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
              Automated WhatsApp &amp; SMS Reminder Center
            </h1>
            <span className="bg-[#dce9ff] text-[#00263f] px-3 py-1 rounded-full text-[11.5px] font-semibold flex items-center gap-1.5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              Active Auto-Dunning Engine • WhatsApp Business API Connected
            </span>
          </div>
          <p className="text-[12.5px] text-[#42474e]">
            Automated multilingual billing recovery for{' '}
            {serviceDivision === 'cable_tv'
              ? 'Cable TV (CATV/STB)'
              : serviceDivision === 'broadband'
              ? 'Broadband (FTTH Fiber)'
              : 'Cable TV & Broadband'}{' '}
            accounts in Cluster KOL-S-04.
          </p>
        </div>

        {/* Quick Action Bar */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNewTemplate}
            className="px-3.5 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Template</span>
          </button>
          <button
            type="button"
            onClick={handleSyncClick}
            className="px-3 py-2 bg-white hover:bg-[#eff4ff] text-[#00263f] text-[13px] font-semibold rounded-lg shadow-xs border border-[#dce9ff] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>Run Immediate Sync</span>
          </button>
          <button
            type="button"
            onClick={onOpenAnalytics}
            className="px-3 py-2 bg-white hover:bg-[#eff4ff] text-[#00263f] text-[13px] font-semibold rounded-lg shadow-xs border border-[#dce9ff] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <BarChart2 className="w-4 h-4" />
            <span>Delivery Analytics</span>
          </button>
          <button
            type="button"
            onClick={onOpenGatewaySettings}
            title="Gateway Settings"
            className="p-2 bg-white hover:bg-[#eff4ff] text-[#42474e] hover:text-[#00263f] rounded-lg shadow-xs border border-[#dce9ff] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Section 1: Top Operational Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Total Due Subscribers
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                {String(dueSubscribers.length).padStart(2, '0')}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">Accounts</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#00263f] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-[#0b1c30] text-[12px]">
              <span>Total Due:</span>
              <span className="font-code-data text-[#00263f] font-bold">
                ₹{totalDueAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <span className="font-code-data text-[10.5px] text-[#002a1a] font-bold bg-[#6ffbbe] px-2 py-0.5 rounded whitespace-nowrap">
              {waOptInPct}% WhatsApp Opt-in
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Today&apos;s Automated Messages
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#00263f] mt-1 block leading-tight">
                {sentTodayCount}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">Sent</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#eff4ff] text-[#10b981] flex items-center justify-center shrink-0">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between gap-2 text-[12px]">
            <span className="text-[#42474e]">
              WA: <b className="font-code-data text-[#00263f]">{waSentCount}</b> | SMS:{' '}
              <b className="font-code-data text-[#00263f]">{smsSentCount}</b>
            </span>
            <span className="font-code-data text-[11px] text-[#00263f] font-semibold flex items-center gap-1 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" /> 99.2% Delivered
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Recovered via Reminders
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ff8928] mt-1 block leading-tight">
                ₹{recoveredTodayAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between gap-2 text-[12px]">
            <span className="text-[#42474e]">{recoveredCount} Payments recovered</span>
            <span className="font-code-data text-[11px] text-[#964900] font-bold whitespace-nowrap">
              {recoveryRatePct}% Recovery Rate
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider block">
                Failed / Bounced Alerts
              </span>
              <span className="font-code-data text-[28px] font-bold text-[#ba1a1a] mt-1 block leading-tight">
                {String(failedSubscribers.length).padStart(2, '0')}{' '}
                <span className="font-sans text-[13px] text-[#42474e] font-normal">Flagged</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#ffdad6] text-[#93000a] flex items-center justify-center shrink-0">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 bg-[#eff4ff] -mx-4 -mb-4 px-4 py-2.5 flex items-center justify-between gap-2 text-[12px]">
            <span className="text-[#ba1a1a] truncate">WhatsApp Inactive / Switch off</span>
            <button
              type="button"
              onClick={() => {
                setQueueFilter('failed');
                setCurrentPage(1);
                onNotify('Filtered queue to bounced accounts for SMS/Call routing.', 'info');
              }}
              className="text-[11.5px] text-[#00263f] font-bold hover:underline shrink-0 cursor-pointer"
            >
              Fix Routing
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Smart Automation Rules Engine + Gateway Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3.5">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#eff4ff]">
            <div className="flex items-center gap-2.5">
              <Bot className="w-5 h-5 text-[#ff8928] shrink-0" />
              <div>
                <h2 className="text-[15.5px] font-bold text-[#00263f]">
                  Smart Automation Rules (Dunning &amp; Escalation Rules Engine)
                </h2>
                <p className="text-[12px] text-[#42474e]">
                  Rules trigger timed WhatsApp reminders &amp; fall back to SMS automatically for
                  both Cable TV &amp; Broadband.
                </p>
              </div>
            </div>
            <span className="font-code-data text-[11px] font-semibold text-[#002a1a] bg-[#6ffbbe] px-2.5 py-0.5 rounded whitespace-nowrap">
              {activeHooksCount} of {rules.length} Hooks Active
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="p-3 bg-[#eff4ff] rounded-lg flex items-center justify-between gap-3 hover:bg-[#e5eeff] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-md flex items-center justify-center font-code-data text-[12px] font-bold shrink-0 ${rule.codeBg}`}
                  >
                    {rule.code}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className={`text-[13.5px] font-semibold ${
                          rule.isDanger ? 'text-[#ba1a1a]' : 'text-[#00263f]'
                        }`}
                      >
                        {rule.titleBn}
                      </span>
                      <span
                        className={`font-code-data text-[11px] px-1.5 py-0.5 rounded font-semibold ${
                          rule.isDanger
                            ? 'bg-[#ffdad6] text-[#93000a]'
                            : rule.scheduleHighlight
                            ? 'bg-[#ffdcc6] text-[#642f00]'
                            : 'bg-[#d3e4fe] text-[#00263f]'
                        }`}
                      >
                        {rule.scheduleLabel}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#42474e] mt-0.5">{rule.description}</p>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 shrink-0 cursor-pointer">
                  <span
                    className={`font-code-data text-[11px] font-semibold px-2 py-1 rounded ${
                      rule.enabled
                        ? 'text-[#10b981] bg-white'
                        : 'text-[#72777e] bg-white/70'
                    }`}
                  >
                    {rule.enabled ? 'Active' : 'Paused'}
                  </span>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => onToggleRule(rule.id)}
                    className="w-4 h-4 accent-[#ff8928] cursor-pointer"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider">
                  Gateway Status
                </span>
                <span className="text-[11.5px] font-semibold text-[#10b981] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#10b981]" /> Connected
                </span>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[#eff4ff] rounded-lg mb-2.5">
                <div className="w-9 h-9 rounded-full bg-[#10b981]/15 flex items-center justify-center text-[#10b981] shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[12.5px] text-[#0b1c30] font-semibold block">
                    WhatsApp Cloud API
                  </span>
                  <span className="font-code-data text-[11px] text-[#42474e]">
                    WABA ID: 9812-4091-88
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[#eff4ff] rounded-lg mb-3">
                <div className="w-9 h-9 rounded-full bg-[#00263f]/10 flex items-center justify-center text-[#00263f] shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[12.5px] text-[#0b1c30] font-semibold block">
                    TRAI DLT Approved SMS
                  </span>
                  <span className="font-code-data text-[11px] text-[#42474e]">
                    Header: <b className="text-[#00263f] font-bold">PRSTTM</b> (Jio DLT)
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1 text-[12px] text-[#42474e]">
                <div className="flex justify-between items-center">
                  <span>SMS Backup Fallback:</span>
                  <span className="font-code-data text-[#00263f] font-semibold">After 15 Mins</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Dynamic Payment Hook:</span>
                  <span className="font-code-data text-[#10b981] font-semibold">
                    Active (Instant Ledger)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Monthly DLT Quota:</span>
                  <span className="font-code-data text-[#00263f] font-semibold">
                    8,420 / 15,000
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenGatewaySettings}
              className="w-full mt-4 py-2 bg-[#e5eeff] hover:bg-[#dce9ff] text-[#00263f] text-[12.5px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>Manage Sender Profiles</span>
            </button>
          </div>

          <div className="bg-[#00263f] text-white rounded-xl p-4 shadow-xs flex flex-col justify-between flex-1">
            <div>
              <span className="text-[11px] font-semibold text-[#6ffbbe] uppercase tracking-wider block">
                Today&apos;s Dispatch Peak
              </span>
              <h3 className="font-code-data text-[22px] font-bold mt-1 text-white">
                10:00 AM - 11:30 AM
              </h3>
              <p className="text-[12px] text-[#dce9ff] mt-1.5 leading-relaxed">
                Maximum open rate recorded between morning tea hours for residential Cable TV &amp;
                Broadband accounts.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11.5px] font-semibold">
              <span className="text-[#6ffbbe] font-code-data">Read Rate: 91.4%</span>
              <span className="text-[#cee5ff] font-code-data">Median Pay Time: 42m</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Multilingual Message Templates & Live WhatsApp Preview */}
      <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#eff4ff]">
          <div>
            <h2 className="text-[18px] font-bold text-[#00263f]">
              Message Templates &amp; Live WhatsApp Preview
            </h2>
            <p className="text-[12px] text-[#42474e]">
              Switch template variants to preview client notifications for {previewSub.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'}.
            </p>
          </div>

          <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg shrink-0 self-start">
            {(
              [
                { code: 'en', label: 'Standard English' },
                { code: 'bn', label: 'Friendly Tone' },
                { code: 'hi', label: 'Short SMS' },
              ] as { code: TemplateLang; label: string }[]
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setSelectedLang(lang.code)}
                className={`px-3 py-1.5 rounded-md text-[12px] transition-all whitespace-nowrap cursor-pointer ${
                  selectedLang === lang.code
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f] font-medium'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {templates.map((tpl) => {
                const isSelected = tpl.id === activeTemplate?.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0b3c5d] text-white shadow-xs'
                        : 'bg-[#eff4ff] text-[#0b1c30] hover:bg-[#e5eeff]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-[#eff4ff] p-3 rounded-lg">
              <div>
                <span className="text-[11px] font-medium text-[#42474e] block">Template ID</span>
                <span className="font-code-data text-[12px] font-semibold text-[#00263f]">
                  {activeTemplate?.metaId}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-[#42474e] block">Meta Status</span>
                <span className="font-code-data text-[12px] font-semibold text-[#10b981] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                  {activeTemplate?.metaStatus}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-[#42474e] block">Category</span>
                <span className="text-[12px] font-semibold text-[#00263f]">
                  {activeTemplate?.category}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] text-[#00263f] font-semibold flex justify-between items-center">
                <span>Template Body Text (Editable Content Preview)</span>
                <span className="text-[#42474e] font-code-data text-[11px]">
                  Char Count: {activeTemplateBody.length}/1024
                </span>
              </label>
              <textarea
                ref={textareaRef}
                rows={6}
                value={activeTemplateBody}
                onChange={(e) =>
                  activeTemplate &&
                  onUpdateTemplateBody(activeTemplate.id, selectedLang, e.target.value)
                }
                className="w-full p-3 bg-[#eff4ff] rounded-lg text-[13px] text-[#0b1c30] leading-relaxed border border-[#dce9ff] focus:bg-white focus:border-[#0b3c5d] focus:outline-none resize-y"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider">
                Available Dynamic Variables (Click to Insert Tag):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {VARIABLE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleInsertTag(tag)}
                    className={`px-2 py-1 bg-[#e5eeff] hover:bg-[#dce9ff] rounded font-code-data text-[11px] transition-colors cursor-pointer ${
                      tag === '{{Due_Amount}}'
                        ? 'text-[#ff8928] font-bold'
                        : 'text-[#00263f] font-medium'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    `Template "${activeTemplate?.metaId}" (${selectedLang.toUpperCase()}) synced with Meta WABA & Jio DLT.`,
                    'success'
                  )
                }
                className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12.5px] font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Save &amp; Sync Template
              </button>
              <button
                type="button"
                onClick={() =>
                  onNotify(
                    `Test WhatsApp dispatched to LCO Mobile (+91 9933066486) using ${activeTemplate?.code}.`,
                    'info'
                  )
                }
                className="px-4 py-2 bg-[#eff4ff] hover:bg-[#e5eeff] text-[#00263f] text-[12.5px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Send Test WhatsApp to LCO Mobile
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-xl overflow-hidden shadow-md bg-[#EFEAE2] flex flex-col h-full max-w-sm mx-auto w-full border border-[#d3e4fe]">
              <div className="bg-[#075E54] text-white p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                    P
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1">
                      <span className="text-[12.5px] text-white font-semibold leading-tight">
                        PURUSATTYAMAM NET COM
                      </span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#4edea3]" />
                    </div>
                    <span className="text-[10.5px] text-white/80">Official Business Account</span>
                  </div>
                </div>
                <MoreVertical className="w-4 h-4 text-white/80" />
              </div>

              <div className="p-3 flex-1 flex flex-col justify-end gap-3 min-h-[290px] bg-gradient-to-b from-[#efeae2] to-[#e4ded6]">
                <div className="text-center">
                  <span className="bg-white/90 px-2.5 py-1 rounded-md text-[10px] text-[#42474e] font-medium shadow-xs inline-flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    Messages are end-to-end encrypted
                  </span>
                </div>

                <div className="bg-white rounded-lg rounded-tl-none p-3 shadow-xs max-w-[92%] self-start flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 pb-1 border-b border-[#eff4ff]">
                    <span className="w-2 h-2 rounded-full bg-[#ff8928]" />
                    <span className="text-[11px] text-[#00263f] font-bold">
                      Billing Notice •{' '}
                      {previewSub.serviceType === 'cable_tv' ? 'Cable TV Due' : 'Due Reminder'}
                    </span>
                  </div>

                  <p className="text-[12.5px] leading-snug text-[#0b1c30] whitespace-pre-line break-words">
                    {renderedWhatsappPreview}
                  </p>

                  <div className="mt-1 pt-1.5 border-t border-[#eff4ff]">
                    <button
                      type="button"
                      onClick={() => onSimulatePaymentRecovery(previewSub.id)}
                      className="w-full bg-[#eff4ff] hover:bg-[#e5eeff] text-[#00263f] p-2 rounded text-center text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-[#ff8928]" />
                      <span>
                        Pay ₹{previewSub.dueAmount > 0 ? previewSub.dueAmount.toFixed(2) : '318.60'}{' '}
                        via UPI / QR
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-1 mt-0.5 text-[#42474e]">
                    <span className="font-code-data text-[10px]">10:15 AM</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1]" />
                  </div>
                </div>
              </div>

              <div className="bg-[#F0F2F5] px-3 py-2 flex items-center justify-between text-[#42474e] text-[11px] font-medium">
                <span>Template: Verified Meta Utility HSM</span>
                <span className="text-[#10b981] font-semibold">Delivery: Instant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Live Pending Due Broadcast Queue */}
      <div className="bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden flex flex-col">
        <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#eff4ff]">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[18px] font-bold text-[#00263f]">
                Due Subscribers Instant Broadcast Queue
              </h2>
              <span className="bg-[#ffdad6] text-[#93000a] font-code-data text-[11px] px-2.5 py-0.5 rounded-full font-bold">
                {dueSubscribers.length} Pending Due
              </span>
            </div>
            <p className="text-[12px] text-[#42474e] mt-0.5">
              Active Cable TV &amp; Broadband subscribers with overdue balance or renewal due within
              48 hours.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setQueueFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded text-[11.5px] transition-colors cursor-pointer ${
                  queueFilter === 'all'
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                All Due ({dueSubscribers.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setQueueFilter('today');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded text-[11.5px] transition-colors cursor-pointer ${
                  queueFilter === 'today'
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                Due Today (
                {
                  dueSubscribers.filter(
                    (s) => s.status === 'expiring_today' || s.status === 'due_soon'
                  ).length
                }
                )
              </button>
              <button
                type="button"
                onClick={() => {
                  setQueueFilter('failed');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded text-[11.5px] transition-colors cursor-pointer ${
                  queueFilter === 'failed'
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                Failed / Unresolved ({failedSubscribers.length})
              </button>
            </div>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => onSendBulkWhatsApp(selectedIds)}
              className="px-3 py-1.5 bg-[#ff8928] hover:bg-[#964900] disabled:opacity-50 text-white text-[12px] font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Send Bulk WA ({selectedIds.length} Selected)</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase tracking-wider border-b border-[#e5eeff]">
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    className="w-4 h-4 accent-[#ff8928] rounded cursor-pointer"
                    aria-label="Select all visible rows"
                  />
                </th>
                <th className="py-2.5 px-3">Subscriber &amp; Division</th>
                <th className="py-2.5 px-3">Mobile Number</th>
                <th className="py-2.5 px-3">Active Plan / Pack</th>
                <th className="py-2.5 px-3 text-right">Total Bill / Paid</th>
                <th className="py-2.5 px-3 text-right text-[#ff8928]">Balance Due</th>
                <th className="py-2.5 px-3">Expiry / Overdue Status</th>
                <th className="py-2.5 px-3 text-center">Channel</th>
                <th className="py-2.5 px-3">Last Notice</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-[12.5px] text-[#0b1c30] divide-y divide-[#eff4ff]">
              {pagedQueue.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-[#42474e]">
                    No accounts match this filter.
                  </td>
                </tr>
              ) : (
                pagedQueue.map((sub) => {
                  const isChecked = selectedIds.includes(sub.id);
                  return (
                    <tr key={sub.id} className="hover:bg-[#eff4ff]/60 transition-colors">
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectRow(sub.id)}
                          className="w-4 h-4 accent-[#ff8928] rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => onOpenSubscriberDetail(sub.id)}
                          className="flex flex-col text-left hover:underline cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#00263f]">{sub.name}</span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                sub.serviceType === 'cable_tv'
                                  ? 'bg-[#ffdcc6] text-[#642f00]'
                                  : 'bg-[#dce9ff] text-[#00263f]'
                              }`}
                            >
                              {sub.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'}
                            </span>
                          </div>
                          <span className="font-code-data text-[11px] text-[#42474e]">
                            {sub.id} • {sub.serviceType === 'cable_tv' && sub.stbNumber ? sub.stbNumber : sub.oltPort}
                          </span>
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-code-data text-[12px] whitespace-nowrap">
                        {sub.phone}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="bg-[#e5eeff] px-2 py-0.5 rounded text-[11px] font-semibold text-[#00263f] whitespace-nowrap">
                          {sub.planName}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-code-data text-[12px] text-[#42474e] whitespace-nowrap">
                        ₹{sub.totalBill.toFixed(2)} / ₹{sub.paidAmount.toFixed(2)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-code-data text-[14px] font-bold whitespace-nowrap ${
                          sub.channel === 'failed' ? 'text-[#ba1a1a]' : 'text-[#ff8928]'
                        }`}
                      >
                        ₹{sub.dueAmount.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3">
                        {sub.status === 'expiring_today' && (
                          <span className="bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]" />
                            {sub.expiryLabel}
                          </span>
                        )}
                        {sub.status === 'overdue' && (
                          <span className="bg-[#ffdcc6] text-[#311300] px-2 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#964900]" />
                            {sub.expiryLabel}
                          </span>
                        )}
                        {sub.status === 'due_soon' && (
                          <span className="bg-[#dce9ff] text-[#00263f] px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap">
                            {sub.expiryLabel}
                          </span>
                        )}
                        {sub.status === 'suspended' && (
                          <span className="bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap">
                            {sub.expiryLabel}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {sub.channel === 'whatsapp' && (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#10b981]/15 text-[#10b981]">
                            <MessageCircle className="w-4 h-4" />
                          </span>
                        )}
                        {sub.channel === 'sms' && (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#00263f]/10 text-[#00263f]">
                            <MessageSquare className="w-4 h-4" />
                          </span>
                        )}
                        {sub.channel === 'failed' && (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#ffdad6] text-[#93000a]">
                            <AlertCircle className="w-4 h-4" />
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-col font-code-data text-[11px]">
                          <span
                            className={`font-semibold ${
                              sub.channel === 'failed' ? 'text-[#ba1a1a]' : 'text-[#00263f]'
                            }`}
                          >
                            {sub.lastNoticeTime}
                          </span>
                          <span
                            className={
                              sub.channel === 'failed'
                                ? 'text-[#ba1a1a]'
                                : sub.lastNoticeStatus.includes('Read') ||
                                  sub.lastNoticeStatus.includes('OK')
                                ? 'text-[#10b981]'
                                : 'text-[#42474e]'
                            }
                          >
                            {sub.lastNoticeStatus}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {sub.channel === 'whatsapp' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onSendSingleReminder(sub.id, 'whatsapp')}
                                className="px-2.5 py-1 bg-[#10b981] hover:bg-[#059669] text-white text-[11px] font-semibold rounded shadow-xs transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>WhatsApp</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSendSingleReminder(sub.id, 'sms')}
                                title="Send SMS"
                                className="p-1.5 text-[#42474e] hover:text-[#00263f] hover:bg-[#e5eeff] rounded cursor-pointer"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {sub.channel === 'sms' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onSendSingleReminder(sub.id, 'sms')}
                                className="px-2.5 py-1 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[11px] font-semibold rounded shadow-xs transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>Send SMS</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenSubscriberDetail(sub.id)}
                                title="View Subscriber Details"
                                className="p-1.5 text-[#42474e] hover:text-[#00263f] hover:bg-[#e5eeff] rounded cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {sub.channel === 'failed' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onNotify(
                                    `Dialing ${sub.name} (${sub.phone}) via LCO VoIP Bridge...`,
                                    'info'
                                  )
                                }
                                className="px-2.5 py-1 bg-[#dce9ff] hover:bg-[#d3e4fe] text-[#00263f] text-[11px] font-semibold rounded transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call Subscriber</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenSubscriberDetail(sub.id)}
                                title="Edit Contact"
                                className="p-1.5 text-[#42474e] hover:text-[#00263f] hover:bg-[#e5eeff] rounded cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-[#eff4ff] flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#e5eeff]">
          <div className="flex items-center gap-2 text-[#42474e] text-[11.5px]">
            <span>
              Showing <b className="text-[#00263f]">{pagedQueue.length}</b> of{' '}
              <b className="text-[#00263f]">{filteredQueue.length}</b> Due Accounts
            </span>
            <span className="text-[#c2c7ce]">•</span>
            <span>Auto-refreshes every 30 seconds</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded bg-white text-[#42474e] hover:text-[#00263f] disabled:opacity-50 font-code-data text-[11px] shadow-xs cursor-pointer"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`px-2.5 py-1 rounded font-code-data text-[11px] shadow-xs cursor-pointer ${
                  safePage === pageNum
                    ? 'bg-[#00263f] text-white font-bold'
                    : 'bg-white text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded bg-white text-[#42474e] hover:text-[#00263f] disabled:opacity-50 font-code-data text-[11px] shadow-xs cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Section 5: Real-Time Dunning Audit Log & Auto-Settlement Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#00263f] flex items-center gap-2">
              <History className="w-4 h-4 text-[#00263f]" />
              <span>Live Reminder Dispatch Stream</span>
            </h3>
            <span className="font-code-data text-[11px] text-[#10b981] font-semibold bg-[#eff4ff] px-2 py-0.5 rounded">
              Realtime
            </span>
          </div>

          <div className="flex flex-col gap-2 font-code-data text-[12px]">
            {dispatchLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-2.5 bg-[#eff4ff] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[#0b1c30]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      log.tone === 'warning'
                        ? 'bg-[#ff8928]'
                        : log.tone === 'error'
                        ? 'bg-[#ba1a1a]'
                        : 'bg-[#10b981]'
                    }`}
                  />
                  <span className="text-[#00263f] font-bold shrink-0">[{log.time}]</span>
                  <span className="truncate">{log.message}</span>
                </div>
                <span
                  className={`font-semibold shrink-0 ${
                    log.tone === 'success'
                      ? 'text-[#10b981]'
                      : log.tone === 'error'
                      ? 'text-[#ba1a1a]'
                      : log.tone === 'warning'
                      ? 'text-[#964900]'
                      : 'text-[#00263f]'
                  }`}
                >
                  {log.statusText}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#eff4ff] rounded-xl p-4 shadow-xs border border-[#dce9ff] flex flex-col justify-between">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-[#42474e] uppercase tracking-wider">
              LCO Commission Protection
            </span>
            <h4 className="text-[15.5px] font-bold text-[#00263f]">Automated UPI Settlements</h4>
            <p className="text-[12.5px] text-[#42474e] leading-relaxed">
              Payments completed via Cable TV or Broadband reminder links settle directly to your
              registered bank / UPI account with collector attribution.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-[#d3e4fe] flex items-center justify-between gap-2">
            <span className="font-code-data text-[12px] text-[#00263f] font-bold">
              LCO Support: +91 9933066486
            </span>
            <span className="text-[11px] text-[#002a1a] font-bold whitespace-nowrap">
              24x7 NOC Desk
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
