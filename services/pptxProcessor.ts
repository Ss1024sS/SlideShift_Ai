import JSZip from 'jszip';
import { translateBatch } from './geminiService';
import { SlideData } from '../types';

// Regex to find text within PowerPoint XML: <a:t>TEXT CONTENT</a:t>
// We map over matches to preserve structure.
const TEXT_NODE_REGEX = /<a:t>(.*?)<\/a:t>/g;

export class PPTXProcessor {
  private zip: JSZip;
  private slideFiles: { path: string; content: string }[] = [];

  constructor() {
    this.zip = new JSZip();
  }

  async loadFile(file: File): Promise<void> {
    this.zip = await JSZip.loadAsync(file);
    
    // Identify slide files
    this.slideFiles = [];
    this.zip.forEach((relativePath, zipEntry) => {
      if (relativePath.match(/^ppt\/slides\/slide\d+\.xml$/)) {
        this.slideFiles.push({ path: relativePath, content: '' });
      }
    });

    // Sort slides naturally (slide1, slide2, slide10)
    this.slideFiles.sort((a, b) => {
      const numA = parseInt(a.path.match(/\d+/)![0]);
      const numB = parseInt(b.path.match(/\d+/)![0]);
      return numA - numB;
    });

    // Load content
    for (const slide of this.slideFiles) {
      slide.content = await this.zip.file(slide.path)!.async('string');
    }
  }

  async processSlides(
    targetLang: string, 
    tone: string,
    onProgress: (processedCount: number, currentSlide: SlideData) => void
  ): Promise<void> {
    let processedCount = 0;

    for (let i = 0; i < this.slideFiles.length; i++) {
      const slide = this.slideFiles[i];
      const originalXml = slide.content;
      
      // 1. Extract Text
      const textMatches: string[] = [];
      let match;
      // Reset regex index
      TEXT_NODE_REGEX.lastIndex = 0;
      
      while ((match = TEXT_NODE_REGEX.exec(originalXml)) !== null) {
        textMatches.push(match[1]);
      }

      // If no text, skip translation but count progress
      if (textMatches.length === 0) {
        processedCount++;
        onProgress(processedCount, {
          id: slide.path,
          index: i + 1,
          originalText: [],
          translatedText: []
        });
        continue;
      }

      // 2. Translate Batch
      const translatedTexts = await translateBatch(textMatches, targetLang, tone);

      // 3. Replace Text in XML
      // We rebuild the string by replacing matches sequentially
      let newXml = originalXml;
      let offsetAdjustment = 0;
      
      // We need to re-run regex or use a replacement strategy that guarantees order.
      // Since we extracted in order, we can replace in order. 
      // However, simple string replacement is dangerous if duplicates exist.
      // A safer way is to split by regex and reconstruct.
      
      const parts = originalXml.split(TEXT_NODE_REGEX); 
      // parts[0] is before first match
      // parts[1] is the first captured group (the text)
      // parts[2] is between first and second match
      // parts[3] is second captured group...
      
      let reconstructedXml = "";
      let translationIndex = 0;

      for (let j = 0; j < parts.length; j++) {
        reconstructedXml += parts[j];
        
        // Every odd index in `parts` (when split by capturing group) was a match content.
        // But wait, split keeps the separator if captured? Yes.
        // Logic: 
        // "<a>Hello</a><b>World</b>".split(/<a>(.*?)<\/a>/)
        // -> ["", "Hello", "<b>World</b>"] -- Wait, regex split behavior varies.
        
        // Let's stick to a robust replacement loop using the original matches to locate position is hard due to duplicates.
        // Better strategy: Use a cursor.
      }
      
      // Robust Replacement Strategy:
      let cursor = 0;
      let builtXml = "";
      // Reset regex for fresh iteration to find positions
      const matches = Array.from(originalXml.matchAll(TEXT_NODE_REGEX));
      
      for (let m = 0; m < matches.length; m++) {
        const matchObj = matches[m];
        const originalStr = matchObj[0]; // <a:t>Content</a:t>
        const innerText = matchObj[1];
        const startIndex = matchObj.index!;
        
        // Append everything before this match since last cursor
        builtXml += originalXml.substring(cursor, startIndex);
        
        // Append translated tag
        const translatedContent = translatedTexts[m] || innerText; // Fallback
        builtXml += `<a:t>${translatedContent}</a:t>`;
        
        cursor = startIndex + originalStr.length;
      }
      // Append remaining XML
      builtXml += originalXml.substring(cursor);
      
      // Update the slide content in memory
      this.slideFiles[i].content = builtXml;

      processedCount++;
      onProgress(processedCount, {
        id: slide.path,
        index: i + 1,
        originalText: textMatches,
        translatedText: translatedTexts
      });
    }
  }

  async generateFile(): Promise<Blob> {
    // Write modified XMLs back to zip
    for (const slide of this.slideFiles) {
      this.zip.file(slide.path, slide.content);
    }
    return await this.zip.generateAsync({ type: 'blob' });
  }
  
  getStats(): { slideCount: number } {
    return { slideCount: this.slideFiles.length };
  }
}
