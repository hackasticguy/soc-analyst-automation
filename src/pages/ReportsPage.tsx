import React from 'react';
import { reportService } from '../services/reportService';
import { useNotification } from '../contexts/NotificationContext';
import { FileText, Download, FileCheck, ShieldCheck } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { addToast } = useNotification();

  const handleExportCsv = async () => {
    try {
      const blob = await reportService.exportCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'incident_dataset.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('SUCCESS', 'CSV Export Dispatched', 'Downloading incident dataset in CSV format.');
    } catch (err) {
      addToast('ERROR', 'Export Failed', 'Failed to export CSV.');
    }
  };

  const handleExportPdf = async () => {
    try {
      const blob = await reportService.exportExecutivePdf();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'executive_report.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('SUCCESS', 'Executive PDF Dispatched', 'Generating executive PDF report byte stream.');
    } catch (err) {
      addToast('ERROR', 'Export Failed', 'Failed to export PDF.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-medium text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-slate-500" />
          Reporting
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Download summaries, metrics, and incident audits
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200">
              <FileCheck className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-900">Executive Briefing</h3>
              <p className="text-xs text-slate-500">Tailored for CISO, board members, and compliance officers</p>
            </div>
          </div>
          <button
            onClick={handleExportPdf}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Generate PDF Report</span>
          </button>
        </div>

        <div className="p-6 rounded-lg bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200">
              <ShieldCheck className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-900">Incident Dataset</h3>
              <p className="text-xs text-slate-500">Complete raw log records for SIEM/Data Lake ingestion</p>
            </div>
          </div>
          <button
            onClick={handleExportCsv}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors border border-slate-200 shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Download CSV Dataset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
