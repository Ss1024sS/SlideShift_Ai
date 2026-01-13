import React, { useRef, useState } from 'react';
import { UploadCloud, FileType, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

// 50MB limit in bytes
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndPass(e.target.files[0]);
    }
  };

  const validateAndPass = (file: File) => {
    // 1. Check file extension
    if (!file.name.endsWith('.pptx')) {
      alert("Format not supported. Please upload a valid .pptx file.");
      return;
    }

    // 2. Check file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      alert(`File is too large (${sizeInMB}MB). The maximum supported size is 50MB to ensure browser stability.`);
      return;
    }

    onFileSelect(file);
  };

  return (
    <div 
      className={`relative group rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer
        ${isDragging ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={inputRef} 
        className="hidden" 
        accept=".pptx"
        onChange={handleChange}
      />
      
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-indigo-100' : 'bg-slate-100 group-hover:bg-indigo-50'}`}>
          <UploadCloud className={`w-10 h-10 ${isDragging ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          Drop your PowerPoint here
        </h3>
        <p className="text-slate-500 max-w-sm mx-auto mb-6">
          Support for .pptx files. We'll translate the content while keeping your layout and styles intact.
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
          <FileType className="w-4 h-4" />
          <span>Maximum file size: 50MB</span>
        </div>
      </div>
    </div>
  );
};