import React from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import {
  FlaskConical, ArrowRight, ShieldCheck, Cpu, Zap, Activity,
  LineChart, CheckCircle2, Award, FileSpreadsheet, Sparkles
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-20 pb-16">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-r from-sky-500/10 via-indigo-500/10 to-purple-500/10 blur-3xl pointer-events-none rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center space-y-6 max-w-3xl mx-auto">
            
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Medical Diagnostic Platform</span>
            </div>

            <h1 className="font-outfit text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Automated Iodine Level Classification using{' '}
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Colourimetric Vision
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Transforming traditional salt iodization spot-testing into an objective, instant digital diagnostic system powered by OpenCV image processing and XGBoost machine learning.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/predict"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-sky-500/25 transition-all transform hover:-translate-y-0.5"
              >
                <span>Launch Analysis</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 font-semibold border border-slate-700 transition-all"
              >
                <FlaskConical className="w-5 h-5 text-sky-400" />
                <span>Explore Scientific Basis</span>
              </Link>
            </div>

            {/* Quick Stats Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="block font-outfit text-2xl sm:text-3xl font-extrabold text-sky-400">94.67%</span>
                <span className="text-xs text-slate-400">Model Accuracy</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="block font-outfit text-2xl sm:text-3xl font-extrabold text-emerald-400">16</span>
                <span className="text-xs text-slate-400">Extracted Features</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="block font-outfit text-2xl sm:text-3xl font-extrabold text-purple-400">&lt; 50ms</span>
                <span className="text-xs text-slate-400">Inference Speed</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="block font-outfit text-2xl sm:text-3xl font-extrabold text-amber-400">WHO compliant</span>
                <span className="text-xs text-slate-400">Fortification Standard</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="font-outfit text-3xl font-bold text-white">
            Core Scientific & Technological Stack
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">
            End-to-end computer vision and machine learning workflow eliminating subjective color interpretation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <GlassCard glow="sky" className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-bold text-xl text-white">CLAHE Illumination Correction</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Converts raw images into LAB color space and applies Contrast Limited Adaptive Histogram Equalization (CLAHE) to normalize variable lighting conditions.
            </p>
          </GlassCard>

          <GlassCard glow="emerald" className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-bold text-xl text-white">GLCM & Color Histogram Features</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Extracts 16 high-dimensional features including RGB means/stds, HSV components, 32-bin color histograms, and Gray-Level Co-occurrence Matrix texture properties.
            </p>
          </GlassCard>

          <GlassCard glow="purple" className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="font-outfit font-bold text-xl text-white">XGBoost Multiclass Engine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Gradient-boosted decision tree algorithm delivering deterministic predictions categorizing samples into <b>Low (&lt;15 ppm)</b>, <b>Adequate (15-30 ppm)</b>, or <b>Excess (&gt;30 ppm)</b>.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Scientific Background Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard className="relative overflow-hidden border-sky-500/30">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="inline-flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Award className="w-3.5 h-3.5" />
                <span>Public Health Significance</span>
              </span>
              <h2 className="font-outfit text-3xl font-bold text-white leading-snug">
                Combatting Iodine Deficiency Disorders (IDD) Globally
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Iodine is a essential micro-nutrient required for thyroid hormone synthesis. Deficiency leads to goiter, hypothyroidism, and irreversible neuro-developmental delays in children.
              </p>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Eliminates human error in visual titration interpretation</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Instant field test verification for salt processing facilities</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Generates verifiable PDF reports for public health compliance</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  to="/predict"
                  className="inline-flex items-center space-x-2 text-sky-400 hover:text-sky-300 font-semibold text-sm group"
                >
                  <span>Upload your salt sample image now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">Class 1</span>
                <h4 className="font-bold text-lg text-white">Low Iodine</h4>
                <p className="text-xs text-slate-400">&lt; 15 PPM concentration. Requires fortification boost.</p>
              </div>
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Class 2</span>
                <h4 className="font-bold text-lg text-white">Adequate</h4>
                <p className="text-xs text-slate-400">15 - 30 PPM concentration. Optimal dietary standard.</p>
              </div>
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-xs uppercase font-bold text-purple-400 tracking-wider">Class 3</span>
                <h4 className="font-bold text-lg text-white">Excess Iodine</h4>
                <p className="text-xs text-slate-400">&gt; 30 PPM concentration. Potential hyperthyroidism risk.</p>
              </div>
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 flex flex-col justify-center items-center text-center">
                <FileSpreadsheet className="w-8 h-8 text-sky-400 mb-1" />
                <span className="font-bold text-sm text-white">Full Analytics</span>
                <span className="text-[11px] text-slate-400">CSV & PDF Exports</span>
              </div>
            </div>

          </div>
        </GlassCard>
      </section>

    </div>
  );
};
