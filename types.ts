export enum AppStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  TRANSLATING = 'TRANSLATING',
  REBUILDING = 'REBUILDING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface SlideData {
  id: string;
  index: number;
  originalText: string[];
  translatedText: string[];
}

export interface TranslationConfig {
  targetLanguage: string;
  tone: 'professional' | 'casual' | 'concise';
}

export interface ProcessingStats {
  totalSlides: number;
  processedSlides: number;
  totalCharacters: number;
}
