import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  X,
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  Tv,
  Wifi,
  MapPin,
  UserCheck,
} from 'lucide-react';
import {
  BroadbandPlan,
  Collector,
  ServiceCategory,
  ServiceDivision,
} from '../../types/portal';

export interface BulkImportRowInput {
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
}

interface ParsedPreviewRow {
  rowNum: number;
  name: string;
  phone: string;
  zone: string;
  collectorName: string;
  address: string;
  oltPort: string;
  stbNumber: string;
  vcNumber: string;
  planId: string;
  dueAmount: number;
  valid: boolean;
  errorReason?: string;
}

interface BulkExcelImportModalProps {
  defaultDivision: ServiceDivision;
  plans: BroadbandPlan[];
  areas: string[];
  collectors: Collector[];
  onClose: () => void;
  onImportSubscribers: (rows: BulkImportRowInput[]) => void;
}

const normalizeHeader = (key: string) =>
  key.toLowerCase().replace(/[^a-z0-9]/g, '');

export const BulkExcelImportModal: React.FC<BulkExcelImportModalProps> = ({
  defaultDivision,
  plans,
  areas,
  collectors,
  onClose,
  onImportSubscribers,
}) => {
  const [serviceType, setServiceType] = useState<ServiceCategory>(
    defaultDivision === 'broadband' ? 'broadband' : 'cable_tv'
  );
  const [defaultArea, setDefaultArea] = useState<string>(areas[0] || 'Jadavpur');
  const [defaultCollector, setDefaultCollector] = useState<string>(
    collectors[0]?.name || 'Subrata Mondal'
  );
  const [overrideAreaAndCollector, setOverrideAreaAndCollector] = useState<boolean>(false);
  const servicePlans = useMemo(
    () => plans.filter((p) => p.serviceType === serviceType),
    [plans, serviceType]
  );
  const [defaultPlanId, setDefaultPlanId] = useState<string>(
    servicePlans[0]?.id || ''
  );
  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedPreviewRow[]>([]);
  const [parseError, setParseError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDefaultPlanId = servicePlans.some((p) => p.id === defaultPlanId)
    ? defaultPlanId
    : servicePlans[0]?.id || '';

  const handleDownloadSampleExcel = () => {
    const isCable = serviceType === 'cable_tv';
    const sampleRows = isCable
      ? [
          {
            Name: 'Subhendu Chakraborty',
            Phone: '+91 98301 55210',
            Area: defaultArea,
            Collector: defaultCollector,
            STB_Number: 'STB-44920111',
            VC_Number: 'VC-91060111',
            RF_Node: 'RF-NODE-02',
            Plan_Name: servicePlans[1]?.name || servicePlans[0]?.name || 'Standard STB Pack',
            Due_Amount: 0,
            Address: `14/A Main Road, ${defaultArea}`,
          },
          {
            Name: 'Mitali Chatterjee',
            Phone: '+91 98312 66402',
            Area: areas[1] || defaultArea,
            Collector: collectors[1]?.name || defaultCollector,
            STB_Number: 'STB-44920112',
            VC_Number: 'VC-91060112',
            RF_Node: 'RF-NODE-03',
            Plan_Name: servicePlans[0]?.name || 'Standard STB Pack',
            Due_Amount: 318.6,
            Address: `88B Station Lane, ${areas[1] || defaultArea}`,
          },
          {
            Name: 'Pradip Kumar Dey',
            Phone: '+91 94330 77819',
            Area: defaultArea,
            Collector: defaultCollector,
            STB_Number: 'STB-44920113',
            VC_Number: 'VC-91060113',
            RF_Node: 'RF-NODE-01',
            Plan_Name: servicePlans[2]?.name || servicePlans[0]?.name || 'Standard STB Pack',
            Due_Amount: 150,
            Address: `22/3 Park Street, ${defaultArea}`,
          },
        ]
      : [
          {
            Name: 'Arnab Sen',
            Phone: '+91 98305 11223',
            Area: defaultArea,
            Collector: defaultCollector,
            OLT_Port: 'OLT-04-P02',
            Plan_Name: servicePlans[1]?.name || servicePlans[0]?.name,
            Due_Amount: 0,
            Address: `12B Block C, ${defaultArea}`,
          },
          {
            Name: 'Riya Ghosh',
            Phone: '+91 98310 44556',
            Area: areas[1] || defaultArea,
            Collector: collectors[1]?.name || defaultCollector,
            OLT_Port: 'OLT-04-P05',
            Plan_Name: servicePlans[0]?.name,
            Due_Amount: 588.82,
            Address: `5/1 Lake View, ${areas[1] || defaultArea}`,
          },
        ];

    const worksheet = XLSX.utils.json_to_sheet(sampleRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      isCable ? 'CableTV_Customers' : 'Broadband_Customers'
    );
    XLSX.writeFile(
      workbook,
      isCable ? 'cable-tv-bulk-import-template.xlsx' : 'broadband-bulk-import-template.xlsx'
    );
  };

  const matchPlanId = (rawPlan?: string): string => {
    if (!rawPlan) return activeDefaultPlanId;
    const q = rawPlan.trim().toLowerCase();
    const matched = servicePlans.find(
      (p) => p.name.toLowerCase() === q || p.name.toLowerCase().includes(q) || p.id.toLowerCase() === q
    );
    return matched ? matched.id : activeDefaultPlanId;
  };

  const matchCollector = (rawCollector?: string): string => {
    if (overrideAreaAndCollector || !rawCollector || !rawCollector.trim()) {
      return defaultCollector;
    }
    const q = rawCollector.trim().toLowerCase();
    const found = collectors.find(
      (c) => c.name.toLowerCase() === q || c.name.toLowerCase().includes(q)
    );
    return found ? found.name : rawCollector.trim();
  };

  const matchArea = (rawArea?: string): string => {
    if (overrideAreaAndCollector || !rawArea || !rawArea.trim()) {
      return defaultArea;
    }
    const q = rawArea.trim().toLowerCase();
    const found = areas.find((a) => a.toLowerCase() === q);
    return found || rawArea.trim();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError('');
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setParseError('Excel file has no worksheets.');
        setParsedRows([]);
        return;
      }
      const sheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      });

      if (rawJson.length === 0) {
        setParseError('No customer rows found in the uploaded Excel sheet.');
        setParsedRows([]);
        return;
      }

      const mapped: ParsedPreviewRow[] = rawJson.map((raw, idx) => {
        const normalized: Record<string, string> = {};
        Object.entries(raw).forEach(([k, v]) => {
          normalized[normalizeHeader(k)] = String(v ?? '').trim();
        });

        const name =
          normalized.name ||
          normalized.customername ||
          normalized.subscribername ||
          normalized.fullname ||
          '';
        const phone =
          normalized.phone ||
          normalized.mobile ||
          normalized.whatsapp ||
          normalized.mobilenumber ||
          normalized.contact ||
          '';
        const rawArea = normalized.area || normalized.zone || normalized.locality || '';
        const rawCollector =
          normalized.collector ||
          normalized.collectorname ||
          normalized.agent ||
          normalized.staff ||
          '';
        const address = normalized.address || normalized.location || '';
        const stbNumber =
          normalized.stbnumber ||
          normalized.stbno ||
          normalized.stb ||
          normalized.boxno ||
          '';
        const vcNumber = normalized.vcnumber || normalized.vcno || normalized.vc || '';
        const oltPort =
          normalized.rfnode ||
          normalized.oltport ||
          normalized.node ||
          normalized.port ||
          (serviceType === 'cable_tv' ? 'RF-NODE-02' : 'OLT-04-P02');
        const rawPlan =
          normalized.planname || normalized.plan || normalized.bouquet || normalized.pack || '';
        const rawDue =
          normalized.dueamount || normalized.due || normalized.balance || normalized.openingdue || '0';

        const dueNum = Math.max(0, parseFloat(rawDue.replace(/[^0-9.]/g, '')) || 0);
        const zone = matchArea(rawArea);
        const collectorName = matchCollector(rawCollector);

        const missingName = !name;
        const missingPhone = !phone;
        const valid = !missingName && !missingPhone;

        return {
          rowNum: idx + 2,
          name,
          phone: phone.startsWith('+') ? phone : phone ? `+91 ${phone}` : '',
          zone,
          collectorName,
          address: address || `${zone}, South Kolkata`,
          oltPort,
          stbNumber:
            serviceType === 'cable_tv'
              ? stbNumber || `STB-${Math.floor(44930000 + idx * 17)}`
              : '',
          vcNumber:
            serviceType === 'cable_tv'
              ? vcNumber || `VC-${Math.floor(91070000 + idx * 17)}`
              : '',
          planId: matchPlanId(rawPlan),
          dueAmount: dueNum,
          valid,
          errorReason: missingName
            ? 'Missing Name'
            : missingPhone
            ? 'Missing Mobile'
            : undefined,
        };
      });

      setParsedRows(mapped);
    } catch {
      setParseError('Could not read Excel file. Please upload a valid .xlsx, .xls, or .csv file.');
      setParsedRows([]);
    }
  };

  const updateRowField = (
    idx: number,
    field: 'zone' | 'collectorName' | 'planId',
    value: string
  ) => {
    setParsedRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const validRows = parsedRows.filter((r) => r.valid);

  const handleConfirmImport = () => {
    if (validRows.length === 0) return;
    onImportSubscribers(
      validRows.map((r) => ({
        serviceType,
        name: r.name,
        phone: r.phone,
        zone: overrideAreaAndCollector ? defaultArea : r.zone,
        collectorName: overrideAreaAndCollector ? defaultCollector : r.collectorName,
        address: r.address,
        oltPort: r.oltPort,
        stbNumber: serviceType === 'cable_tv' ? r.stbNumber : undefined,
        vcNumber: serviceType === 'cable_tv' ? r.vcNumber : undefined,
        planId: r.planId,
        dueAmount: r.dueAmount,
      }))
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#00263f]/55 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#dce9ff] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#eff4ff] border-b border-[#dce9ff] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#ffdcc6] text-[#964900] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#00263f]">
                Bulk Customer Excel Import
              </h3>
              <p className="text-[12px] text-[#42474e]">
                Upload .xlsx / .xls / .csv sheet with Customer Name, Phone, Area, Collector &amp; STB/Plan.
              </p>
            </div>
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
          {/* Division + Template Download Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                <span>1. Cable TV Bulk Import</span>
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
                <span>2. Broadband Bulk Import</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadSampleExcel}
              className="px-3.5 py-2 bg-[#0b3c5d] hover:bg-[#00263f] text-white text-[12.5px] font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Sample Excel (.xlsx)</span>
            </button>
          </div>

          {/* Default Area & Collector Controls */}
          <div className="bg-[#eff4ff] rounded-xl p-4 border border-[#dce9ff] flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#ff8928]" /> Default Area
                </label>
                <select
                  value={defaultArea}
                  onChange={(e) => setDefaultArea(e.target.value)}
                  className="px-3 py-2 bg-white rounded-lg text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                >
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f] flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#0b3c5d]" /> Under Collector
                </label>
                <select
                  value={defaultCollector}
                  onChange={(e) => setDefaultCollector(e.target.value)}
                  className="px-3 py-2 bg-white rounded-lg text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                >
                  {collectors.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.primaryAreas[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11.5px] font-bold text-[#00263f]">
                  Default {serviceType === 'cable_tv' ? 'Bouquet Pack' : 'Broadband Plan'}
                </label>
                <select
                  value={activeDefaultPlanId}
                  onChange={(e) => setDefaultPlanId(e.target.value)}
                  className="px-3 py-2 bg-white rounded-lg text-[12.5px] font-semibold text-[#00263f] border border-[#dce9ff]"
                >
                  {servicePlans.length === 0 ? (
                    <option value="">No plan added yet</option>
                  ) : (
                    servicePlans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.mrpWithGst})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#00263f] cursor-pointer">
              <input
                type="checkbox"
                checked={overrideAreaAndCollector}
                onChange={(e) => setOverrideAreaAndCollector(e.target.checked)}
                className="w-4 h-4 accent-[#ff8928] rounded"
              />
              <span>
                Apply selected <strong>Area ({defaultArea})</strong> &amp;{' '}
                <strong>Collector ({defaultCollector})</strong> to all rows in this Excel import
              </span>
            </label>
          </div>

          {/* File Upload Dropzone */}
          <div className="border-2 border-dashed border-[#0b3c5d]/30 bg-[#f8f9ff] rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#dce9ff] text-[#0b3c5d] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13.5px] font-bold text-[#00263f]">
                  {fileName ? `Loaded: ${fileName}` : 'Choose Excel File (.xlsx, .xls, .csv)'}
                </div>
                <p className="text-[11.5px] text-[#42474e]">
                  Supported columns: <span className="font-code-data">Name, Phone, Area, Collector, STB_Number, RF_Node, Plan_Name, Due_Amount</span>
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#ff8928] hover:bg-[#964900] text-white text-[12.5px] font-bold rounded-lg cursor-pointer shrink-0"
            >
              {fileName ? 'Change Excel File' : 'Browse Excel File'}
            </button>
          </div>

          {parseError && (
            <div className="p-3 bg-[#ffdad6] text-[#93000a] rounded-lg text-[12.5px] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Parsed Rows Preview Table */}
          {parsedRows.length > 0 && (
            <div className="border border-[#dce9ff] rounded-xl overflow-hidden">
              <div className="px-3.5 py-2.5 bg-[#eff4ff] flex items-center justify-between text-[12px]">
                <span className="font-bold text-[#00263f]">
                  Preview: {validRows.length} valid of {parsedRows.length} rows ready to import
                </span>
                <span className="text-[#42474e]">
                  You can adjust Area / Collector per row below before importing
                </span>
              </div>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead className="bg-[#f8f9ff] text-[#00263f] text-[11px] font-bold uppercase sticky top-0 border-b border-[#e5eeff]">
                    <tr>
                      <th className="py-2 px-3">Row</th>
                      <th className="py-2 px-3">Customer &amp; Phone</th>
                      <th className="py-2 px-3">Area</th>
                      <th className="py-2 px-3">Collector</th>
                      <th className="py-2 px-3">
                        {serviceType === 'cable_tv' ? 'STB / RF Node' : 'OLT Port'}
                      </th>
                      <th className="py-2 px-3">Plan / Bouquet</th>
                      <th className="py-2 px-3 text-right">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eff4ff]">
                    {parsedRows.map((row, idx) => (
                      <tr key={row.rowNum} className={row.valid ? '' : 'bg-[#ffdad6]/40'}>
                        <td className="py-2 px-3 font-code-data text-[11px]">
                          {row.valid ? (
                            <span className="text-[#10b981] font-bold">#{row.rowNum}</span>
                          ) : (
                            <span className="text-[#ba1a1a] font-bold">Err</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-semibold text-[#00263f]">
                            {row.name || '—'}
                          </div>
                          <div className="font-code-data text-[11px] text-[#42474e]">
                            {row.phone || row.errorReason}
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <select
                            disabled={overrideAreaAndCollector}
                            value={overrideAreaAndCollector ? defaultArea : row.zone}
                            onChange={(e) => updateRowField(idx, 'zone', e.target.value)}
                            className="px-2 py-1 bg-[#eff4ff] rounded text-[11.5px] border border-[#dce9ff]"
                          >
                            {!areas.includes(row.zone) && (
                              <option value={row.zone}>{row.zone}</option>
                            )}
                            {areas.map((a) => (
                              <option key={a} value={a}>
                                {a}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <select
                            disabled={overrideAreaAndCollector}
                            value={
                              overrideAreaAndCollector ? defaultCollector : row.collectorName
                            }
                            onChange={(e) =>
                              updateRowField(idx, 'collectorName', e.target.value)
                            }
                            className="px-2 py-1 bg-[#eff4ff] rounded text-[11.5px] border border-[#dce9ff]"
                          >
                            {!collectors.some((c) => c.name === row.collectorName) && (
                              <option value={row.collectorName}>{row.collectorName}</option>
                            )}
                            {collectors.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 px-3 font-code-data text-[11px]">
                          {serviceType === 'cable_tv' ? (
                            <>
                              <div>{row.stbNumber}</div>
                              <div className="text-[#42474e]">{row.oltPort}</div>
                            </>
                          ) : (
                            row.oltPort
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={row.planId}
                            onChange={(e) => updateRowField(idx, 'planId', e.target.value)}
                            className="px-2 py-1 bg-[#eff4ff] rounded text-[11.5px] border border-[#dce9ff] max-w-[160px]"
                          >
                            {servicePlans.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 px-3 text-right font-code-data font-bold text-[#ff8928]">
                          ₹{row.dueAmount.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#eff4ff] border-t border-[#dce9ff] flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#42474e]">
            {validRows.length > 0
              ? `${validRows.length} customer(s) will be added to ${
                  serviceType === 'cable_tv' ? '1. Cable TV' : '2. Broadband'
                }.`
              : 'Upload an Excel sheet to preview & import customers.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white text-[#00263f] text-[12.5px] font-semibold rounded-lg border border-[#dce9ff] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={validRows.length === 0}
              onClick={handleConfirmImport}
              className={`px-4 py-2 text-white text-[12.5px] font-bold rounded-lg flex items-center gap-1.5 ${
                validRows.length > 0
                  ? 'bg-[#10b981] hover:bg-[#059669] cursor-pointer'
                  : 'bg-[#72777e]/40 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Import {validRows.length} Customers</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
