import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { predictionService } from '../services/api';
import { PredictionRecord, IodineClass } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  Download, ArrowLeft, ShieldCheck, AlertTriangle, CheckCircle2,
  Clock, Layers, Table, Sparkles, RefreshCw
} from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [record, setRecord] = useState<PredictionRecord | null>(location.state?.record || null);
  const [loading, setLoading] = useState<boolean>(!record);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!record && id) {
      setLoading(true);
      predictionService.getDetail(Number(id))
        .then((data) => {
          setRecord(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setError('Failed to fetch prediction details.');
          setLoading(false);
        });
    }
  }, [id, record]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <LoadingSkeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <LoadingSkeleton className="h-96 w-full rounded-2xl" />
          <LoadingSkeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-2xl font-bold text-white">Prediction Record Not Found</h2>
        <p className="text-slate-400 text-sm">{error || 'The requested analysis record could not be loaded.'}</p>
        <Link to="/predict" className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-sky-600 text-white font-semibold text-sm">
          <RefreshCw className="w-4 h-4" />
          <span>Start New Analysis</span>
        </Link>
      </div>
    );
  }

  const cls: IodineClass = record.predicted_class;
  const confPct = (record.confidence * 100).toFixed(2);

  // Formatting probabilities chart data
  const probChartData = [
    { class: 'Low', probability: Number(((record.probabilities?.Low || 0) * 100).toFixed(2)) },
    { class: 'Adequate', probability: Number(((record.probabilities?.Adequate || 0) * 100).toFixed(2)) },
    { class: 'Excess', probability: Number(((record.probabilities?.Excess || 0) * 100).toFixed(2)) },
  ];

  const getColor = (className: string) => {
    switch (className) {
      case 'Low': return '#f59e0b';
      case 'Adequate': return '#10b981';
      case 'Excess': return '#a855f7';
      default: return '#0ea5e9';
    }
  };

  const getBadgeStyle = (c: IodineClass) => {
    switch (c) {
      case 'Low':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40 glow-amber';
      case 'Adequate':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 glow-emerald';
      case 'Excess':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40 glow-purple';
    }
  };

  // Interpretation text
  const getInterpretation = (c: IodineClass) => {
    switch (c) {
      case 'Low':
        return {
          title: 'Low Iodine Concentration (< 15 PPM)',
          desc: 'The sample exhibits weak colourimetric reaction intensity. The iodine content is below the minimum public health threshold required for iodine deficiency prevention.',
          recom: 'Salt batch requires fortification enhancement. Dietary substitution with certified iodized salt is recommended to prevent hypothyroidism and goiter.',
        };
      case 'Adequate':
        return {
          title: 'Adequate Iodine Concentration (15 - 30 PPM)',
          desc: 'The sample demonstrates optimal purple colourimetric intensity corresponding to standard household iodization compliance guidelines.',
          recom: 'Meets WHO/UNICEF standards. Safe for daily household dietary consumption.',
        };
      case 'Excess':
        return {
          title: 'Excess Iodine Concentration (> 30 PPM)',
          desc: 'The sample displays dense blue-purple colourimetric saturation indicating iodine concentration exceeding standard fortification thresholds.',
          recom: 'Adjust processing parameters to regulate iodization. Excessive iodine intake over long periods can trigger thyroid dysfunction or hyperthyroidism.',
        };
    }
  };

  const interpretation = getInterpretation(cls);

  // Prepare GLCM texture & feature radar data
  const featureRadarData = [
    { feature: 'R_mean', value: Math.min(record.features.R_mean / 2.55, 100) },
    { feature: 'G_mean', value: Math.min(record.features.G_mean / 2.55, 100) },
    { feature: 'B_mean', value: Math.min(record.features.B_mean / 2.55, 100) },
    { feature: 'Contrast', value: Math.min(record.features.Contrast * 5, 100) },
    { feature: 'Homogeneity', value: Math.min(record.features.Homogeneity * 100, 100) },
    { feature: 'Energy', value: Math.min(record.features.Energy * 100, 100) },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/predict"
          className="inline-flex items-center space-x-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Predict</span>
        </Link>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => predictionService.downloadPDF(record.id)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Main Result Banner */}
      <GlassCard className="border-sky-500/30">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          {/* Class Badge & Confidence */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-lg font-outfit font-extrabold border ${getBadgeStyle(cls)}`}>
                <CheckCircle2 className="w-5 h-5" />
                <span>IODINE LEVEL: {cls.toUpperCase()}</span>
              </span>
              <span className="inline-flex items-center space-x-1 text-xs text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>Processing Time: {record.processing_time_ms} ms</span>
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-300">Inference Confidence Score</span>
                <span className="font-outfit font-extrabold text-sky-400 text-lg">{confPct}%</span>
              </div>
              <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-400 transition-all duration-1000"
                  style={{ width: `${confPct}%` }}
                />
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Sample File: <span className="text-slate-200 font-mono">{record.original_filename}</span> • Analyzed on {new Date(record.created_at).toLocaleString()}
            </p>
          </div>

          {/* Quick Stats Summary */}
          <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Top Class Probabilities</h4>
            {probChartData.map((item) => (
              <div key={item.class} className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">{item.class}</span>
                <span className="font-mono font-bold" style={{ color: getColor(item.class) }}>
                  {item.probability}%
                </span>
              </div>
            ))}
          </div>

        </div>
      </GlassCard>

      {/* Side-by-Side Image Comparison Pipeline */}
      <GlassCard className="space-y-6">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-sky-400" />
          <h3 className="font-outfit font-bold text-xl text-white">Preprocessing Pipeline Breakdown</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Raw Image */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 relative group">
              <img
                src={record.original_image}
                alt="Original Uploaded Sample"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-slate-200 border border-slate-700">
                1. Raw Uploaded Image
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Original input captured from colourimetric spot-test sample.
            </p>
          </div>

          {/* Processed CLAHE Image */}
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 relative group">
              <img
                src={record.processed_image}
                alt="Preprocessed CLAHE Sample"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-sky-950/90 backdrop-blur-md text-xs font-semibold text-sky-300 border border-sky-700/50">
                2. CLAHE & Median Filtered
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Output after 3x3 median noise removal, LAB color conversion, and CLAHE contrast enhancement.
            </p>
          </div>

        </div>
      </GlassCard>

      {/* Charts & Clinical Guidance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Probability Distribution Bar Chart */}
        <GlassCard className="space-y-4">
          <h3 className="font-outfit font-bold text-lg text-white">Class Probability Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={probChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="class" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  formatter={(value: any) => [`${value}%`, 'Probability']}
                />
                <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                  {probChartData.map((entry) => (
                    <Cell key={entry.class} fill={getColor(entry.class)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Feature Radar Chart */}
        <GlassCard className="space-y-4">
          <h3 className="font-outfit font-bold text-lg text-white">Normalized Feature Radar Analysis</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={featureRadarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="feature" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Features" dataKey="value" stroke="#38bdf8" fill="#0ea5e9" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

      </div>

      {/* Clinical Interpretation & Guidelines */}
      <GlassCard className="space-y-4">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h3 className="font-outfit font-bold text-xl text-white">Clinical & Public Health Guidance</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-sky-400 tracking-wider">Clinical Interpretation</span>
            <h4 className="font-bold text-slate-100 text-sm">{interpretation.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{interpretation.desc}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Recommendation</span>
            <h4 className="font-bold text-slate-100 text-sm">Action Plan</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{interpretation.recom}</p>
          </div>
        </div>
      </GlassCard>

      {/* Extracted Features Detail Table */}
      <GlassCard className="space-y-4">
        <div className="flex items-center space-x-2">
          <Table className="w-5 h-5 text-indigo-400" />
          <h3 className="font-outfit font-bold text-xl text-white">16 Extracted Feature Metrics</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Feature Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Raw Value</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {Object.entries(record.features).map(([name, val]) => (
                <tr key={name} className="hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-mono font-semibold text-sky-300">{name}</td>
                  <td className="px-4 py-2.5 text-slate-400">
                    {name.includes('mean') || name.includes('std') ? 'Color Metric' : (name.includes('Hist') ? 'Histogram' : 'GLCM Texture')}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-200">{typeof val === 'number' ? val.toFixed(6) : val}</td>
                  <td className="px-4 py-2.5 text-slate-400">
                    {name.startsWith('R_') ? 'Red Channel Statistic' : (name.startsWith('G_') ? 'Green Channel Statistic' : (name.startsWith('B_') ? 'Blue Channel Statistic' : (name.startsWith('H_') || name.startsWith('S_') || name.startsWith('V_') ? 'HSV Color Space Metric' : 'GLCM Matrix Property')))}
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
