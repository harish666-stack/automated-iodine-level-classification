import React, { useState, useRef } from 'react';
import { UploadCloud, FileImage, X, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
  isAnalyzing?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  selectedFile,
  onClear,
  isAnalyzing = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndPassFile = (file: File) => {
    setError(null);
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      setError('Please upload a valid JPG or PNG image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('Image size should be less than 10MB.');
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndPassFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndPassFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setError(null);
    onClear();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full space-y-4">
      {error && (
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-300 ${
            isDragOver
              ? 'border-sky-400 bg-sky-500/10 scale-[1.01]'
              : 'border-slate-700 hover:border-sky-500/50 bg-slate-900/40 hover:bg-slate-900/60'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept="image/jpeg,image/png,image/jpg"
            className="hidden"
          />
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h3 className="font-outfit font-semibold text-lg text-slate-100 mb-1">
            Drag & Drop Salt Sample Image
          </h3>
          <p className="text-sm text-slate-400 mb-4">
            Supports JPG, JPEG, or PNG (Max 10MB)
          </p>
          <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
            Browse File
          </span>
        </div>
      ) : (
        <div className="relative rounded-2xl bg-slate-900/80 border border-slate-700/80 p-4 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
          {previewUrl && (
            <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shrink-0">
              <img src={previewUrl} alt="Sample Preview" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex-1 text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start space-x-2">
              <FileImage className="w-4 h-4 text-sky-400" />
              <span className="font-semibold text-slate-200 text-sm truncate max-w-[200px] sm:max-w-xs">
                {selectedFile.name}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Size: {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
            <p className="text-xs text-emerald-400 font-medium">
              Image ready for colourimetric analysis
            </p>
          </div>

          {!isAnalyzing && (
            <button
              onClick={handleRemove}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
              title="Remove File"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
