import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { predictionService } from '../services/api';
import { DashboardData, PredictionRecord, IodineClass } from '../types';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis
} from 'recharts';
import {
  Activity, Calendar, Clock, Download, Search, Filter,
  FileText, Trash2, ArrowUpRight, Eye, RefreshCcw
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<string>('all');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [dashRes, histRes] = await Promise.all([
        predictionService.getDashboard(true),
        predictionService.getHistory({ search, class: classFilter !== 'all' ? classFilter : undefined, all: true })
      ]);
      setData(dashRes);
      setHistory(histRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [search, classFilter]);

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <DashboardSkeleton />
      </div>
    );
  }

  const COLORS = { Low: '#f59e0b', Adequate: '#10b981', Excess: '#a855f7' };

  const pieData = data ? [
    { name: 'Low', value: data.class_distribution.Low || 0 },
    { name: 'Adequate', value: data.class_distribution.Adequate || 0 },
    { name: 'Excess', value: data.class_distribution.Excess || 0 },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-outfit text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-slate-400 text-sm">System performance metrics and prediction history logs.</p>
        </div>
        <button
          onClick={fetchDashboard}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <GlassCard className="space-y-2 border-sky-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Predictions</span>
              <Activity className="w-5 h-5 text-sky-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{data.total_predictions}</div>
            <span className="text-[11px] text-slate-400">Total samples processed</span>
          </GlassCard>

          <GlassCard className="space-y-2 border-emerald-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Today's Scans</span>
              <Calendar className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{data.today_predictions}</div>
            <span className="text-[11px] text-slate-400">Recorded last 24 hours</span>
          </GlassCard>

          <GlassCard className="space-y-2 border-purple-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Avg Confidence</span>
              <ArrowUpRight className="w-5 h-5 text-purple-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{(data.average_confidence * 100).toFixed(1)}%</div>
            <span className="text-[11px] text-slate-400">Average model certainty</span>
          </GlassCard>

          <GlassCard className="space-y-2 border-amber-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Avg Processing</span>
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div className="font-outfit text-3xl font-extrabold text-white">{data.average_processing_time_ms} ms</div>
            <span className="text-[11px] text-slate-400">Per sample inference time</span>
          </GlassCard>

        </div>
      )}

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Class Distribution Pie Chart */}
        <GlassCard className="space-y-4">
          <h3 className="font-outfit font-bold text-lg text-white">Class Distribution Breakdown</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={COLORS[entry.name as IodineClass]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center space-x-6 text-xs pt-2">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-slate-300">Low (&lt;15 PPM)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-slate-300">Adequate (15-30 PPM)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-slate-300">Excess (&gt;30 PPM)</span>
            </div>
          </div>
        </GlassCard>

        {/* Monthly Activity Bar Chart */}
        <GlassCard className="space-y-4">
          <h3 className="font-outfit font-bold text-lg text-white">Monthly Prediction Trend</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthly_trend || []}>
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

      </div>

      {/* Searchable History Logs Table */}
      <GlassCard className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-outfit font-bold text-xl text-white">Recent Analysis History</h3>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by filename..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Class Filter */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
              >
                <option value="all">All Classes</option>
                <option value="Low">Low</option>
                <option value="Adequate">Adequate</option>
                <option value="Excess">Excess</option>
              </select>
            </div>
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
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No prediction records match your query.
                  </td>
                </tr>
              ) : (
                history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-slate-400">#{rec.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-200 truncate max-w-[150px]">
                      {rec.original_filename}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{rec.username}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase border ${
                        rec.predicted_class === 'Low' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                        rec.predicted_class === 'Adequate' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                        'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      }`}>
                        {rec.predicted_class}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-sky-400 font-bold">
                      {(rec.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-slate-400">{rec.processing_time_ms} ms</td>
                    <td className="px-4 py-3 flex items-center space-x-2">
                      <Link
                        to={`/results/${rec.id}`}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-300 hover:text-sky-300"
                        title="View Full Report"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => predictionService.downloadPDF(rec.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300"
                        title="Download PDF"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

    </div>
  );
};
