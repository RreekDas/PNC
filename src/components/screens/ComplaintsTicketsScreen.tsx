import React, { useMemo, useState } from 'react';
import {
  Ticket,
  PlusCircle,
  Clock,
  CheckCircle2,
  Wrench,
  Send,
  AlertTriangle,
} from 'lucide-react';
import {
  NavRoute,
  ServiceDivision,
  Subscriber,
  SupportTicket,
} from '../../types/portal';

interface ComplaintsTicketsScreenProps {
  serviceDivision: ServiceDivision;
  tickets: SupportTicket[];
  subscribers: Subscriber[];
  onNavigate: (route: NavRoute) => void;
  onUpdateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  onCreateTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'slaRemaining'>) => void;
  onSendTicketWhatsApp: (ticket: SupportTicket) => void;
  onOpenSubscriberDetail: (subscriberId: string) => void;
}

export const ComplaintsTicketsScreen: React.FC<ComplaintsTicketsScreenProps> = ({
  serviceDivision,
  tickets,
  subscribers,
  onNavigate,
  onUpdateTicketStatus,
  onCreateTicket,
  onSendTicketWhatsApp,
  onOpenSubscriberDetail,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | SupportTicket['status']>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const scopedSubscribers = useMemo(() => {
    if (serviceDivision === 'all') return subscribers;
    return subscribers.filter((s) => s.serviceType === serviceDivision);
  }, [subscribers, serviceDivision]);

  const scopedTickets = useMemo(() => {
    if (serviceDivision === 'all') return tickets;
    return tickets.filter((t) => t.serviceType === serviceDivision);
  }, [tickets, serviceDivision]);

  const [newSubId, setNewSubId] = useState(scopedSubscribers[0]?.id || subscribers[0]?.id);
  const [newCategory, setNewCategory] = useState<SupportTicket['category']>(
    serviceDivision === 'cable_tv' ? 'E-16 / No Signal' : 'Red LOS'
  );
  const [newPriority, setNewPriority] = useState<SupportTicket['priority']>('High');
  const [newTech, setNewTech] = useState('Bikramjit Das (Field Tech)');
  const [newNotes, setNewNotes] = useState('');

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return scopedTickets;
    return scopedTickets.filter((t) => t.status === statusFilter);
  }, [scopedTickets, statusFilter]);

  const counts = useMemo(
    () => ({
      open: scopedTickets.filter((t) => t.status === 'Open').length,
      inProgress: scopedTickets.filter((t) => t.status === 'In Progress').length,
      resolved: scopedTickets.filter((t) => t.status === 'Resolved').length,
    }),
    [scopedTickets]
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subscribers.find((s) => s.id === newSubId) || scopedSubscribers[0] || subscribers[0];
    onCreateTicket({
      serviceType: sub.serviceType,
      subscriberId: sub.id,
      subscriberName: sub.name,
      phone: sub.phone,
      oltPort: sub.oltPort,
      category: newCategory,
      priority: newPriority,
      status: 'Open',
      assignedTo: newTech,
      notes: newNotes.trim() || `${newCategory} fault logged for ${sub.zone}.`,
    });
    setNewNotes('');
    setShowCreateModal(false);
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
            <span className="text-[#00263f] font-semibold">Complaints &amp; Tickets</span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            Customer Complaints &amp; Field Technician Desk (Fault Tickets &amp; SLA)
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Dispatch technicians for Cable TV E-16 / RF drops and Broadband Red LOS / Fiber cuts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewSubId(scopedSubscribers[0]?.id || subscribers[0]?.id);
            setNewCategory(serviceDivision === 'cable_tv' ? 'E-16 / No Signal' : 'Red LOS');
            setShowCreateModal(true);
          }}
          className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 self-start xl:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Log New Ticket</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              Open / Unassigned
            </span>
            <span className="font-code-data text-[26px] font-bold text-[#ba1a1a] block mt-0.5">
              {counts.open}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#ffdad6] text-[#93000a] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              Field Tech In Progress
            </span>
            <span className="font-code-data text-[26px] font-bold text-[#ff8928] block mt-0.5">
              {counts.inProgress}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-[#42474e] uppercase">
              Resolved Today
            </span>
            <span className="font-code-data text-[26px] font-bold text-[#10b981] block mt-0.5">
              {counts.resolved}
            </span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#6ffbbe] text-[#002a1a] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar + Ticket List */}
      <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#eff4ff]">
          <div className="inline-flex p-1 bg-[#eff4ff] rounded-lg">
            {(['All', 'Open', 'In Progress', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded text-[12px] transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-[#00263f] font-bold shadow-xs'
                    : 'text-[#42474e] hover:text-[#00263f]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-[12px] text-[#42474e]">
            Showing {filtered.length} of {scopedTickets.length} tickets
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((tkt) => (
            <div
              key={tkt.id}
              className="p-4 bg-[#eff4ff] rounded-xl border border-[#dce9ff] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-code-data text-[12.5px] font-bold text-[#00263f]">
                        {tkt.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          tkt.serviceType === 'cable_tv'
                            ? 'bg-[#ffdcc6] text-[#642f00]'
                            : 'bg-[#dce9ff] text-[#00263f]'
                        }`}
                      >
                        {tkt.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          tkt.priority === 'Critical'
                            ? 'bg-[#ffdad6] text-[#93000a]'
                            : tkt.priority === 'High'
                            ? 'bg-[#ffdcc6] text-[#642f00]'
                            : 'bg-[#d3e4fe] text-[#00263f]'
                        }`}
                      >
                        {tkt.priority} • {tkt.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenSubscriberDetail(tkt.subscriberId)}
                      className="text-left hover:underline cursor-pointer mt-1"
                    >
                      <h3 className="text-[15px] font-bold text-[#00263f]">
                        {tkt.subscriberName}{' '}
                        <span className="font-code-data text-[12px] font-medium text-[#42474e]">
                          ({tkt.subscriberId})
                        </span>
                      </h3>
                    </button>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                      tkt.status === 'Resolved'
                        ? 'bg-[#6ffbbe] text-[#002a1a]'
                        : tkt.status === 'In Progress'
                        ? 'bg-[#ffdcc6] text-[#642f00]'
                        : 'bg-[#ffdad6] text-[#93000a]'
                    }`}
                  >
                    {tkt.status}
                  </span>
                </div>

                <p className="text-[12.5px] text-[#0b1c30] mt-2 leading-relaxed">{tkt.notes}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#42474e] font-code-data">
                  <span>Node/Port: {tkt.oltPort}</span>
                  <span>Tech: {tkt.assignedTo}</span>
                  <span className="flex items-center gap-1 text-[#00263f] font-semibold">
                    <Clock className="w-3 h-3" /> {tkt.slaRemaining}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#d3e4fe] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {tkt.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => onUpdateTicketStatus(tkt.id, 'In Progress')}
                      className="px-2.5 py-1 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[11.5px] font-semibold rounded cursor-pointer"
                    >
                      Dispatch Tech
                    </button>
                  )}
                  {tkt.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onUpdateTicketStatus(tkt.id, 'Resolved')}
                      className="px-2.5 py-1 bg-[#10b981] hover:bg-[#059669] text-white text-[11.5px] font-semibold rounded cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                  {tkt.status === 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onUpdateTicketStatus(tkt.id, 'Open')}
                      className="px-2.5 py-1 bg-white text-[#00263f] text-[11.5px] font-semibold rounded border border-[#c2c7ce] cursor-pointer"
                    >
                      Reopen
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSendTicketWhatsApp(tkt)}
                  className="px-2.5 py-1 bg-white hover:bg-[#dce9ff] text-[#00263f] text-[11.5px] font-semibold rounded border border-[#d3e4fe] flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3 text-[#10b981]" />
                  <span>WA Update</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-[#00263f]/50 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-[#dce9ff] flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#ff8928]" />
                <h3 className="text-[16px] font-bold text-[#00263f]">Log New NOC Fault Ticket</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[12px] text-[#42474e] hover:text-[#00263f] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">Subscriber</label>
              <select
                value={newSubId}
                onChange={(e) => setNewSubId(e.target.value)}
                className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
              >
                {subscribers.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.serviceType === 'cable_tv' ? 'Cable TV' : 'Broadband'}] {s.id} — {s.name} (
                    {s.oltPort})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-[#00263f]">Fault Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as SupportTicket['category'])}
                  className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
                >
                  <optgroup label="Cable TV Faults">
                    <option value="E-16 / No Signal">E-16 / No Signal</option>
                    <option value="Channel Scrambled">Channel Scrambled</option>
                    <option value="STB / Remote Fault">STB / Remote Fault</option>
                    <option value="Coax Cable Cut">Coax Cable Cut</option>
                  </optgroup>
                  <optgroup label="Broadband Faults">
                    <option value="Red LOS">Red LOS</option>
                    <option value="Fiber Cut">Fiber Cut</option>
                    <option value="Slow Speed">Slow Speed</option>
                    <option value="Router Config">Router Config</option>
                  </optgroup>
                  <option value="Billing Dispute">Billing Dispute</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-[#00263f]">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as SupportTicket['priority'])}
                  className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Normal">Normal</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">Assign Technician</label>
              <select
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[13px] border border-[#dce9ff]"
              >
                <option value="Bikramjit Das (Field Tech)">Bikramjit Das (Field Tech)</option>
                <option value="Tapan Mondal (CATV Tech)">Tapan Mondal (CATV Tech)</option>
                <option value="Suman Roy (NOC L2)">Suman Roy (NOC L2)</option>
                <option value="Rajesh Sharma">Rajesh Sharma</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-[#00263f]">Fault Notes</label>
              <textarea
                rows={3}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Describe optical/RF reading, STB E-16 error, or pole location..."
                className="px-3 py-2 bg-[#eff4ff] rounded-lg text-[12.5px] border border-[#dce9ff]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#ff8928] hover:bg-[#964900] text-white text-[13px] font-bold rounded-lg cursor-pointer"
            >
              Create Ticket &amp; Alert Field Team
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
