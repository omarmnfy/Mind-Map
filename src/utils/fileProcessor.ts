import mammoth from 'mammoth';

export interface DocumentContent {
  text: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
}

export class FileProcessor {
  static async processPDF(file: File): Promise<DocumentContent> {
    try {
      // For browser environment, we'll provide instructions for now
      // In production, you'd want to use a service like PDF.js or server-side processing
      const text = `PDF processing requires server-side implementation. 
      
For now, please:
1. Open your PDF file
2. Copy the text content
3. Create a .txt file with the content
4. Upload the .txt file instead

We'll implement full PDF processing in a future update.`;
      
      return {
        text,
        fileName: file.name,
        fileType: 'pdf'
      };
    } catch (error) {
      console.error('Error processing PDF:', error);
      throw new Error('Failed to process PDF file');
    }
  }

  static async processDOCX(file: File): Promise<DocumentContent> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      
      return {
        text: result.value,
        fileName: file.name,
        fileType: 'docx'
      };
    } catch (error) {
      console.error('Error processing DOCX:', error);
      throw new Error('Failed to process DOCX file');
    }
  }

  static async processTXT(file: File): Promise<DocumentContent> {
    try {
      const text = await file.text();
      
      return {
        text,
        fileName: file.name,
        fileType: 'txt'
      };
    } catch (error) {
      console.error('Error processing TXT:', error);
      throw new Error('Failed to process text file');
    }
  }

  static async processFile(file: File): Promise<DocumentContent> {
    const fileType = this.getFileType(file.name);
    
    switch (fileType) {
      case 'pdf':
        return this.processPDF(file);
      case 'docx':
        return this.processDOCX(file);
      case 'txt':
        return this.processTXT(file);
      default:
        throw new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
    }
  }

  private static getFileType(fileName: string): 'pdf' | 'docx' | 'txt' | 'unsupported' {
    const extension = fileName.toLowerCase().split('.').pop();
    
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'docx':
        return 'docx';
      case 'txt':
        return 'txt';
      default:
        return 'unsupported';
    }
  }
}
