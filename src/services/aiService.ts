import { type Node, type Edge } from '@xyflow/react';

export interface MindMapData {
  nodes: Node[];
  edges: Edge[];
}

export interface AIAnalysisResult {
  mainTopic: string;
  subtopics: Array<{
    title: string;
    details: string[];
    level: number;
  }>;
}

export class AIService {
  // Simple AI-like text analysis without external API
  static async generateMindMapFromText(text: string): Promise<MindMapData> {
    try {
      // Analyze the text to extract key concepts
      const analysis = this.analyzeText(text);
      
      // Generate mind map structure
      const mindMapData = this.createMindMapFromAnalysis(analysis);
      
      return mindMapData;
    } catch (error) {
      console.error('Error generating mind map:', error);
      throw new Error('Failed to generate mind map from text');
    }
  }

  private static analyzeText(text: string): AIAnalysisResult {
    // Clean and prepare text
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 15);
    const words = text.toLowerCase().match(/\b\w{4,}\b/g) || [];
    
    // Enhanced common words list
    const commonWords = new Set([
      'this', 'that', 'with', 'have', 'will', 'from', 'they', 'know', 'want', 
      'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 
      'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 
      'them', 'well', 'were', 'also', 'used', 'more', 'can', 'said', 'each',
      'which', 'their', 'would', 'there', 'could', 'other', 'after', 'first',
      'work', 'these', 'being', 'through', 'where', 'while', 'still', 'should'
    ]);
    
    // Count word frequency with better filtering
    const wordFreq: { [key: string]: number } = {};
    words.forEach(word => {
      if (!commonWords.has(word) && word.length > 3) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });
    
    // Get high-quality keywords (appear multiple times)
    const keyWords = Object.entries(wordFreq)
      .filter(([, freq]) => freq >= 2) // Must appear at least twice
      .sort(([,a], [,b]) => b - a)
      .slice(0, 6) // Limit to 6 main topics for better organization
      .map(([word]) => word);

    // Extract main topic from first meaningful sentence or create from content
    const mainTopic = this.extractMainTopic(sentences[0] || text.substring(0, 100));
    
    // Create more meaningful subtopics
    const subtopics = this.createSubtopics(keyWords, sentences, text);
    
    return {
      mainTopic,
      subtopics
    };
  }

  private static extractMainTopic(firstSentence: string): string {
    // Clean and shorten the first sentence to create a main topic
    const cleaned = firstSentence.replace(/^\W+/, '').trim();
    const words = cleaned.split(' ').slice(0, 4); // Take first 4 words
    return words.join(' ') || 'Document Analysis';
  }

  private static createSubtopics(keyWords: string[], sentences: string[], fullText: string): AIAnalysisResult['subtopics'] {
    const subtopics: AIAnalysisResult['subtopics'] = [];
    
    // Create main level 1 topics from keywords with better context
    keyWords.forEach((word) => {
      const relatedSentences = sentences
        .filter(sentence => sentence.toLowerCase().includes(word))
        .slice(0, 2) // Limit to most relevant sentences
        .map(s => s.trim().substring(0, 60) + (s.length > 60 ? '...' : ''));
      
      // Create more descriptive titles
      const title = this.createDescriptiveTitle(word, relatedSentences, fullText);
      
      subtopics.push({
        title,
        details: relatedSentences.length > 0 ? relatedSentences : [word],
        level: 1
      });
    });

    // Create fewer but more meaningful level 2 subtopics
    const level2Count = Math.min(subtopics.length * 2, 8); // Max 8 level 2 topics
    const selectedLevel1 = subtopics.slice(0, Math.min(4, subtopics.length)); // Only from first 4 level 1 topics
    
    selectedLevel1.forEach((_, parentIndex) => {
      const parentWord = keyWords[parentIndex];
      if (!parentWord) return;
      
      // Find related concepts for this parent topic
      const relatedConcepts = this.findRelatedConcepts(parentWord, fullText, keyWords);
      
      relatedConcepts.slice(0, 2).forEach((concept) => {
        if (subtopics.length < level2Count + subtopics.filter(s => s.level === 1).length) {
          subtopics.push({
            title: concept.title,
            details: [concept.detail],
            level: 2
          });
        }
      });
    });

    return subtopics.slice(0, 14); // Limit total topics for better visualization
  }

  private static createDescriptiveTitle(keyword: string, _sentences: string[], fullText: string): string {
    // Try to find compound phrases containing the keyword
    const phrases = fullText.match(new RegExp(`\\b\\w+\\s+${keyword}\\b|\\b${keyword}\\s+\\w+\\b`, 'gi')) || [];
    
    if (phrases.length > 0) {
      const bestPhrase = phrases[0];
      if (bestPhrase) {
        return this.capitalizeWords(bestPhrase);
      }
    }
    
    return this.capitalizeWords(keyword);
  }

  private static findRelatedConcepts(parentWord: string, fullText: string, allKeywords: string[]): Array<{title: string, detail: string}> {
    const concepts: Array<{title: string, detail: string}> = [];
    
    // Find sentences containing the parent word
    const relevantSentences = fullText.split(/[.!?]+/)
      .filter(sentence => sentence.toLowerCase().includes(parentWord))
      .slice(0, 3);
    
    relevantSentences.forEach(sentence => {
      // Extract other keywords from the same sentence
      const sentenceWords = sentence.toLowerCase().match(/\b\w{4,}\b/g) || [];
      const relatedKeywords = sentenceWords.filter(word => 
        allKeywords.includes(word) && word !== parentWord
      );
      
      if (relatedKeywords.length > 0) {
        const relatedWord = relatedKeywords[0];
        concepts.push({
          title: this.capitalizeWords(relatedWord),
          detail: sentence.trim().substring(0, 50) + '...'
        });
      }
    });
    
    return concepts.slice(0, 2); // Max 2 concepts per parent
  }

  private static capitalizeWords(text: string): string {
    return text.replace(/\b\w+/g, word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    );
  }

  private static createMindMapFromAnalysis(analysis: AIAnalysisResult): MindMapData {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    
    // Create root node at center
    const rootNode: Node = {
      id: '1',
      type: 'mindMapNode',
      position: { x: 400, y: 300 },
      data: { 
        label: analysis.mainTopic,
        level: 0
      },
    };
    nodes.push(rootNode);
    
    // Separate level 1 and level 2 subtopics
    const level1Topics = analysis.subtopics.filter(s => s.level === 1);
    const level2Topics = analysis.subtopics.filter(s => s.level === 2);
    
    let nodeId = 2;
    const level1NodeIds: string[] = [];
    
    // Create level 1 nodes in organized radial pattern
    level1Topics.forEach((subtopic, index) => {
      const totalLevel1 = level1Topics.length;
      
      // Use a more organized radial layout
      const angle = (index * 2 * Math.PI) / totalLevel1;
      const radius = 280; // Increased radius for better spacing
      
      // Calculate position with better spacing
      const x = 400 + Math.cos(angle) * radius;
      const y = 300 + Math.sin(angle) * radius;
      
      const currentNodeId = nodeId.toString();
      level1NodeIds.push(currentNodeId);
      
      const node: Node = {
        id: currentNodeId,
        type: 'mindMapNode',
        position: { x, y },
        data: { 
          label: subtopic.title,
          level: 1
        },
      };
      nodes.push(node);
      
      // Create edge to root
      const edge: Edge = {
        id: `e1-${currentNodeId}`,
        source: '1',
        target: currentNodeId,
        type: 'bezier',
        animated: false,
        style: { stroke: '#4f46e5', strokeWidth: 3 },
        data: { level: 1 },
      };
      edges.push(edge);
      
      nodeId++;
    });
    
    // Create level 2 nodes with organized branching
    level2Topics.forEach((subtopic, index) => {
      const parentIndex = Math.floor(index / 2) % level1NodeIds.length;
      const parentNodeId = level1NodeIds[parentIndex];
      const parentNode = nodes.find(n => n.id === parentNodeId);
      
      if (!parentNode) return;
      
      // Calculate child position relative to parent
      const childrenForParent = level2Topics.filter((_, i) => 
        Math.floor(i / 2) % level1NodeIds.length === parentIndex
      );
      const childIndex = index % 2;
      const totalChildren = Math.min(childrenForParent.length, 2); // Max 2 children per parent
      
      if (childIndex >= totalChildren) return;
      
      // Position children around parent in a more organized way
      const angleOffset = (childIndex - (totalChildren - 1) / 2) * (Math.PI / 4); // 45-degree spread
      const parentAngle = Math.atan2(
        parentNode.position.y - 300, 
        parentNode.position.x - 400
      );
      const childAngle = parentAngle + angleOffset;
      const childRadius = 150; // Distance from parent
      
      const x = parentNode.position.x + Math.cos(childAngle) * childRadius;
      const y = parentNode.position.y + Math.sin(childAngle) * childRadius;
      
      const currentNodeId = nodeId.toString();
      
      const node: Node = {
        id: currentNodeId,
        type: 'mindMapNode',
        position: { x, y },
        data: { 
          label: subtopic.title,
          level: 2
        },
      };
      nodes.push(node);
      
      // Create edge to parent
      const edge: Edge = {
        id: `e${parentNodeId}-${currentNodeId}`,
        source: parentNodeId,
        target: currentNodeId,
        type: 'bezier',
        animated: false,
        style: { stroke: '#6b7280', strokeWidth: 2 },
        data: { level: 2 },
      };
      edges.push(edge);
      
      nodeId++;
    });
    
    return { nodes, edges };
  }
}
