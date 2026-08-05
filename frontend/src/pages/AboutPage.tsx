import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { FlaskConical, Brain, Eye, Cpu, Award, ShieldAlert, CheckCircle } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider">
          <FlaskConical className="w-4 h-4" />
          <span>Scientific Foundations</span>
        </div>
        <h1 className="font-outfit text-4xl font-extrabold text-white">
          About Colourimetric Iodine Analysis & AI
        </h1>
        <p className="text-slate-300 text-base leading-relaxed">
          Understanding the biochemical reaction, computer vision preprocessing, and XGBoost machine learning model driving automated salt iodine level determination.
        </p>
      </div>

      {/* Grid Section 1: Chemical & Biological Basis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="font-outfit font-bold text-xl text-white">Iodine Deficiency Disorders (IDD)</h3>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Iodine is a fundamental micronutrient necessary for thyroid hormone production (T3 and T4). Inadequate dietary intake results in hypothyroidism, endemic goiter, cretinism, impaired mental development, and elevated infant mortality.
          </p>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-2 text-slate-300">
            <span className="font-semibold text-amber-400 block">Global Public Health Benchmark:</span>
            <p>WHO/UNICEF mandates edible salt iodization at 15 to 30 PPM (parts per million) at household level to eliminate IDD globally.</p>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="font-outfit font-bold text-xl text-white">Colourimetric Reagent Reaction</h3>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Rapid Test Kits (RTK) utilize acidic potassium iodide and starch reagents. When applied to salt containing potassium iodate (KIO₃), free iodine (I₂) is liberated, forming a deep blue-purple starch-iodine inclusion complex.
          </p>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-2 text-slate-300">
            <span className="font-semibold text-sky-400 block">Color-Intensity Correlation:</span>
            <p>Higher iodine concentration yields deeper purple saturation. Traditional visual evaluation is prone to ambient lighting variations and human observer bias.</p>
          </div>
        </GlassCard>
      </div>

      {/* Machine Learning Pipeline Diagram */}
      <GlassCard className="space-y-8 border-sky-500/30">
        <div className="text-center space-y-2">
          <h3 className="font-outfit font-bold text-2xl text-white">AI-Assisted Computer Vision Workflow</h3>
          <p className="text-slate-400 text-sm">How raw salt sample photos are converted into quantitative predictions</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 relative">
          
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold">1</div>
            <h4 className="font-semibold text-white text-sm">Image Upload & Resize</h4>
            <p className="text-xs text-slate-400">Normalizes input resolution to 224×224 pixels.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold">2</div>
            <h4 className="font-semibold text-white text-sm">3×3 Median Blur</h4>
            <p className="text-xs text-slate-400">Eliminates high-frequency salt grain noise artifacts.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold">3</div>
            <h4 className="font-semibold text-white text-sm">LAB CLAHE</h4>
            <p className="text-xs text-slate-400">Equalizes L-channel illumination contrast adaptive to local grid.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold">4</div>
            <h4 className="font-semibold text-white text-sm">Feature Vector Extraction</h4>
            <p className="text-xs text-slate-400">Computes 16 color & GLCM texture properties.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">5</div>
            <h4 className="font-semibold text-white text-sm">XGBoost Inference</h4>
            <p className="text-xs text-slate-400">Outputs class decision & probability distribution.</p>
          </div>

        </div>
      </GlassCard>

      {/* Feature Vector Table Detail */}
      <GlassCard className="space-y-6">
        <h3 className="font-outfit font-bold text-xl text-white">The 16 Extracted Image Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-sky-400 uppercase tracking-wider block">Color Space Features (12)</span>
            <ul className="space-y-1 text-slate-300">
              <li>• <b>R_mean, G_mean, B_mean</b>: Average intensity across Red, Green, Blue channels.</li>
              <li>• <b>R_std, G_std, B_std</b>: Standard deviation of RGB channel intensities.</li>
              <li>• <b>H_mean, S_mean, V_mean</b>: Hue (color shade), Saturation (vibrancy), and Value.</li>
              <li>• <b>Hist_R_mean, Hist_G_mean, Hist_B_mean</b>: 32-bin normalized color histogram means.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="font-bold text-purple-400 uppercase tracking-wider block">GLCM Texture Features (4)</span>
            <ul className="space-y-1 text-slate-300">
              <li>• <b>Contrast</b>: Measures local intensity variations across neighbor pixel pairs.</li>
              <li>• <b>Correlation</b>: Measures linear dependency of gray levels in spatial positions.</li>
              <li>• <b>Energy</b>: Sum of squared elements in GLCM (orderliness/uniformity).</li>
              <li>• <b>Homogeneity</b>: Closeness of element distribution to GLCM diagonal.</li>
            </ul>
          </div>
        </div>
      </GlassCard>

    </div>
  );
};
