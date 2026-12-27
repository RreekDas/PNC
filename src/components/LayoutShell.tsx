import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  Users,
  Receipt,
  Ticket,
  BarChart3,
  Router,
  MessageSquareText,
  Search,
  Headset,
  Bell,
  Menu,
  X,
  CheckCheck,
  ArrowUpRight,
  Tv,
  Wifi,
  Layers,
} from 'lucide-react';
import { NavRoute, PortalNotification, ServiceDivision, Subscriber } from '../types/portal';
import { OPERATOR_AVATAR_URL, PARTNER_LOGO_URL } from '../data/mockPortalData';

interface LayoutShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  serviceDivision: ServiceDivision;
  onChangeServiceDivision: (division: ServiceDivision) => void;
  openTicketsCount: number;
  subscribers: Subscriber[];
  notifications: PortalNotification[];
  onMarkAllRead: () => void;
  onOpenSupport: () => void;
  onSelectSubscriberFromSearch: (subscriberId: string) => void;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeRoute,
  onNavigate,
  serviceDivision,
  onChangeServiceDivision,
  openTicketsCount,
  subscribers,
  notifications,
  onMarkAllRead,
  onOpenSupport,
  onSelectSubscriberFromSearch,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const notifWrapperRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  // Ctrl+K / Cmd+K search focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Outside click handlers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifWrapperRef.current && !notifWrapperRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return subscribers
      .filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          (s.bengaliName && s.bengaliName.includes(q)) ||
          s.phone.toLowerCase().includes(q) ||
          s.oltPort.toLowerCase().includes(q) ||
          s.macAddress.toLowerCase().includes(q) ||
          (s.stbNumber && s.stbNumber.toLowerCase().includes(q)) ||
          (s.vcNumber && s.vcNumber.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, subscribers]);

  const navItems: {
    route: NavRoute;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      route: 'cable-tv-dashboard',
      label: 'Cable TV Dashboard',
      icon: <Tv className="w-[18px] h-[18px]" />,
    },
    {
      route: 'broadband-dashboard',
      label: 'Broadband Dashboard',
      icon: <Wifi className="w-[18px] h-[18px]" />,
    },
    {
      route: 'reminders',
      label: 'Due & WA Reminders',
      icon: <MessageSquareText className="w-[18px] h-[18px]" />,
    },
    {
      route: 'recharge-and-plans',
      label:
        serviceDivision === 'cable_tv'
          ? 'STB Recharge & Packs'
          : serviceDivision === 'broadband'
          ? 'Broadband Recharge'
          : 'Recharge & Plans',
      icon: <Zap className="w-[18px] h-[18px]" />,
    },
    {
      route: 'subscribers',
      label:
        serviceDivision === 'cable_tv'
          ? 'Cable TV Subscribers'
          : serviceDivision === 'broadband'
          ? 'Broadband Subscribers'
          : 'Subscribers',
      icon: <Users className="w-[18px] h-[18px]" />,
    },
    {
      route: 'collections-and-billing',
      label: 'Collections & Billing',
      icon: <Receipt className="w-[18px] h-[18px]" />,
    },
    {
      route: 'complaints-and-tickets',
      label: 'Complaints & Tickets',
      icon: <Ticket className="w-[18px] h-[18px]" />,
      badge: openTicketsCount > 0 ? openTicketsCount : undefined,
    },
    {
      route: 'reports-and-commission',
      label: 'Reports & Commission',
      icon: <BarChart3 className="w-[18px] h-[18px]" />,
    },
    {
      route: 'olt-and-fiber-health',
      label:
        serviceDivision === 'cable_tv'
          ? 'CAS & RF Node Health'
          : serviceDivision === 'broadband'
          ? 'OLT & Fiber Health'
          : 'OLT & RF Node Health',
      icon: <Router className="w-[18px] h-[18px]" />,
    },
  ];

  const handleNavClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30]">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-[#00263f]/40 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white shadow-[0_1px_8px_rgba(0,0,0,0.05)] border-r border-[#e5eeff] z-50 flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col min-h-0 overflow-y-auto">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between gap-2 bg-[#eff4ff] shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {!logoError ? (
                <img
                  src={PARTNER_LOGO_URL}
                  alt="PURUSATTYAMAM NET COM Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-8 w-8 rounded-md object-contain shrink-0 bg-white p-0.5 shadow-xs"
                />
              ) : (
                <div className="h-8 w-8 rounded-md bg-[#00263f] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  PN
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-[14px] font-bold text-[#00263f] leading-tight truncate">
                  PURUSATTYAMAM NET COM
                </span>
                <span className="text-[11px] font-semibold text-[#42474e] truncate">
                  Partner Portal • CATV &amp; ISP
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-[#42474e] hover:text-[#00263f]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cluster Identity */}
          <div className="px-4 py-2 bg-[#e5eeff] border-b border-[#d3e4fe] shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10b981] shrink-0" />
              <span className="text-[11px] text-[#00263f] font-semibold truncate">
                WB-4029 • South Kolkata
              </span>
            </div>
            <p className="font-code-data text-[11.5px] text-[#42474e] mt-0.5 truncate">
              Cluster ID: KOL-S-04
            </p>
          </div>

          {/* 2-Part Service Division Switcher in Sidebar */}
          <div className="px-2.5 pt-2.5 pb-1 shrink-0">
            <span className="px-1.5 text-[10px] font-bold uppercase tracking-wider text-[#42474e] block mb-1.5">
              Service Division (2 Parts)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChangeServiceDivision('cable_tv')}
                className={`px-2 py-2 rounded-lg text-[11.5px] font-bold flex flex-col items-center justify-center gap-1 border transition-colors cursor-pointer ${
                  serviceDivision === 'cable_tv'
                    ? 'bg-[#ff8928] text-white border-[#ff8928] shadow-xs'
                    : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff] hover:bg-[#e5eeff]'
                }`}
              >
                <Tv className="w-4 h-4" />
                <span className="leading-none">1. Cable TV</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeServiceDivision('broadband')}
                className={`px-2 py-2 rounded-lg text-[11.5px] font-bold flex flex-col items-center justify-center gap-1 border transition-colors cursor-pointer ${
                  serviceDivision === 'broadband'
                    ? 'bg-[#0b3c5d] text-white border-[#0b3c5d] shadow-xs'
                    : 'bg-[#eff4ff] text-[#00263f] border-[#dce9ff] hover:bg-[#e5eeff]'
                }`}
              >
                <Wifi className="w-4 h-4" />
                <span className="leading-none">2. Broadband</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => onChangeServiceDivision('all')}
              className={`w-full mt-1.5 py-1 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                serviceDivision === 'all'
                  ? 'bg-[#00263f] text-white'
                  : 'bg-[#f8f9ff] text-[#42474e] hover:bg-[#eff4ff] hover:text-[#00263f]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Combined View (All Services)</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-2 flex flex-col gap-1" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0b3c5d] text-white font-semibold shadow-xs'
                      : 'text-[#42474e] hover:bg-[#eff4ff] hover:text-[#00263f] font-medium'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="text-[13px] whitespace-nowrap truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-auto font-code-data text-[11px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? 'bg-[#ff8928] text-white'
                          : 'bg-[#ffdad6] text-[#93000a]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Direct Billing Status Card (No Wallet) */}
        <div className="p-3.5 bg-[#eff4ff] m-2.5 rounded-xl border border-[#dce9ff] shrink-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-[#00263f]">Direct Billing Mode</span>
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
          </div>
          <p className="text-[11px] font-medium text-[#42474e] leading-snug">
            Collector Cash &amp; UPI receipts settle directly to your LCO bank &amp; cash ledger.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Fixed Double-Tier Header */}
        <header className="fixed top-0 left-0 lg:left-64 right-0 z-30 bg-white shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-[#e5eeff]">
          {/* Top Navy NOC Utility Bar */}
          <div className="h-9 px-4 bg-[#00263f] text-white flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
              <span className="flex items-center gap-1.5 text-[#6ffbbe] font-medium shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                18 OLT &amp; 6 CATV RF Nodes Online
              </span>
              <span className="hidden sm:inline text-[#7fa7cd]">•</span>
              <span className="hidden sm:inline text-[#cee5ff]">
                Latency: <span className="font-code-data text-white">4.2ms</span>
              </span>
              <span className="hidden md:inline text-[#7fa7cd]">•</span>
              <span className="hidden md:inline text-[#cee5ff]">
                CAS Headend: <span className="font-code-data text-white">99.98%</span>
              </span>
            </div>
            <div className="font-code-data text-[#dce9ff] whitespace-nowrap shrink-0">
              LCO NOC: +91 9933066486
            </div>
          </div>

          {/* Primary Action & Search Bar */}
          <div className="h-16 px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 max-w-xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg text-[#00263f] hover:bg-[#eff4ff]"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Global Search */}
              <div ref={searchWrapperRef} className="relative flex-1">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-[#42474e] absolute left-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search ID (SUB-98214 / CATV-51024), Mobile, MAC or STB No..."
                    className="w-full pl-9 pr-16 py-2 bg-[#eff4ff] text-[#0b1c30] placeholder:text-[#72777e] text-[13px] rounded-lg border border-transparent focus:border-[#0b3c5d] focus:bg-white focus:outline-none transition-colors"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 px-1.5 py-0.5 text-[11px] text-[#42474e] hover:text-[#00263f]"
                    >
                      Clear
                    </button>
                  ) : (
                    <span className="hidden sm:inline-block absolute right-2 px-1.5 py-0.5 bg-[#dce9ff] text-[#00263f] font-code-data text-[10.5px] font-semibold rounded">
                      Ctrl+K
                    </span>
                  )}
                </div>

                {/* Live Search Dropdown */}
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-lg border border-[#d3e4fe] overflow-hidden z-50">
                    {searchResults.length > 0 ? (
                      <div className="divide-y divide-[#eff4ff]">
                        {searchResults.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              onSelectSubscriberFromSearch(sub.id);
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-[#eff4ff] text-left transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                    sub.serviceType === 'cable_tv'
                                      ? 'bg-[#ffdcc6] text-[#642f00]'
                                      : 'bg-[#dce9ff] text-[#00263f]'
                                  }`}
                                >
                                  {sub.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'}
                                </span>
                                <span className="text-[13px] font-semibold text-[#00263f] truncate">
                                  {sub.name}
                                </span>
                                <span className="font-code-data text-[11px] text-[#42474e]">
                                  {sub.id}
                                </span>
                              </div>
                              <div className="font-code-data text-[11px] text-[#42474e] mt-0.5">
                                {sub.phone} •{' '}
                                {sub.serviceType === 'cable_tv' && sub.stbNumber
                                  ? `${sub.stbNumber} (${sub.oltPort})`
                                  : sub.oltPort}{' '}
                                • {sub.planName}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 ml-3">
                              {sub.dueAmount > 0 ? (
                                <span className="font-code-data text-[12px] font-bold text-[#964900]">
                                  Due ₹{sub.dueAmount.toFixed(2)}
                                </span>
                              ) : (
                                <span className="font-code-data text-[12px] font-semibold text-[#10b981]">
                                  Active
                                </span>
                              )}
                              <ArrowUpRight className="w-4 h-4 text-[#0b3c5d]" />
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-4 py-4 text-[13px] text-[#42474e]">
                        No Cable TV or Broadband subscriber matching &ldquo;{searchQuery}&rdquo;.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Controls: Support + Notifications + Profile (No Wallet) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:flex items-center gap-2 bg-[#eff4ff] px-3 py-1.5 rounded-lg border border-[#dce9ff]">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <span className="text-[11.5px] font-semibold text-[#00263f] whitespace-nowrap">
                  Direct UPI &amp; Collector Cash
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenSupport}
                title="24x7 NOC & LCO Support Desk"
                className="hidden sm:flex p-2 text-[#42474e] hover:text-[#00263f] hover:bg-[#eff4ff] rounded-lg transition-colors cursor-pointer"
              >
                <Headset className="w-5 h-5" />
              </button>

              <div ref={notifWrapperRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  title="Notifications"
                  className="p-2 text-[#42474e] hover:text-[#00263f] hover:bg-[#eff4ff] rounded-lg transition-colors relative cursor-pointer"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#ff8928] text-white font-code-data text-[10px] flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-[#d3e4fe] overflow-hidden z-50">
                    <div className="px-3.5 py-2.5 bg-[#eff4ff] flex items-center justify-between border-b border-[#dce9ff]">
                      <span className="text-[12.5px] font-bold text-[#00263f]">
                        Live Cluster Alerts ({unreadCount} unread)
                      </span>
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-[11px] font-semibold text-[#0b3c5d] hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    </div>
                    <div className="divide-y divide-[#eff4ff] max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onNavigate(n.route);
                            setNotifOpen(false);
                          }}
                          className={`w-full px-3.5 py-2.5 text-left hover:bg-[#f8f9ff] transition-colors ${
                            n.unread ? 'bg-[#eff4ff]/50' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-[#00263f]">
                              {n.title}
                            </span>
                            <span className="font-code-data text-[10.5px] text-[#42474e] shrink-0">
                              {n.time}
                            </span>
                          </div>
                          <p className="text-[11.5px] text-[#42474e] mt-0.5 leading-snug">
                            {n.detail}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden md:flex items-center gap-2.5 pl-2 border-l border-[#e5eeff]">
                {!avatarError ? (
                  <img
                    src={OPERATOR_AVATAR_URL}
                    alt="Rajesh Sharma"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#d3e4fe]"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#0b3c5d] text-white flex items-center justify-center text-xs font-bold">
                    RS
                  </div>
                )}
                <div className="flex flex-col text-left">
                  <span className="text-[12.5px] text-[#0b1c30] font-semibold leading-tight whitespace-nowrap">
                    Rajesh Sharma
                  </span>
                  <span className="text-[11px] text-[#10b981] font-medium flex items-center gap-1 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                    Online / Shift Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Viewport with Persistent 2-Part Service Division Switcher Bar */}
        <main className="w-full pt-[108px] px-4 md:px-6 pb-8 flex-1">
          {/* Two-Part Service Switcher Banner */}
          <div className="mb-5 bg-white rounded-xl p-2.5 border border-[#dce9ff] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 px-1.5">
              <span className="text-[12px] font-bold text-[#00263f]">
                Service Division:
              </span>
              <span className="text-[11.5px] text-[#42474e]">
                {serviceDivision === 'cable_tv'
                  ? '1. Cable TV & STB Operations'
                  : serviceDivision === 'broadband'
                  ? '2. Broadband Service & OLT'
                  : 'Both Cable TV & Broadband Combined'}
              </span>
            </div>

            <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onChangeServiceDivision('all')}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  serviceDivision === 'all'
                    ? 'bg-[#00263f] text-white shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Services</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeServiceDivision('cable_tv')}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  serviceDivision === 'cable_tv'
                    ? 'bg-[#ff8928] text-white shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>1. Cable TV</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeServiceDivision('broadband')}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  serviceDivision === 'broadband'
                    ? 'bg-[#0b3c5d] text-white shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" />
                <span>2. Broadband Service</span>
              </button>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
};
