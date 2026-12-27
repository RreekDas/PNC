/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import {
  INITIAL_AUTOMATION_RULES,
  INITIAL_CABLE_RF_NODES,
  INITIAL_COLLECTIONS,
  INITIAL_COLLECTORS,
  INITIAL_DISPATCH_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OLT_NODES,
  INITIAL_PLANS,
  INITIAL_PON_PORTS,
  INITIAL_RECHARGE_HISTORY,
  INITIAL_SUBSCRIBERS,
  INITIAL_TEMPLATES,
  INITIAL_TICKETS,
  SERVICE_AREAS,
} from './data/mockPortalData';
import {
  AutomationRule,
  BroadbandPlan,
  CollectionTransaction,
  DispatchLogItem,
  MessageTemplate,
  NavRoute,
  PortalNotification,
  RechargeRecord,
  ServiceCategory,
  ServiceDivision,
  Subscriber,
  SupportTicket,
  TemplateLang,
} from './types/portal';
import { LayoutShell } from './components/LayoutShell';
import { RemindersScreen } from './components/screens/RemindersScreen';
import { CableTvDashboardScreen } from './components/screens/CableTvDashboardScreen';
import { BroadbandDashboardScreen } from './components/screens/BroadbandDashboardScreen';
import { RechargePlansScreen } from './components/screens/RechargePlansScreen';
import { SubscribersScreen } from './components/screens/SubscribersScreen';
import { CollectionsBillingScreen } from './components/screens/CollectionsBillingScreen';
import { ComplaintsTicketsScreen } from './components/screens/ComplaintsTicketsScreen';
import { ReportsCommissionScreen } from './components/screens/ReportsCommissionScreen';
import { OltHealthScreen } from './components/screens/OltHealthScreen';
import {
  AddSubscriberModal,
  CreateTemplateModal,
  DeliveryAnalyticsModal,
  GatewaySettingsModal,
  SubscriberDetailModal,
  SupportNocModal,
} from './components/modals/PortalModals';
import {
  BulkExcelImportModal,
  BulkImportRowInput,
} from './components/modals/BulkExcelImportModal';
import {
  AddPaymentModal,
  BulkPaymentExcelImportModal,
  BulkPaymentRowInput,
  IndividualPaymentInput,
} from './components/modals/PaymentEntryModals';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>('cable-tv-dashboard');
  const [serviceDivision, setServiceDivision] = useState<ServiceDivision>('cable_tv');

  const [subscribers, setSubscribers] = useState<Subscriber[]>(INITIAL_SUBSCRIBERS);
  const [plans, setPlans] = useState<BroadbandPlan[]>(INITIAL_PLANS);
  const [collectors] = useState(INITIAL_COLLECTORS);
  const [areas, setAreas] = useState<string[]>(SERVICE_AREAS);
  const [rules, setRules] = useState<AutomationRule[]>(INITIAL_AUTOMATION_RULES);
  const [templates, setTemplates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [dispatchLogs, setDispatchLogs] = useState<DispatchLogItem[]>(INITIAL_DISPATCH_LOGS);
  const [transactions, setTransactions] =
    useState<CollectionTransaction[]>(INITIAL_COLLECTIONS);
  const [rechargeHistory, setRechargeHistory] =
    useState<RechargeRecord[]>(INITIAL_RECHARGE_HISTORY);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [oltNodes] = useState(INITIAL_OLT_NODES);
  const [ponPorts] = useState(INITIAL_PON_PORTS);
  const [rfNodes] = useState(INITIAL_CABLE_RF_NODES);
  const [notifications, setNotifications] =
    useState<PortalNotification[]>(INITIAL_NOTIFICATIONS);

  const [sentTodayCount, setSentTodayCount] = useState<number>(36);
  const [waSentCount, setWaSentCount] = useState<number>(28);
  const [smsSentCount, setSmsSentCount] = useState<number>(8);
  const [recoveredTodayAmount, setRecoveredTodayAmount] = useState<number>(14280.0);
  const [recoveredCount, setRecoveredCount] = useState<number>(12);

  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showAddSubscriberModal, setShowAddSubscriberModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [paymentPreselectedSubId, setPaymentPreselectedSubId] = useState<string | null>(null);
  const [showBulkPaymentModal, setShowBulkPaymentModal] = useState(false);
  const [showNewTemplateModal, setShowNewTemplateModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showGatewayModal, setShowGatewayModal] = useState(false);
  const [detailSubscriberId, setDetailSubscriberId] = useState<string | null>(null);
  const [rechargeSubscriberId, setRechargeSubscriberId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const openTicketsCount = useMemo(
    () =>
      tickets.filter(
        (t) =>
          t.status !== 'Resolved' &&
          (serviceDivision === 'all' || t.serviceType === serviceDivision)
      ).length,
    [tickets, serviceDivision]
  );

  const detailSubscriber = useMemo(
    () => subscribers.find((s) => s.id === detailSubscriberId) || null,
    [subscribers, detailSubscriberId]
  );

  const notify = (message: string, tone: 'success' | 'info' | 'warning' = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4200);
  };

  const handleNavigate = (route: NavRoute) => {
    setActiveRoute(route);
    if (route === 'cable-tv-dashboard') {
      setServiceDivision('cable_tv');
    } else if (route === 'broadband-dashboard') {
      setServiceDivision('broadband');
    }
  };

  const handleDivisionChange = (division: ServiceDivision) => {
    setServiceDivision(division);
    if (
      division === 'cable_tv' &&
      (activeRoute === 'broadband-dashboard' || activeRoute === 'cable-tv-dashboard')
    ) {
      setActiveRoute('cable-tv-dashboard');
    } else if (
      division === 'broadband' &&
      (activeRoute === 'cable-tv-dashboard' || activeRoute === 'broadband-dashboard')
    ) {
      setActiveRoute('broadband-dashboard');
    }
    const label =
      division === 'cable_tv'
        ? '1. Cable TV & STB'
        : division === 'broadband'
        ? '2. Broadband Service (Fiber)'
        : 'All Services (Cable TV & Broadband)';
    notify(`Switched active view to ${label}.`, 'info');
  };

  const getCurrentTimeLabel = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleToggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
    notify('Automation rule status updated.', 'info');
  };

  const handleUpdateTemplateBody = (
    templateId: string,
    lang: TemplateLang,
    newBody: string
  ) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId ? { ...t, bodies: { ...t.bodies, [lang]: newBody } } : t
      )
    );
  };

  const handleCreateTemplate = (tpl: MessageTemplate) => {
    setTemplates((prev) => [...prev, tpl]);
    notify(`Created and approved template "${tpl.label}".`, 'success');
  };

  const handleSendSingleReminder = (
    subscriberId: string,
    channel: 'whatsapp' | 'sms'
  ) => {
    const sub = subscribers.find((s) => s.id === subscriberId);
    if (!sub) return;
    const nowTime = getCurrentTimeLabel();

    setSentTodayCount((c) => c + 1);
    if (channel === 'whatsapp') {
      setWaSentCount((c) => c + 1);
    } else {
      setSmsSentCount((c) => c + 1);
    }

    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === subscriberId
          ? {
              ...s,
              channel,
              lastNoticeTime: `Today ${nowTime}`,
              lastNoticeStatus: channel === 'whatsapp' ? '✓ Delivered' : 'SMS DLT OK',
            }
          : s
      )
    );

    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: `${sub.id} (${sub.name} • ${
          sub.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'
        }) reminded via ${channel === 'whatsapp' ? 'WhatsApp Cloud API' : 'Jio DLT SMS'}`,
        statusText:
          channel === 'whatsapp' ? 'Delivered in 390ms' : 'PRSTTM DLT Passed',
        tone: channel === 'whatsapp' ? 'info' : 'warning',
      },
      ...prev,
    ]);

    notify(
      `${channel === 'whatsapp' ? 'WhatsApp' : 'SMS'} reminder dispatched to ${sub.name} (${sub.phone}).`,
      'success'
    );
  };

  const handleSendBulkWhatsApp = (ids: string[]) => {
    if (ids.length === 0) return;
    const nowTime = getCurrentTimeLabel();
    setSentTodayCount((c) => c + ids.length);
    setWaSentCount((c) => c + ids.length);

    setSubscribers((prev) =>
      prev.map((s) =>
        ids.includes(s.id)
          ? {
              ...s,
              lastNoticeTime: `Today ${nowTime}`,
              lastNoticeStatus:
                s.channel === 'failed' ? 'SMS Fallback OK' : '✓ Delivered',
            }
          : s
      )
    );

    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: `Bulk WhatsApp batch dispatched to ${ids.length} selected due accounts`,
        statusText: `${ids.length}/${ids.length} Queued`,
        tone: 'success',
      },
      ...prev,
    ]);

    notify(`Bulk WhatsApp reminders sent to ${ids.length} subscribers.`, 'success');
  };

  const handleSimulatePaymentRecovery = (subscriberId: string) => {
    const sub = subscribers.find((s) => s.id === subscriberId);
    if (!sub) return;
    const amountRecovered = sub.dueAmount > 0 ? sub.dueAmount : 318.6;
    const nowTime = getCurrentTimeLabel();

    setRecoveredTodayAmount((a) => Number((a + amountRecovered).toFixed(2)));
    setRecoveredCount((c) => c + 1);

    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === subscriberId
          ? {
              ...s,
              paidAmount: s.totalBill,
              dueAmount: 0,
              status: 'active',
              expiryLabel: 'Active (30 Days)',
              lastNoticeTime: `Today ${nowTime}`,
              lastNoticeStatus: 'Paid via UPI Link',
            }
          : s
      )
    );

    setTransactions((prev) => [
      {
        id: `REC-${Math.floor(88420 + Math.random() * 500)}`,
        timestamp: `Today, ${nowTime}`,
        dateIso: new Date().toISOString().slice(0, 10),
        type: 'upi_collection',
        serviceType: sub.serviceType,
        subscriberId: sub.id,
        subscriberName: sub.name,
        paymentMode: 'UPI',
        title: `UPI Auto-Settlement • ${sub.id} (${sub.name})`,
        collectorName: sub.collectorName,
        area: sub.zone,
        reference: `WABA-PAY-${sub.id.slice(-4)}`,
        amount: amountRecovered,
      },
      ...prev,
    ]);

    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: `${sub.id} (${sub.name}) completed UPI recovery payment`,
        statusText: `Settled (₹${amountRecovered.toFixed(2)})`,
        tone: 'success',
      },
      ...prev,
    ]);

    notify(
      `₹${amountRecovered.toFixed(2)} received from ${sub.name} via UPI deep-link (${sub.collectorName} • ${sub.zone}).`,
      'success'
    );
  };

  const handleRunImmediateSync = () => {
    const nowTime = getCurrentTimeLabel();
    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: 'Immediate CAS Headend, OLT & WhatsApp Dunning Engine sync executed',
        statusText: '18 OLTs & 6 RF Nodes Synced',
        tone: 'info',
      },
      ...prev,
    ]);
    notify('Immediate sync completed across Cable TV CAS, 18 OLTs & WhatsApp Cloud API.', 'success');
  };

  const handleExecuteRecharge = ({
    subscriberId,
    planId,
    collectedFromCustomer,
    paymentMode,
  }: {
    subscriberId: string;
    planId: string;
    collectedFromCustomer: number;
    paymentMode: 'UPI' | 'Cash' | 'Collector Cash';
  }) => {
    const sub = subscribers.find((s) => s.id === subscriberId);
    const plan = plans.find((p) => p.id === planId);
    if (!sub || !plan) return;

    const nowTime = getCurrentTimeLabel();
    const todayIso = new Date().toISOString().slice(0, 10);
    const validUntilDate = new Date(Date.now() + plan.validityDays * 86400000).toLocaleDateString(
      'en-IN',
      { day: '2-digit', month: 'short', year: 'numeric' }
    );
    const due = Math.max(0, Number((plan.mrpWithGst - collectedFromCustomer).toFixed(2)));

    setRechargeHistory((prev) => [
      {
        id: `RCH-${Math.floor(9100 + Math.random() * 899)}`,
        subscriberId: sub.id,
        subscriberName: sub.name,
        serviceType: sub.serviceType,
        planId: plan.id,
        planName: plan.name,
        amount: plan.mrpWithGst,
        validityDays: plan.validityDays,
        rechargedAt: `Today, ${nowTime}`,
        validUntil: validUntilDate,
        channel: `${paymentMode} • ${sub.serviceType === 'cable_tv' ? 'CAS EMM Hit' : 'RADIUS Auto'}`,
        collectorName: sub.collectorName,
      },
      ...prev,
    ]);

    if (collectedFromCustomer > 0) {
      setTransactions((prev) => [
        {
          id: `REC-${Math.floor(88500 + Math.random() * 500)}`,
          timestamp: `Today, ${nowTime}`,
          dateIso: todayIso,
          type: paymentMode === 'UPI' ? 'upi_collection' : 'cash_collection',
          serviceType: sub.serviceType,
          subscriberId: sub.id,
          subscriberName: sub.name,
          paymentMode,
          title: `${sub.serviceType === 'cable_tv' ? 'CATV Bouquet' : 'Broadband'} Renewal • ${sub.id} (${plan.name})`,
          collectorName: sub.collectorName,
          area: sub.zone,
          reference: `${paymentMode} • ${sub.stbNumber || sub.oltPort}`,
          amount: collectedFromCustomer,
        },
        ...prev,
      ]);
      setRecoveredTodayAmount((r) => Number((r + collectedFromCustomer).toFixed(2)));
    }

    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === subscriberId
          ? {
              ...s,
              planId: plan.id,
              planName: plan.name,
              totalBill: plan.mrpWithGst,
              paidAmount: collectedFromCustomer,
              dueAmount: due,
              status: due > 0 ? 'due_soon' : 'active',
              expiryLabel: due > 0 ? `Partial Paid (Due ₹${due.toFixed(0)})` : 'Active (30 Days)',
              lastNoticeTime: `Today ${nowTime}`,
              lastNoticeStatus: `Renewed (${paymentMode})`,
            }
          : s
      )
    );

    notify(
      `${sub.name} (${sub.id}) renewed on ${plan.name} via ${paymentMode} (Collector: ${sub.collectorName}).`,
      'success'
    );
  };

  const formatDateDisplay = (dateIso: string, timeLabel: string) => {
    const today = new Date().toISOString().slice(0, 10);
    if (dateIso === today) return `Today, ${timeLabel}`;
    const d = new Date(`${dateIso}T12:00:00`);
    if (isNaN(d.getTime())) return `${dateIso}, ${timeLabel}`;
    return `${d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${timeLabel}`;
  };

  const handleRecordPayment = (input: IndividualPaymentInput) => {
    const sub = subscribers.find((s) => s.id === input.subscriberId);
    if (!sub) return;
    const nowTime = getCurrentTimeLabel();
    const txnType: CollectionTransaction['type'] =
      input.paymentMode === 'UPI' || input.paymentMode === 'Bank Transfer'
        ? 'upi_collection'
        : 'cash_collection';
    const nextDue = Math.max(0, Number((sub.dueAmount - input.amount).toFixed(2)));

    setTransactions((prev) => [
      {
        id: `REC-${Math.floor(88600 + Math.random() * 8999)}`,
        timestamp: formatDateDisplay(input.dateIso, nowTime),
        dateIso: input.dateIso,
        type: txnType,
        serviceType: sub.serviceType,
        subscriberId: sub.id,
        subscriberName: sub.name,
        paymentMode: input.paymentMode,
        title: `${input.paymentMode} Payment • ${sub.id} (${sub.name})${
          input.notes ? ` — ${input.notes}` : ''
        }`,
        collectorName: input.collectorName,
        area: sub.zone,
        reference: input.reference,
        amount: input.amount,
      },
      ...prev,
    ]);

    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === sub.id
          ? {
              ...s,
              paidAmount: Number((s.paidAmount + input.amount).toFixed(2)),
              dueAmount: nextDue,
              status:
                nextDue === 0 && input.extendValidityIfCleared
                  ? 'active'
                  : nextDue > 0
                  ? s.status === 'suspended'
                    ? 'suspended'
                    : 'due_soon'
                  : s.status,
              expiryLabel:
                nextDue === 0 && input.extendValidityIfCleared
                  ? 'Active (30 Days)'
                  : nextDue > 0
                  ? `Partial Paid (Due ₹${nextDue.toFixed(0)})`
                  : s.expiryLabel,
              lastNoticeTime: `Today ${nowTime}`,
              lastNoticeStatus: `Paid ₹${input.amount.toFixed(0)} (${input.paymentMode})`,
            }
          : s
      )
    );

    if (nextDue === 0 && input.extendValidityIfCleared) {
      const validUntil = new Date(Date.now() + 30 * 86400000).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      setRechargeHistory((prev) => [
        {
          id: `RCH-${Math.floor(9200 + Math.random() * 799)}`,
          subscriberId: sub.id,
          subscriberName: sub.name,
          serviceType: sub.serviceType,
          planId: sub.planId,
          planName: sub.planName,
          amount: input.amount,
          validityDays: 30,
          rechargedAt: formatDateDisplay(input.dateIso, nowTime),
          validUntil,
          channel: `${input.paymentMode} Payment`,
          collectorName: input.collectorName,
        },
        ...prev,
      ]);
    }

    setRecoveredTodayAmount((r) => Number((r + input.amount).toFixed(2)));
    setRecoveredCount((c) => c + 1);
    notify(
      `Payment of ₹${input.amount.toFixed(2)} recorded for ${sub.name} (${sub.id}) via ${input.paymentMode}.`,
      'success'
    );
  };

  const handleBulkImportPayments = (rows: BulkPaymentRowInput[]) => {
    if (rows.length === 0) return;
    const nowTime = getCurrentTimeLabel();
    const newTxns: CollectionTransaction[] = [];
    const paidBySub: Record<string, number> = {};
    const lastModeBySub: Record<string, string> = {};
    let batchTotal = 0;

    rows.forEach((row, idx) => {
      const sub = subscribers.find((s) => s.id === row.subscriberId);
      if (!sub || row.amount <= 0) return;
      batchTotal += row.amount;
      paidBySub[sub.id] = (paidBySub[sub.id] || 0) + row.amount;
      lastModeBySub[sub.id] = row.paymentMode;

      const txnType: CollectionTransaction['type'] =
        row.paymentMode === 'UPI' || row.paymentMode === 'Bank Transfer'
          ? 'upi_collection'
          : 'cash_collection';

      newTxns.push({
        id: `REC-${Math.floor(89000 + Math.random() * 900 + idx)}`,
        timestamp: formatDateDisplay(row.dateIso, nowTime),
        dateIso: row.dateIso,
        type: txnType,
        serviceType: sub.serviceType,
        subscriberId: sub.id,
        subscriberName: sub.name,
        paymentMode: row.paymentMode,
        title: `Excel Bulk Payment • ${sub.id} (${sub.name})`,
        collectorName: row.collectorName,
        area: sub.zone,
        reference: row.reference,
        amount: row.amount,
      });
    });

    if (newTxns.length === 0) return;

    setTransactions((prev) => [...newTxns, ...prev]);
    setSubscribers((prev) =>
      prev.map((s) => {
        const added = paidBySub[s.id];
        if (!added) return s;
        const nextDue = Math.max(0, Number((s.dueAmount - added).toFixed(2)));
        return {
          ...s,
          paidAmount: Number((s.paidAmount + added).toFixed(2)),
          dueAmount: nextDue,
          status: nextDue === 0 ? 'active' : s.status === 'suspended' ? 'suspended' : 'due_soon',
          expiryLabel:
            nextDue === 0 ? 'Active (30 Days)' : `Partial Paid (Due ₹${nextDue.toFixed(0)})`,
          lastNoticeTime: `Today ${nowTime}`,
          lastNoticeStatus: `Paid ₹${added.toFixed(0)} (${lastModeBySub[s.id]})`,
        };
      })
    );

    setRecoveredTodayAmount((r) => Number((r + batchTotal).toFixed(2)));
    setRecoveredCount((c) => c + newTxns.length);
    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: `Excel Bulk Payment Import: ${newTxns.length} receipts posted (₹${batchTotal.toFixed(2)})`,
        statusText: `${newTxns.length} Payments Saved`,
        tone: 'success',
      },
      ...prev,
    ]);

    notify(
      `Imported ${newTxns.length} payments totaling ₹${batchTotal.toFixed(2)} from Excel!`,
      'success'
    );
  };

  const buildSubscriberRecord = (
    input: {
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
    },
    indexOffset = 0
  ): Subscriber => {
    const isCable = input.serviceType === 'cable_tv';
    const servicePlans = plans.filter((p) => p.serviceType === input.serviceType);
    const matchedPlan =
      servicePlans.find((p) => p.id === input.planId) || servicePlans[0];
    const planId = matchedPlan?.id || 'custom-pack';
    const planName =
      matchedPlan?.name || (isCable ? 'Custom STB Pack' : 'Custom Broadband Plan');
    const planMrp = matchedPlan ? matchedPlan.mrpWithGst : input.dueAmount;
    const randSuffix = Math.floor(51250 + Math.random() * 600 + indexOffset);
    const newId = isCable
      ? `CATV-${randSuffix}`
      : `SUB-${Math.floor(98710 + Math.random() * 250 + indexOffset)}`;

    return {
      id: newId,
      serviceType: input.serviceType,
      name: input.name,
      phone: input.phone,
      address: input.address,
      zone: input.zone,
      collectorName: input.collectorName,
      oltPort: input.oltPort,
      macAddress: isCable
        ? `STB-HD-${Math.floor(1000000 + Math.random() * 8999999)}`
        : `48:A9:8A:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:F1`,
      onuPowerDbm: isCable ? 0 : -18.2,
      stbNumber: isCable
        ? input.stbNumber || `STB-${Math.floor(44920000 + Math.random() * 9999)}`
        : undefined,
      vcNumber: isCable
        ? input.vcNumber || `VC-${Math.floor(91050000 + Math.random() * 9999)}`
        : undefined,
      rfSignalDbUv: isCable ? 69.5 : undefined,
      planId,
      planName,
      totalBill: planMrp,
      paidAmount: Math.max(0, planMrp - input.dueAmount),
      dueAmount: input.dueAmount,
      expiryLabel: input.dueAmount > 0 ? 'New Due Balance' : 'Active (30 Days)',
      expiryDateIso: '2026-12-16',
      status: input.dueAmount > 0 ? 'due_soon' : 'active',
      channel: 'whatsapp',
      lastNoticeTime: 'Just Added',
      lastNoticeStatus: isCable ? 'CAS Activated' : 'Provisioned',
      waOptIn: true,
    };
  };

  const handleAddPlan = (newPlan: BroadbandPlan) => {
    setPlans((prev) => [newPlan, ...prev]);
    notify(
      `Added ${newPlan.serviceType === 'cable_tv' ? 'Cable TV Pack' : 'Broadband Plan'} "${newPlan.name}" (₹${newPlan.mrpWithGst.toFixed(2)}).`,
      'success'
    );
  };

  const handleDeletePlan = (planId: string) => {
    const target = plans.find((p) => p.id === planId);
    setPlans((prev) => prev.filter((p) => p.id !== planId));
    notify(
      `Deleted plan "${target?.name || planId}".`,
      'warning'
    );
  };

  const handleAddSubscriber = (input: {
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
  }) => {
    if (!areas.includes(input.zone)) {
      setAreas((prev) => [...prev, input.zone]);
    }
    const newSub = buildSubscriberRecord(input, 0);
    setSubscribers((prev) => [newSub, ...prev]);

    const nowTime = getCurrentTimeLabel();
    const matchedPlan = plans.find((p) => p.id === newSub.planId);
    setRechargeHistory((prev) => [
      {
        id: `RCH-${Math.floor(9300 + Math.random() * 699)}`,
        subscriberId: newSub.id,
        subscriberName: newSub.name,
        serviceType: newSub.serviceType,
        planId: newSub.planId,
        planName: newSub.planName,
        amount: matchedPlan ? matchedPlan.mrpWithGst : newSub.totalBill,
        validityDays: matchedPlan ? matchedPlan.validityDays : 30,
        rechargedAt: `Today, ${nowTime}`,
        validUntil: '16 Dec 2026',
        channel: 'New Activation',
        collectorName: newSub.collectorName,
      },
      ...prev,
    ]);
    if (newSub.paidAmount > 0) {
      setTransactions((prev) => [
        {
          id: `REC-${Math.floor(89500 + Math.random() * 499)}`,
          timestamp: `Today, ${nowTime}`,
          dateIso: new Date().toISOString().slice(0, 10),
          type: 'cash_collection',
          serviceType: newSub.serviceType,
          subscriberId: newSub.id,
          subscriberName: newSub.name,
          paymentMode: 'Cash',
          title: `Onboarding Payment • ${newSub.id} (${newSub.name})`,
          collectorName: newSub.collectorName,
          area: newSub.zone,
          reference: newSub.stbNumber || newSub.oltPort,
          amount: newSub.paidAmount,
        },
        ...prev,
      ]);
    }

    notify(
      `${input.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'} customer ${input.name} (${newSub.id}) added under ${input.collectorName} • ${input.zone}.`,
      'success'
    );
  };

  const handleBulkImportSubscribers = (rows: BulkImportRowInput[]) => {
    if (rows.length === 0) return;
    const newAreas = rows
      .map((r) => r.zone)
      .filter((z) => z && !areas.includes(z));
    if (newAreas.length > 0) {
      setAreas((prev) => Array.from(new Set([...prev, ...newAreas])));
    }

    const createdSubs = rows.map((row, idx) => buildSubscriberRecord(row, idx * 7));
    setSubscribers((prev) => [...createdSubs, ...prev]);

    const nowTime = getCurrentTimeLabel();
    setRechargeHistory((prev) => [
      ...createdSubs.map((sub, i) => ({
        id: `RCH-${Math.floor(9400 + i + Math.random() * 200)}`,
        subscriberId: sub.id,
        subscriberName: sub.name,
        serviceType: sub.serviceType,
        planId: sub.planId,
        planName: sub.planName,
        amount: sub.totalBill,
        validityDays: 30,
        rechargedAt: `Today, ${nowTime}`,
        validUntil: '16 Dec 2026',
        channel: 'Excel Onboarding',
        collectorName: sub.collectorName,
      })),
      ...prev,
    ]);

    const isCable = rows[0].serviceType === 'cable_tv';
    setDispatchLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: nowTime,
        message: `Excel Bulk Import: ${createdSubs.length} ${
          isCable ? 'Cable TV' : 'Broadband'
        } customers added (${rows[0].zone} / ${rows[0].collectorName})`,
        statusText: `${createdSubs.length} Imported`,
        tone: 'success',
      },
      ...prev,
    ]);

    notify(
      `Successfully imported ${createdSubs.length} ${
        isCable ? 'Cable TV' : 'Broadband'
      } customers from Excel!`,
      'success'
    );
  };

  const handleToggleSuspendSubscriber = (subscriberId: string) => {
    const sub = subscribers.find((s) => s.id === subscriberId);
    if (!sub) return;
    const isCurrentlySuspended = sub.status === 'suspended';
    const isCable = sub.serviceType === 'cable_tv';
    setSubscribers((prev) =>
      prev.map((s) =>
        s.id === subscriberId
          ? {
              ...s,
              status: isCurrentlySuspended
                ? s.dueAmount > 0
                  ? 'overdue'
                  : 'active'
                : 'suspended',
              expiryLabel: isCurrentlySuspended
                ? s.dueAmount > 0
                  ? 'Restored (Due Pending)'
                  : 'Active (30 Days)'
                : isCable
                ? 'E-16 Deactivated (Cut-off)'
                : 'Suspended (OLT Cut-off)',
            }
          : s
      )
    );
    notify(
      isCurrentlySuspended
        ? `Restored ${isCable ? 'CAS STB' : 'OLT profile'} for ${sub.name} (${sub.stbNumber || sub.oltPort}).`
        : `${isCable ? 'Sent E-16 CAS deactivation' : 'Soft-suspended OLT profile'} for ${sub.name}.`,
      isCurrentlySuspended ? 'success' : 'warning'
    );
  };

  const handleUpdateTicketStatus = (
    ticketId: string,
    status: SupportTicket['status']
  ) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              slaRemaining: status === 'Resolved' ? 'Closed just now' : t.slaRemaining,
            }
          : t
      )
    );
    notify(`Ticket ${ticketId} marked as ${status}.`, 'success');
  };

  const handleCreateTicket = (
    ticketData: Omit<SupportTicket, 'id' | 'createdAt' | 'slaRemaining'>
  ) => {
    const newId = `TKT-${Math.floor(4092 + Math.random() * 90)}`;
    const newTkt: SupportTicket = {
      ...ticketData,
      id: newId,
      createdAt: `Today, ${getCurrentTimeLabel()}`,
      slaRemaining: '4h 00m left',
    };
    setTickets((prev) => [newTkt, ...prev]);
    notify(`Fault ticket ${newId} created and assigned to ${ticketData.assignedTo}.`, 'success');
  };

  const handleStartRechargeForSubscriber = (subscriberId: string) => {
    setRechargeSubscriberId(subscriberId);
    setActiveRoute('recharge-and-plans');
  };

  return (
    <LayoutShell
      activeRoute={activeRoute}
      onNavigate={handleNavigate}
      serviceDivision={serviceDivision}
      onChangeServiceDivision={handleDivisionChange}
      openTicketsCount={openTicketsCount}
      subscribers={subscribers}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      onOpenSupport={() => setShowSupportModal(true)}
      onSelectSubscriberFromSearch={(id) => setDetailSubscriberId(id)}
    >
      {activeRoute === 'cable-tv-dashboard' && (
        <CableTvDashboardScreen
          subscribers={subscribers}
          plans={plans}
          tickets={tickets}
          rfNodes={rfNodes}
          transactions={transactions}
          onNavigate={handleNavigate}
          onSwitchToBroadbandDashboard={() => handleNavigate('broadband-dashboard')}
          onSendSingleReminder={handleSendSingleReminder}
          onStartRechargeForSubscriber={handleStartRechargeForSubscriber}
          onToggleSuspendSubscriber={handleToggleSuspendSubscriber}
          onOpenAddSubscriber={() => setShowAddSubscriberModal(true)}
          onOpenBulkImport={() => setShowBulkImportModal(true)}
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
          onNotify={notify}
        />
      )}

      {activeRoute === 'broadband-dashboard' && (
        <BroadbandDashboardScreen
          subscribers={subscribers}
          plans={plans}
          tickets={tickets}
          oltNodes={oltNodes}
          transactions={transactions}
          recoveredTodayAmount={recoveredTodayAmount}
          onNavigate={handleNavigate}
          onSwitchToCableTvDashboard={() => handleNavigate('cable-tv-dashboard')}
          onSendSingleReminder={handleSendSingleReminder}
          onStartRechargeForSubscriber={handleStartRechargeForSubscriber}
          onOpenAddSubscriber={() => setShowAddSubscriberModal(true)}
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
        />
      )}

      {activeRoute === 'reminders' && (
        <RemindersScreen
          serviceDivision={serviceDivision}
          subscribers={subscribers}
          rules={rules}
          templates={templates}
          dispatchLogs={dispatchLogs}
          sentTodayCount={sentTodayCount}
          waSentCount={waSentCount}
          smsSentCount={smsSentCount}
          recoveredTodayAmount={recoveredTodayAmount}
          recoveredCount={recoveredCount}
          onNavigate={handleNavigate}
          onToggleRule={handleToggleRule}
          onUpdateTemplateBody={handleUpdateTemplateBody}
          onSendSingleReminder={handleSendSingleReminder}
          onSendBulkWhatsApp={handleSendBulkWhatsApp}
          onSimulatePaymentRecovery={handleSimulatePaymentRecovery}
          onRunImmediateSync={handleRunImmediateSync}
          onOpenNewTemplate={() => setShowNewTemplateModal(true)}
          onOpenAnalytics={() => setShowAnalyticsModal(true)}
          onOpenGatewaySettings={() => setShowGatewayModal(true)}
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
          onNotify={notify}
        />
      )}

      {activeRoute === 'recharge-and-plans' && (
        <RechargePlansScreen
          serviceDivision={serviceDivision}
          plans={plans}
          subscribers={subscribers}
          preselectedSubscriberId={rechargeSubscriberId}
          onNavigate={handleNavigate}
          onExecuteRecharge={handleExecuteRecharge}
          onAddPlan={handleAddPlan}
          onDeletePlan={handleDeletePlan}
        />
      )}

      {activeRoute === 'subscribers' && (
        <SubscribersScreen
          serviceDivision={serviceDivision}
          subscribers={subscribers}
          collectors={collectors}
          onNavigate={handleNavigate}
          onOpenAddSubscriber={() => setShowAddSubscriberModal(true)}
          onOpenBulkImport={() => setShowBulkImportModal(true)}
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
          onStartRechargeForSubscriber={handleStartRechargeForSubscriber}
          onSendSingleReminder={handleSendSingleReminder}
          onToggleSuspendSubscriber={handleToggleSuspendSubscriber}
        />
      )}

      {activeRoute === 'collections-and-billing' && (
        <CollectionsBillingScreen
          serviceDivision={serviceDivision}
          transactions={transactions}
          onNavigate={handleNavigate}
          onOpenAddPayment={() => {
            setPaymentPreselectedSubId(null);
            setShowAddPaymentModal(true);
          }}
          onOpenBulkPaymentImport={() => setShowBulkPaymentModal(true)}
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
          onNotify={notify}
        />
      )}

      {activeRoute === 'complaints-and-tickets' && (
        <ComplaintsTicketsScreen
          serviceDivision={serviceDivision}
          tickets={tickets}
          subscribers={subscribers}
          onNavigate={handleNavigate}
          onUpdateTicketStatus={handleUpdateTicketStatus}
          onCreateTicket={handleCreateTicket}
          onSendTicketWhatsApp={(tkt) =>
            notify(
              `Sent WhatsApp status update for ${tkt.id} to ${tkt.subscriberName} (${tkt.phone}).`,
              'success'
            )
          }
          onOpenSubscriberDetail={(id) => setDetailSubscriberId(id)}
        />
      )}

      {activeRoute === 'reports-and-commission' && (
        <ReportsCommissionScreen
          serviceDivision={serviceDivision}
          plans={plans}
          recoveredTodayAmount={recoveredTodayAmount}
          waSentCount={waSentCount}
          onNavigate={handleNavigate}
          onNotify={notify}
        />
      )}

      {activeRoute === 'olt-and-fiber-health' && (
        <OltHealthScreen
          serviceDivision={serviceDivision}
          oltNodes={oltNodes}
          ponPorts={ponPorts}
          rfNodes={rfNodes}
          subscribers={subscribers}
          onNavigate={handleNavigate}
          onToggleSuspendSubscriber={handleToggleSuspendSubscriber}
          onNotify={notify}
        />
      )}

      {/* Modals */}
      {showSupportModal && <SupportNocModal onClose={() => setShowSupportModal(false)} />}

      {showAddSubscriberModal && (
        <AddSubscriberModal
          defaultDivision={serviceDivision}
          plans={plans}
          areas={areas}
          collectors={collectors}
          onClose={() => setShowAddSubscriberModal(false)}
          onAddSubscriber={handleAddSubscriber}
        />
      )}

      {showBulkImportModal && (
        <BulkExcelImportModal
          defaultDivision={serviceDivision}
          plans={plans}
          areas={areas}
          collectors={collectors}
          onClose={() => setShowBulkImportModal(false)}
          onImportSubscribers={handleBulkImportSubscribers}
        />
      )}

      {showAddPaymentModal && (
        <AddPaymentModal
          subscribers={subscribers}
          collectors={collectors}
          defaultDivision={serviceDivision}
          preselectedSubscriberId={paymentPreselectedSubId}
          onClose={() => {
            setShowAddPaymentModal(false);
            setPaymentPreselectedSubId(null);
          }}
          onSubmitPayment={handleRecordPayment}
        />
      )}

      {showBulkPaymentModal && (
        <BulkPaymentExcelImportModal
          subscribers={subscribers}
          collectors={collectors}
          onClose={() => setShowBulkPaymentModal(false)}
          onImportPayments={handleBulkImportPayments}
        />
      )}

      {detailSubscriber && (
        <SubscriberDetailModal
          subscriber={detailSubscriber}
          rechargeHistory={rechargeHistory.filter(
            (r) => r.subscriberId === detailSubscriber.id
          )}
          paymentHistory={transactions.filter(
            (t) => t.subscriberId === detailSubscriber.id
          )}
          onClose={() => setDetailSubscriberId(null)}
          onSendReminder={handleSendSingleReminder}
          onRecordRecovery={handleSimulatePaymentRecovery}
          onOpenPaymentEntry={(id) => {
            setPaymentPreselectedSubId(id);
            setShowAddPaymentModal(true);
          }}
          onStartRecharge={handleStartRechargeForSubscriber}
          onToggleSuspend={handleToggleSuspendSubscriber}
        />
      )}

      {showNewTemplateModal && (
        <CreateTemplateModal
          onClose={() => setShowNewTemplateModal(false)}
          onCreateTemplate={handleCreateTemplate}
        />
      )}

      {showAnalyticsModal && (
        <DeliveryAnalyticsModal
          waSent={waSentCount}
          smsSent={smsSentCount}
          recoveredAmount={recoveredTodayAmount}
          onClose={() => setShowAnalyticsModal(false)}
        />
      )}

      {showGatewayModal && (
        <GatewaySettingsModal
          onClose={() => setShowGatewayModal(false)}
          onSave={() =>
            notify('WhatsApp Cloud API & Jio DLT PRSTTM routing preferences saved.', 'success')
          }
        />
      )}

      {/* Non-blocking Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md bg-[#00263f] text-white px-4 py-3 rounded-xl shadow-xl border border-white/10 flex items-start gap-2.5">
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#6ffbbe] shrink-0 mt-0.5" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#ff8928] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#a3cbf2] shrink-0 mt-0.5" />
          )}
          <span className="text-[12.5px] leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white ml-2 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </LayoutShell>
  );
}
