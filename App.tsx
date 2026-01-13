import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ProcessingView } from './components/ProcessingView';
import { AppStatus, SlideData, TranslationConfig } from './types';
import { PPTXProcessor } from './services/pptxProcessor';
import { Settings, Download, RefreshCw, FileText } from 'lucide-react';

export default function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [processedSlides, setProcessedSlides] = useState<SlideData[]>([]);
  const [totalSlides, setTotalSlides] = useState(0);
  const [processor, setProcessor] = useState<PPTXProcessor | null>(null);
  
  // Configuration State
  const [config, setConfig] = useState<TranslationConfig>({
    targetLanguage: 'English',
    tone: 'professional'
  });

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus(AppStatus.PARSING);
    
    const pptx = new PPTXProcessor();
    setProcessor(pptx);
    
    try {
      await pptx.loadFile(selectedFile);
      const stats = pptx.getStats();
      setTotalSlides(stats.slideCount);
      setStatus(AppStatus.IDLE); // Ready to translate
    } catch (error) {
      console.error(error);
      alert("Error parsing PPTX file. Please make sure it is a valid PowerPoint file.");
      setStatus(AppStatus.ERROR);
    }
  };

  const startTranslation = async () => {
    if (!processor || !file) return;
    
    setStatus(AppStatus.TRANSLATING);
    setProcessedSlides([]);

    try {
      await processor.processSlides(
        config.targetLanguage,
        config.tone,
        (count, slideData) => {
          setProcessedSlides(prev => [...prev, slideData]);
        }
      );
      
      setStatus(AppStatus.COMPLETED);
    } catch (error) {
      console.error(error);
      alert("An error occurred during translation.");
      setStatus(AppStatus.ERROR);
    }
  };

  const downloadFile = async () => {
    if (!processor) return;
    const blob = await processor.generateFile();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translated_${file?.name || 'presentation.pptx'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setProcessedSlides([]);
    setStatus(AppStatus.IDLE);
    setProcessor(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Intro Section - Only show when no file is selected */}
        {!file && (
          <div className="mb-12 text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
              Translate PowerPoint files, <br />
              <span className="text-indigo-600">keep the design.</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Our AI intelligently recognizes text boxes, translates content, and preserves your 
              fonts, sizes, and layout. Perfect for multilingual business presentations.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Controls & Upload */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. Upload Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
               {!file ? (
                 <UploadZone onFileSelect={handleFileSelect} isProcessing={status !== AppStatus.IDLE && status !== AppStatus.ERROR} />
               ) : (
                 <div className="p-4 border border-indigo-100 bg-indigo-50/50 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="bg-indigo-100 p-2 rounded-lg">
                        <FileText className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{totalSlides} Slides detected</p>
                      </div>
                    </div>
                    {status !== AppStatus.TRANSLATING && status !== AppStatus.COMPLETED && (
                       <button onClick={reset} className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-red-500 transition-colors">
                         <RefreshCw className="w-4 h-4" />
                       </button>
                    )}
                 </div>
               )}
            </div>

            {/* 2. Settings Card */}
            {file && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-in slide-in-from-left-4 duration-500">
                <div className="flex items-center gap-2 mb-6">
                  <Settings className="w-5 h-5 text-slate-400" />
                  <h3 className="font-bold text-slate-800">Translation Settings</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Target Language</label>
                    <select 
                      disabled={status === AppStatus.TRANSLATING || status === AppStatus.COMPLETED}
                      className="w-full rounded-lg border-slate-200 text-slate-700 focus:ring-indigo-500 focus:border-indigo-500 p-2.5 bg-slate-50"
                      value={config.targetLanguage}
                      onChange={(e) => setConfig({...config, targetLanguage: e.target.value})}
                    >
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                      <option value="German">German</option>
                      <option value="Chinese (Simplified)">Chinese (Simplified)</option>
                      <option value="Japanese">Japanese</option>
                      <option value="Portuguese">Portuguese</option>
                      <option value="Italian">Italian</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Tone</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['professional', 'casual', 'concise'] as const).map((t) => (
                        <button
                          key={t}
                          disabled={status === AppStatus.TRANSLATING || status === AppStatus.COMPLETED}
                          onClick={() => setConfig({...config, tone: t})}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all
                            ${config.tone === t 
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' 
                              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                            }
                          `}
                        >
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4">
                    {status === AppStatus.IDLE || status === AppStatus.PARSING ? (
                       <button
                        onClick={startTranslation}
                        disabled={status === AppStatus.PARSING}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        Start Translation
                      </button>
                    ) : status === AppStatus.COMPLETED ? (
                      <button
                        onClick={downloadFile}
                        className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-200 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                      >
                        <Download className="w-5 h-5" />
                        Download PPTX
                      </button>
                    ) : (
                      <button disabled className="w-full py-3 px-4 bg-slate-100 text-slate-400 font-bold rounded-xl cursor-not-allowed">
                        Processing...
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Visualization */}
          <div className="lg:col-span-8">
            {file ? (
              <ProcessingView 
                slides={processedSlides} 
                totalSlides={totalSlides} 
                processedCount={processedSlides.length}
                isComplete={status === AppStatus.COMPLETED}
              />
            ) : (
              // Empty State Placeholder
              <div className="hidden lg:flex h-[500px] border-2 border-dashed border-slate-200 rounded-2xl items-center justify-center bg-white/50">
                 <div className="text-center opacity-40">
                    <div className="w-64 h-40 bg-slate-200 rounded-lg mx-auto mb-4 transform rotate-3"></div>
                    <p className="font-medium text-slate-400">Preview will appear here</p>
                 </div>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
