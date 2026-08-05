import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUpload } from '../components/FileUpload';
import { GlassCard } from '../components/GlassCard';
import { predictionService } from '../services/api';
import { Activity, Sparkles, AlertCircle, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';

export const PredictPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);

    // Simulate animated step progression for smooth UX
    try {
      setCurrentStep('Normalizing image resolution to 224x224...');
      await new Promise((r) => setTimeout(r, 300));
      
      setCurrentStep('Applying 3x3 Median Blur noise filter...');
      await new Promise((r) => setTimeout(r, 300));
      
      setCurrentStep('Executing LAB CLAHE contrast enhancement...');
      await new Promise((r) => setTimeout(r, 300));
      
      setCurrentStep('Extracting 16-dimensional RGB/HSV & GLCM features...');
      await new Promise((r) => setTimeout(r, 300));
      
      setCurrentStep('Running XGBoost classification inference engine...');
      const record = await predictionService.predict(selectedFile);

      // Navigate to detailed results page with state or ID
      navigate(`/results/${record.id}`, { state: { record } });
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to complete analysis. Please try again.');
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider">
          <Activity className="w-4 h-4" />
          <span>Real-time Inference</span>
        </div>
        <h1 className="font-outfit text-4xl font-extrabold text-white">
          Salt Iodine Level Analysis
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Upload a high-resolution image of a colourimetric spot-test sample for automated classification.
        </p>
      </div>

      <GlassCard glow="sky" className="space-y-6">
        
        {/* Upload Container */}
        <FileUpload
          selectedFile={selectedFile}
          onFileSelect={(file) => {
            setSelectedFile(file);
            setError(null);
          }}
          onClear={() => setSelectedFile(null)}
          isAnalyzing={isAnalyzing}
        />

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Step Overlay */}
        {isAnalyzing && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-sky-500/30 space-y-4 text-center">
            <div className="flex items-center justify-center space-x-3">
              <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
              <span className="font-outfit font-bold text-lg text-white">Processing Image Pipeline</span>
            </div>
            <p className="text-sm font-medium text-sky-300 animate-pulse">{currentStep}</p>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 h-full w-full animate-pulse" />
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className={`w-full py-4 px-6 rounded-xl font-outfit font-bold text-base flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg ${
              !selectedFile || isAnalyzing
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-sky-500/25 hover:shadow-sky-500/40 transform hover:-translate-y-0.5'
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Running XGBoost Model...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analyze Iodine Concentration</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

      </GlassCard>

      {/* Guidelines Box */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-400">
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
          <span className="font-semibold text-slate-200 block">Lighting Conditions</span>
          <p>Ensure even ambient lighting. CLAHE automatic illumination correction handles minor shade variations.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
          <span className="font-semibold text-slate-200 block">Focus & Clarity</span>
          <p>Capture the spot test area in clear focus. Avoid severe blur or heavy shadow gradients.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1">
          <span className="font-semibold text-slate-200 block">Instant Verification</span>
          <p>Results yield detailed class probabilities, feature metrics, and downloadable PDF reports.</p>
        </div>
      </div>

    </div>
  );
};
