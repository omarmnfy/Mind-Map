# 🧠 AI-Powered Interactive Mind Map

An intelligent, interactive mind mapping application built with React, TypeScript, and React Flow. Now featuring **AI-powered mind map generation** from uploaded documents!

## ✨ Features

### � **NEW: AI Mind Map Generation**
- **Upload documents** (PDF, DOCX, TXT) and automatically generate mind maps
- **Intelligent text analysis** extracts key concepts and creates hierarchical structures
- **Smart topic extraction** identifies main themes and subtopics
- **Automatic node positioning** creates visually balanced mind maps

### 🎯 **Core Mind Mapping**
- **Interactive nodes** with drag-and-drop functionality
- **Smooth curved connections** between related concepts
- **Hierarchical structure** with unlimited depth
- **Real-time editing** with double-click to edit node text
- **Dynamic node addition** - add child nodes to any existing node
- **Smart deletion** - remove nodes while preserving map structure

### 🎨 **Professional Design**
- **Clean, modern interface** with professional blue color scheme
- **Responsive layout** that works on all screen sizes
- **Smooth animations** and hover effects
- **Intuitive controls** with helpful tooltips

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mind-map
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:5173`

## 🎯 How to Use

### Creating Mind Maps Manually

1. **Start with the central node** - Click on "Central Idea" to edit the main topic
2. **Add child nodes** - Select any node and click the `+` button to add children
3. **Edit nodes** - Double-click any node to edit its text
4. **Delete nodes** - Select a node and click the trash icon (root node is protected)
5. **Rearrange** - Drag nodes to reposition them on the canvas

### 🤖 AI-Powered Mind Map Generation

1. **Click the "AI Generate" button** in the top-right controls
2. **Upload your document**:
   - **Supported formats**: PDF, DOCX, TXT
   - **File size**: Up to 10MB recommended
   - **Content**: Text-heavy documents work best

3. **Review the extracted text** in the preview window
4. **Generate your mind map** - Click "Generate Mind Map" 
5. **Customize and expand** - Use manual tools to refine the AI-generated structure

### 💡 Tips for Best AI Results

- **Use text-rich documents** (research papers, articles, reports)
- **Ensure clear document structure** with headings and paragraphs
- **For PDFs**: Text-based PDFs work better than scanned images
- **For best results**: Documents with 500-5000 words are ideal
5. **Move Nodes**: Click and drag nodes to reposition them
6. **Delete Nodes**: Select a node and click the delete button (trash icon)

### Advanced Features

- **Export Mind Map**: Click the "Export" button to download your mind map as a JSON file
- **Import Mind Map**: Click the "Import" button to load a previously saved mind map
- **Reset**: Click the "Reset" button to start over with a fresh mind map
- **Mini Map**: Use the mini map in the bottom-left to navigate large mind maps
- **Zoom Controls**: Use the controls in the bottom-left to zoom in/out and fit the view

## Technology Stack

- **React 18**: Modern React with hooks and functional components
- **TypeScript**: Type-safe development
- **React Flow**: Powerful library for node-based interfaces
- **Vite**: Fast build tool and development server
- **Lucide React**: Beautiful, customizable icons

## Project Structure

```
src/
├── components/
│   ├── MindMap.tsx          # Main mind map component
│   ├── MindMap.css          # Mind map styles
│   ├── MindMapNode.tsx      # Custom node component
│   └── MindMapNode.css      # Node-specific styles
├── types/
│   └── mindmap.ts           # TypeScript type definitions
├── App.tsx                  # Main application component
├── App.css                  # Application styles
├── index.css                # Global styles
└── main.tsx                 # Application entry point
```

## Customization

### Adding New Node Types

You can extend the mind map by creating new node types:

1. Create a new component in `src/components/`
2. Register it in the `nodeTypes` object in `MindMap.tsx`
3. Update the type definitions in `src/types/mindmap.ts`

### Styling

The application uses CSS modules and custom properties. You can customize:

- Node colors in `MindMapNode.css`
- Layout and controls in `MindMap.css`
- Global styles in `index.css`

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have questions, please feel free to open an issue in the repository.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
