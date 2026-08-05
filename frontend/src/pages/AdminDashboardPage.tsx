import React, { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { predictionService } from '../services/api';
import { AdminStats, PredictionRecord } from '../types';
import {
  ShieldCheck, Users, FileSpreadsheet, Trash2, Search, Eye, AlertTriangle, Download
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [adminStats, historyData] = await Promise.all([
        predictionService.getAdminStats(),
        predictionService.getHistory({ all: true })
      ]);
      setStats(adminStats);
      setRecords(historyData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Are you sure you want to delete prediction record #${id}?`)) return;
    try {
      await predictionService.deleteRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert('Failed to delete record.');
    }
  };

  if (loading && !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <LoadingSkeleton className="h-12 w-64" />
        <LoadingSkeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const filteredRecords = records.filter((r) =>
    r.original_filename.toLowerCase().includes(search.toLowerCase()) ||
    r.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-outfit text-3xl font-bold text-white">System Admin Portal</h1>
            <p className="text-slate-400 text-sm">Full administrative management & global export controls</p>
          </div>
        </div>

        <button
          onClick={() => predictionService.exportCSV()}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export CSV Dataset</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <GlassCard glow="purple" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400">Total Registered Users</span>
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{stats.total_users}</div>
            <div className="text-[11px] text-slate-400 flex space-x-3 pt-1">
              <span>Admin: {stats.role_distribution.admin || 0}</span>
              <span>Researcher: {stats.role_distribution.researcher || 0}</span>
              <span>User: {stats.role_distribution.user || 0}</span>
            </div>
          </GlassCard>

          <GlassCard glow="sky" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400">Global Scan Records</span>
              <FileSpreadsheet className="w-5 h-5 text-sky-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{stats.total_scans}</div>
            <span className="text-[11px] text-slate-400">Persisted database entries</span>
          </GlassCard>

          <GlassCard glow="emerald" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400">Adequate Sample Count</span>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{stats.class_distribution.Adequate || 0}</div>
            <span className="text-[11px] text-slate-400">WHO compliant salt scans</span>
          </GlassCard>
        </div>
      )}

      {/* Global Records Management Table */}
      <GlassCard className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-outfit font-bold text-xl text-white">All Prediction Records</h3>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by filename or user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Filename</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Predicted Class</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-slate-400">#{rec.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-200 truncate max-w-[150px]">{rec.original_filename}</td>
                  <td className="px-4 py-3 text-sky-400 font-medium">{rec.username}</td>
                  <td className="px-4 py-3">
                    <span className="font-bold">{rec.predicted_class}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-emerald-400 font-bold">{(rec.confidence * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-slate-400">{new Date(rec.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => predictionService.downloadPDF(rec.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300"
                      title="Download PDF"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(rec.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

    </div>
  );
};
