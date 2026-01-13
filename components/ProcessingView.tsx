import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { SlideData } from '../types';

interface ProcessingViewProps {
  slides: SlideData[];
  totalSlides: number;
  processedCount: number;
  isComplete: boolean;
}

export const ProcessingView: React.FC<ProcessingViewProps> = ({ 
  slides, 
  totalSlides, 
  processedCount,
  isComplete
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [slides]);

  const progressPercentage = Math.round((processedCount / (totalSlides || 1)) * 100);

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col h-[600px]">
      {/* Header / Progress Bar */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {isComplete ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span>Translation Complete</span>
                </>
              ) : (
                <>
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                  <span>Processing Slides...</span>
                </>
              )}
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              Analyzing text boxes and maintaining layout structure.
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold text-indigo-600">{progressPercentage}%</span>
            <span className="text-slate-400 text-sm ml-1">done</span>
          </div>
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Live Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {slides.length === 0 && (
          <div className="h-full flex items-center justify-center text-slate-400 flex-col gap-3">
            <Loader2 className="w-8 h-8 animate-spin opacity-50" />
            <p>Waiting for slide analysis...</p>
          </div>
        )}

        {slides.map((slide) => (
          <div key={slide.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-50">
              <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded">
                SLIDE {slide.index}
              </span>
            </div>
            
            <div className="space-y-3">
              {slide.originalText.slice(0, 3).map((text, idx) => (
                <div key={idx} className="grid grid-cols-[1fr,auto,1fr] gap-4 items-start text-sm">
                  <div className="text-slate-500 line-clamp-2 bg-slate-50 p-2 rounded border border-slate-100">
                    {text}
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 mt-2 shrink-0" />
                  <div className="text-indigo-900 font-medium line-clamp-2 bg-indigo-50/50 p-2 rounded border border-indigo-100/50">
                    {slide.translatedText[idx] || "..."}
                  </div>
                </div>
              ))}
              {slide.originalText.length > 3 && (
                <div className="text-center text-xs text-slate-400 italic pt-2">
                  + {slide.originalText.length - 3} more text blocks
                </div>
              )}
               {slide.originalText.length === 0 && (
                <div className="text-center text-xs text-slate-400 italic">
                  No text found on this slide.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
