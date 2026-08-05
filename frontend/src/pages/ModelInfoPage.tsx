import React, { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { predictionService } from '../services/api';
import { ModelInfo } from '../types';
import { Cpu, Zap, Layers, Award, CheckCircle2, Sliders, Database } from 'lucide-react';

export const ModelInfoPage: React.FC = () => {
  const [info, setInfo] = useState<ModelInfo | null>(null);

  useEffect(() => {
    predictionService.getModelInfo().then(setInfo).catch(console.error);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-wider">
          <Cpu className="w-4 h-4" />
          <span>Machine Learning Specifications</span>
        </div>
        <h1 className="font-outfit text-4xl font-extrabold text-white">
          XGBoost Model & Vision Pipeline Architecture
        </h1>
        <p className="text-slate-400 text-sm">
          Technical documentation of the trained model, preprocessing pipeline, and confusion matrix benchmarks.
        </p>
      </div>

      {/* Model Benchmark Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard glow="purple" className="space-y-2">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Classification Algorithm</span>
          <div className="font-outfit text-2xl font-extrabold text-purple-400">XGBoost Classifier</div>
          <p className="text-xs text-slate-400">Gradient boosted decision tree ensemble</p>
        </GlassCard>

        <GlassCard glow="emerald" className="space-y-2">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Test Accuracy Benchmark</span>
          <div className="font-outfit text-2xl font-extrabold text-emerald-400">94.67%</div>
          <p className="text-xs text-slate-400">Validated on 150 augmented test samples</p>
        </GlassCard>

        <GlassCard glow="sky" className="space-y-2">
          <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Feature Vector</span>
          <div className="font-outfit text-2xl font-extrabold text-sky-400">16 Features</div>
          <p className="text-xs text-slate-400">Color space statistics & GLCM matrix metrics</p>
        </GlassCard>
      </div>

      {/* Interactive Pipeline Diagram */}
      <GlassCard className="space-y-8 border-sky-500/30">
        <div className="flex items-center space-x-3">
          <Layers className="w-6 h-6 text-sky-400" />
          <h3 className="font-outfit font-bold text-2xl text-white">Interactive Processing Pipeline</h3>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 relative">
            
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 relative group hover:border-sky-500/40 transition-all">
              <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 font-extrabold flex items-center justify-center text-sm">
                01
              </span>
              <h4 className="font-bold text-white text-base">Image Normalization</h4>
              <p className="text-xs text-slate-400">
                Resizes input salt sample images to standard <b>224 × 224</b> pixels resolution in BGR format.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 relative group hover:border-sky-500/40 transition-all">
              <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 font-extrabold flex items-center justify-center text-sm">
                02
              </span>
              <h4 className="font-bold text-white text-base">Median Blur Filter</h4>
              <p className="text-xs text-slate-400">
                Applies <b>3×3 median filter</b> kernel to smooth salt grain noise while preserving color edges.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 relative group hover:border-sky-500/40 transition-all">
              <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 font-extrabold flex items-center justify-center text-sm">
                03
              </span>
              <h4 className="font-bold text-white text-base">LAB CLAHE Contrast</h4>
              <p className="text-xs text-slate-400">
                Converts BGR to LAB color space. Applies CLAHE (clipLimit=1, grid=8×8) to L-channel for lighting uniformity.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 relative group hover:border-purple-500/40 transition-all">
              <span className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 font-extrabold flex items-center justify-center text-sm">
                04
              </span>
              <h4 className="font-bold text-white text-base">XGBoost Inference</h4>
              <p className="text-xs text-slate-400">
                Feeds 16 extracted color & GLCM features into XGBoost model file (<code className="text-sky-300">model.pkl</code>).
              </p>
            </div>

          </div>
        </div>
      </GlassCard>

      {/* Confusion Matrix & Hyperparameters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Confusion Matrix Table */}
        <GlassCard className="space-y-4">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-emerald-400" />
            <h3 className="font-outfit font-bold text-xl text-white">Confusion Matrix Benchmark</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-3 py-3 text-left">Actual \ Predicted</th>
                  <th className="px-3 py-3 text-amber-400">Low</th>
                  <th className="px-3 py-3 text-emerald-400">Adequate</th>
                  <th className="px-3 py-3 text-purple-400">Excess</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {info?.confusion_matrix.map((row) => (
                  <tr key={row.actual} className="hover:bg-slate-800/40">
                    <td className="px-3 py-3 text-left font-bold text-slate-200">{row.actual}</td>
                    <td className={`px-3 py-3 font-mono font-bold ${row.actual === 'Low' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}>
                      {row.predicted_low}
                    </td>
                    <td className={`px-3 py-3 font-mono font-bold ${row.actual === 'Adequate' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}>
                      {row.predicted_adequate}
                    </td>
                    <td className={`px-3 py-3 font-mono font-bold ${row.actual === 'Excess' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}>
                      {row.predicted_excess}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Hyperparameters Card */}
        <GlassCard className="space-y-4">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-sky-400" />
            <h3 className="font-outfit font-bold text-xl text-white">Hyperparameters Config</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="font-semibold text-slate-300">Estimators Count (n_estimators)</span>
              <span className="font-mono font-bold text-sky-400">100</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="font-semibold text-slate-300">Maximum Tree Depth (max_depth)</span>
              <span className="font-mono font-bold text-sky-400">5</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="font-semibold text-slate-300">Multiclass Objective</span>
              <span className="font-mono font-bold text-purple-400">multi:softprob</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="font-semibold text-slate-300">Image Target Resolution</span>
              <span className="font-mono font-bold text-emerald-400">(224, 224)</span>
            </div>
          </div>
        </GlassCard>

      </div>

    </div>
  );
};
