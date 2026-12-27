import React, { useState } from 'react';
import {
  Router,
  Activity,
  Thermometer,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Power,
  Tv,
  Wifi,
} from 'lucide-react';
import {
  CableRfNode,
  NavRoute,
  OltNode,
  PonPort,
  ServiceDivision,
  Subscriber,
} from '../../types/portal';

interface OltHealthScreenProps {
  serviceDivision: ServiceDivision;
  oltNodes: OltNode[];
  ponPorts: PonPort[];
  rfNodes: CableRfNode[];
  subscribers: Subscriber[];
  onNavigate: (route: NavRoute) => void;
  onToggleSuspendSubscriber: (subscriberId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const OltHealthScreen: React.FC<OltHealthScreenProps> = ({
  serviceDivision,
  oltNodes,
  ponPorts,
  rfNodes,
  subscribers,
  onNavigate,
  onToggleSuspendSubscriber,
  onNotify,
}) => {
  const [selectedPortId, setSelectedPortId] = useState<string>(ponPorts[6]?.portId || 'OLT-04-P07');
  const [selectedRfNodeId, setSelectedRfNodeId] = useState<string>(rfNodes[4]?.nodeId || 'RF-NODE-05');
  const [scanningId, setScanningId] = useState<string | null>(null);

  const showCableSection = serviceDivision === 'all' || serviceDivision === 'cable_tv';
  const showBroadbandSection = serviceDivision === 'all' || serviceDivision === 'broadband';

  const portSubscribers = subscribers.filter(
    (s) => s.serviceType === 'broadband' && s.oltPort === selectedPortId
  );

  const rfSubscribers = subscribers.filter(
    (s) => s.serviceType === 'cable_tv' && s.oltPort === selectedRfNodeId
  );

  const handleDiagnosticSweep = (targetId: string, label: string) => {
    setScanningId(targetId);
    setTimeout(() => {
      setScanningId(null);
      onNotify(`${label} completed on ${targetId}. Telemetry refreshed.`, 'success');
    }, 600);
  };

  return (
    <div className="flex flex-col w-full gap-6">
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
            <span className="text-[#00263f] font-semibold">
              {serviceDivision === 'cable_tv'
                ? 'CAS & RF Node Health'
                : serviceDivision === 'broadband'
                ? 'OLT & Fiber Health'
                : 'OLT & RF Node Health'}
            </span>
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold text-[#00263f] tracking-tight">
            {serviceDivision === 'cable_tv'
              ? 'Cable TV Headend CAS & RF Node Monitor (Cable TV Infrastructure)'
              : serviceDivision === 'broadband'
              ? 'Fiber OLT & Optical Signal Monitor (Broadband Infrastructure)'
              : 'Network Infrastructure (1. Cable TV RF/CAS & 2. Broadband OLT)'}
          </h1>
          <p className="text-[12.5px] text-[#42474e]">
            Live Headend QAM/CAS health for Cable TV STBs and GPON OLT optical telemetry for
            Broadband ONUs across Cluster KOL-S-04.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            handleDiagnosticSweep(
              serviceDivision === 'cable_tv' ? selectedRfNodeId : selectedPortId,
              serviceDivision === 'cable_tv' ? 'RF / CAS Sweep' : 'Optical OTDR Sweep'
            )
          }
          className="px-4 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[13px] font-semibold rounded-lg shadow-xs flex items-center gap-1.5 self-start xl:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${scanningId ? 'animate-spin' : ''}`} />
          <span>
            {serviceDivision === 'cable_tv'
              ? `Sync CAS & RF (${selectedRfNodeId})`
              : `Run Optical Sweep (${selectedPortId})`}
          </span>
        </button>
      </div>

      {/* PART 1: CABLE TV HEADEND CAS & RF NODES */}
      {showCableSection && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <Tv className="w-4 h-4" />
            </div>
            <h2 className="text-[17px] font-bold text-[#00263f]">
              1. Cable TV Headend CAS &amp; Coax/FTTB RF Nodes
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden">
              <div className="p-4 border-b border-[#eff4ff] flex items-center justify-between">
                <div>
                  <h3 className="text-[15.5px] font-bold text-[#00263f]">
                    CATV RF Node &amp; QAM Signal Matrix
                  </h3>
                  <p className="text-[12px] text-[#42474e]">
                    Target RF Signal: 65–75 dBµV | Target MER: &gt;34 dB. Click a node to inspect
                    STBs.
                  </p>
                </div>
                <span className="font-code-data text-[11px] font-bold bg-[#6ffbbe] text-[#002a1a] px-2 py-0.5 rounded">
                  420 QAM Channels
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase">
                      <th className="py-2.5 px-3">RF Node</th>
                      <th className="py-2.5 px-3">Zone</th>
                      <th className="py-2.5 px-3 text-right">STBs</th>
                      <th className="py-2.5 px-3 text-right">RF Level</th>
                      <th className="py-2.5 px-3 text-center">CAS Health</th>
                    </tr>
                  </thead>
                  <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
                    {rfNodes.map((node) => {
                      const active = node.nodeId === selectedRfNodeId;
                      return (
                        <tr
                          key={node.nodeId}
                          onClick={() => setSelectedRfNodeId(node.nodeId)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#ffdcc6]/40' : 'hover:bg-[#eff4ff]/60'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-code-data font-bold text-[#00263f]">
                            {node.nodeId}
                          </td>
                          <td className="py-2.5 px-3 font-medium">{node.area}</td>
                          <td className="py-2.5 px-3 text-right font-code-data">
                            {node.activeStbs}/{node.maxCapacity}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-code-data font-bold ${
                              node.rfLevelDbUv < 58 ? 'text-[#ba1a1a]' : 'text-[#10b981]'
                            }`}
                          >
                            {node.rfLevelDbUv.toFixed(1)} dBµV
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {node.status === 'optimal' ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10b981]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> {node.casStatus}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ba1a1a]">
                                <AlertTriangle className="w-3.5 h-3.5" /> Low RF
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
                <div>
                  <span className="font-code-data text-[11px] font-bold text-[#ff8928]">
                    {selectedRfNodeId}
                  </span>
                  <h3 className="text-[15.5px] font-bold text-[#00263f]">
                    Linked Cable TV STBs ({rfSubscribers.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDiagnosticSweep(selectedRfNodeId, 'CAS Re-Hit Broadcast')}
                  className="px-2.5 py-1 bg-[#ffdcc6] hover:bg-[#ff8928] hover:text-white text-[#642f00] text-[11.5px] font-semibold rounded cursor-pointer transition-colors"
                >
                  Send CAS Re-Hit
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {rfSubscribers.length === 0 ? (
                  <p className="text-[12.5px] text-[#42474e] py-4">
                    No highlighted STBs assigned to this RF node in sample view.
                  </p>
                ) : (
                  rfSubscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 bg-[#eff4ff] rounded-lg flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#00263f] text-[13px] truncate">
                            {sub.name}
                          </span>
                          <span className="font-code-data text-[11px] text-[#42474e]">{sub.id}</span>
                        </div>
                        <div className="font-code-data text-[11px] text-[#42474e] mt-0.5">
                          {sub.stbNumber} • RF:{' '}
                          <b
                            className={
                              (sub.rfSignalDbUv || 68) < 58 ? 'text-[#ba1a1a]' : 'text-[#10b981]'
                            }
                          >
                            {(sub.rfSignalDbUv || 68).toFixed(1)} dBµV
                          </b>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleSuspendSubscriber(sub.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                          sub.status === 'suspended'
                            ? 'bg-[#6ffbbe] text-[#002a1a]'
                            : 'bg-white text-[#ba1a1a] border border-[#ffdad6] hover:bg-[#ffdad6]'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{sub.status === 'suspended' ? 'Activate STB' : 'E-16 Cut'}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PART 2: BROADBAND OLT & FIBER PON MATRIX */}
      {showBroadbandSection && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#dce9ff] text-[#00263f] flex items-center justify-center">
              <Wifi className="w-4 h-4" />
            </div>
            <h2 className="text-[17px] font-bold text-[#00263f]">
              2. Broadband GPON OLT Chassis &amp; Optical PON Matrix
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {oltNodes.map((node) => (
              <div
                key={node.id}
                className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        node.status === 'online'
                          ? 'bg-[#eff4ff] text-[#0b3c5d]'
                          : 'bg-[#ffdcc6] text-[#964900]'
                      }`}
                    >
                      <Router className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-code-data text-[11px] font-bold text-[#42474e]">
                        {node.id} • {node.location}
                      </span>
                      <h3 className="text-[15px] font-bold text-[#00263f]">{node.name}</h3>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                      node.status === 'online'
                        ? 'bg-[#6ffbbe] text-[#002a1a]'
                        : 'bg-[#ffdcc6] text-[#642f00]'
                    }`}
                  >
                    {node.status === 'online' ? 'Online' : 'High Attenuation'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-[#eff4ff] p-2.5 rounded-lg text-center">
                  <div>
                    <span className="text-[10px] text-[#42474e] block">Active ONUs</span>
                    <span className="font-code-data text-[13px] font-bold text-[#00263f]">
                      {node.activeOnus}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#42474e] block">Latency</span>
                    <span className="font-code-data text-[13px] font-bold text-[#10b981]">
                      {node.latencyMs}ms
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#42474e] block flex items-center justify-center gap-0.5">
                      <Thermometer className="w-3 h-3" /> Temp
                    </span>
                    <span
                      className={`font-code-data text-[13px] font-bold ${
                        node.tempC > 46 ? 'text-[#ff8928]' : 'text-[#00263f]'
                      }`}
                    >
                      {node.tempC}°C
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white rounded-xl shadow-xs border border-[#e5eeff] overflow-hidden">
              <div className="p-4 border-b border-[#eff4ff] flex items-center justify-between">
                <div>
                  <h3 className="text-[15.5px] font-bold text-[#00263f]">
                    OLT-04 (Jadavpur Primary) — PON Port Optical Matrix
                  </h3>
                  <p className="text-[12px] text-[#42474e]">
                    Click any PON port to inspect linked Broadband ONUs and optical Rx health.
                  </p>
                </div>
                <Activity className="w-5 h-5 text-[#10b981]" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#eff4ff] text-[#00263f] text-[11px] font-bold uppercase">
                      <th className="py-2.5 px-3">PON Port</th>
                      <th className="py-2.5 px-3">Coverage Area</th>
                      <th className="py-2.5 px-3 text-right">ONUs</th>
                      <th className="py-2.5 px-3 text-right">Avg Rx</th>
                      <th className="py-2.5 px-3 text-center">Health</th>
                    </tr>
                  </thead>
                  <tbody className="text-[12.5px] divide-y divide-[#eff4ff]">
                    {ponPorts.map((port) => {
                      const active = port.portId === selectedPortId;
                      return (
                        <tr
                          key={port.portId}
                          onClick={() => setSelectedPortId(port.portId)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#dce9ff]' : 'hover:bg-[#eff4ff]/60'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-code-data font-bold text-[#00263f]">
                            {port.portId}
                          </td>
                          <td className="py-2.5 px-3 font-medium">{port.area}</td>
                          <td className="py-2.5 px-3 text-right font-code-data">
                            {port.activeOnus}/{port.maxOnus}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-code-data font-bold ${
                              port.avgRxDbm < -24 ? 'text-[#ba1a1a]' : 'text-[#10b981]'
                            }`}
                          >
                            {port.avgRxDbm.toFixed(1)} dBm
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {port.status === 'optimal' ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10b981]">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Optimal
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ba1a1a]">
                                <AlertTriangle className="w-3.5 h-3.5" /> {port.losCount} LOS
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#eff4ff]">
                <div>
                  <span className="font-code-data text-[11px] font-bold text-[#ff8928]">
                    {selectedPortId}
                  </span>
                  <h3 className="text-[15.5px] font-bold text-[#00263f]">
                    Linked Broadband ONUs ({portSubscribers.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDiagnosticSweep(selectedPortId, 'ONU Ping')}
                  className="px-2.5 py-1 bg-[#eff4ff] hover:bg-[#dce9ff] text-[#00263f] text-[11.5px] font-semibold rounded cursor-pointer"
                >
                  Ping ONUs
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {portSubscribers.length === 0 ? (
                  <p className="text-[12.5px] text-[#42474e] py-4">
                    No highlighted ONUs assigned to this port in sample view.
                  </p>
                ) : (
                  portSubscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 bg-[#eff4ff] rounded-lg flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#00263f] text-[13px] truncate">
                            {sub.name}
                          </span>
                          <span className="font-code-data text-[11px] text-[#42474e]">{sub.id}</span>
                        </div>
                        <div className="font-code-data text-[11px] text-[#42474e] mt-0.5">
                          MAC: {sub.macAddress} • Rx:{' '}
                          <b
                            className={
                              sub.onuPowerDbm < -25 ? 'text-[#ba1a1a]' : 'text-[#10b981]'
                            }
                          >
                            {sub.onuPowerDbm.toFixed(1)} dBm
                          </b>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleSuspendSubscriber(sub.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                          sub.status === 'suspended'
                            ? 'bg-[#6ffbbe] text-[#002a1a]'
                            : 'bg-white text-[#ba1a1a] border border-[#ffdad6] hover:bg-[#ffdad6]'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{sub.status === 'suspended' ? 'Restore' : 'Suspend'}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
