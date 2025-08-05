import React, { useState } from 'react';
import { Upload, Brain, FileText, X } from 'lucide-react';
import { FileProcessor, type DocumentContent } from '../utils/fileProcessor';
import { AIService, type MindMapData } from '../services/aiService';
import './AIUpload.css';

interface AIUploadProps {
  onMindMapGenerated: (mindMapData: MindMapData) => void;
  onClose: () => void;
}

export const AIUpload: React.FC<AIUploadProps> = ({ onMindMapGenerated, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [documentContent, setDocumentContent] = useState<DocumentContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setError(null);
    setIsProcessing(true);

    try {
      console.log('Processing file:', file.name);
      const content = await FileProcessor.processFile(file);
      setDocumentContent(content);
      console.log('File processed successfully:', content.fileName);
    } catch (err) {
      console.error('File processing error:', err);
      setError(err instanceof Error ? err.message : 'Failed to process file');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateMindMap = async () => {
    if (!documentContent) return;

    setIsProcessing(true);
    setError(null);

    try {
      console.log('Generating mind map from text...');
      const mindMapData = await AIService.generateMindMapFromText(documentContent.text);
      console.log('Mind map generated successfully');
      onMindMapGenerated(mindMapData);
      onClose();
    } catch (err) {
      console.error('Mind map generation error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate mind map');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetUpload = () => {
    setUploadedFile(null);
    setDocumentContent(null);
    setError(null);
    setIsProcessing(false);
  };

  return (
    <div className="ai-upload-overlay">
      <div className="ai-upload-modal">
        <div className="ai-upload-header">
          <div className="ai-upload-title">
            <Brain size={24} />
            <h2>AI Mind Map Generator</h2>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="ai-upload-content">
          {!uploadedFile && (
            <div className="upload-area">
              <Upload size={48} />
              <h3>Upload Your Document</h3>
              <p>Upload a PDF, DOCX, or TXT file and we'll create a mind map for you!</p>
              <label className="upload-btn">
                <FileText size={16} />
                Choose File
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <div className="supported-formats">
                <span>Supported formats: PDF, DOCX, TXT</span>
              </div>
            </div>
          )}

          {uploadedFile && !documentContent && isProcessing && (
            <div className="processing-state">
              <div className="spinner"></div>
              <h3>Processing Document...</h3>
              <p>Extracting text from {uploadedFile.name}</p>
            </div>
          )}

          {documentContent && (
            <div className="document-preview">
              <div className="document-info">
                <FileText size={20} />
                <div>
                  <h3>{documentContent.fileName}</h3>
                  <p>File type: {documentContent.fileType.toUpperCase()}</p>
                  <p>Text length: {documentContent.text.length} characters</p>
                </div>
              </div>

              <div className="text-preview">
                <h4>Document Preview:</h4>
                <div className="text-content">
                  {documentContent.text.substring(0, 500)}
                  {documentContent.text.length > 500 && '...'}
                </div>
              </div>

              <div className="action-buttons">
                <button onClick={resetUpload} className="secondary-btn">
                  Upload Different File
                </button>
                <button 
                  onClick={handleGenerateMindMap} 
                  className="primary-btn"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="button-spinner"></div>
                      Generating Mind Map...
                    </>
                  ) : (
                    <>
                      <Brain size={16} />
                      Generate Mind Map
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={resetUpload} className="retry-btn">
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
