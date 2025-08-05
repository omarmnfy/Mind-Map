import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  MiniMap,
  Panel,
  BackgroundVariant,
} from '@xyflow/react';
import { Plus, Download, Upload, RotateCcw, Brain } from 'lucide-react';
import { MindMapNodeComponent } from './MindMapNode';
import { AIUpload } from './AIUpload';
import { type MindMapData } from '../services/aiService';
import '@xyflow/react/dist/style.css';
import './MindMap.css';
import './MindMapEdges.css';

// Initial nodes and edges
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'mindMapNode',
    position: { x: 400, y: 200 },
    data: { label: 'Central Idea', level: 0 },
  },
];

const initialEdges: Edge[] = [];

// Custom node types
const nodeTypes = {
  mindMapNode: MindMapNodeComponent,
};

interface MindMapProps {
  className?: string;
}

export const MindMap: React.FC<MindMapProps> = ({ className }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showAIUpload, setShowAIUpload] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addChildNode = useCallback((parentId: string) => {
    const newNodeId = Date.now().toString();
    
    setNodes((currentNodes) => {
      const parentNode = currentNodes.find(node => node.id === parentId);
      if (!parentNode) return currentNodes;

      const parentData = parentNode.data as any;
      
      // Create the new node with proper callbacks
      const newNode: Node = {
        id: newNodeId,
        type: 'mindMapNode',
        position: { 
          x: parentNode.position.x + 200, 
          y: parentNode.position.y + Math.random() * 100 - 50 
        },
        data: { 
          label: `New Node`,
          level: (parentData.level || 0) + 1,
          onAddChild: (nodeId: string) => {
            console.log('Adding child to:', nodeId);
            addChildNode(nodeId);
          },
          onDeleteNode: (nodeId: string) => {
            console.log('Deleting node:', nodeId);
            deleteNode(nodeId);
          },
        },
      };

      return [...currentNodes, newNode];
    });

    setEdges((currentEdges) => {
      const newEdge: Edge = {
        id: `e${parentId}-${newNodeId}`,
        source: parentId,
        target: newNodeId,
        type: 'bezier',
        animated: false,
        style: { stroke: '#6b7280', strokeWidth: 2 },
      };
      return [...currentEdges, newEdge];
    });
  }, [setNodes, setEdges]);

  const deleteNode = useCallback((nodeId: string) => {
    console.log('Delete function called for:', nodeId);
    if (nodeId === '1') {
      console.log('Cannot delete root node');
      return; // Don't delete the root node
    }
    
    setNodes((nds) => nds.filter(node => node.id !== nodeId));
    setEdges((eds) => eds.filter(edge => edge.source !== nodeId && edge.target !== nodeId));
  }, [setNodes, setEdges]);

  // Initialize only the root node with callbacks on mount
  React.useEffect(() => {
    setNodes((nds) => nds.map(node => ({
      ...node,
      data: {
        ...node.data,
        onAddChild: (nodeId: string) => {
          console.log('Root adding child to:', nodeId);
          addChildNode(nodeId);
        },
        onDeleteNode: (nodeId: string) => {
          console.log('Root deleting node:', nodeId);
          deleteNode(nodeId);
        },
      }
    })));
  }, []); // Only run once on mount

  const addNewNode = useCallback(() => {
    // Find if there's a selected node
    const selectedNode = nodes.find(node => node.selected);
    
    if (selectedNode) {
      // Add as child to selected node
      addChildNode(selectedNode.id);
    } else {
      // Add standalone node
      const newNodeId = Date.now().toString();
      const newNode: Node = {
        id: newNodeId,
        type: 'mindMapNode',
        position: { x: Math.random() * 500 + 200, y: Math.random() * 300 + 100 },
        data: { 
          label: `New Node`,
          level: 1,
        },
      };
      setNodes((nds) => [...nds, newNode]);
    }
  }, [nodes, addChildNode, setNodes]);

  const resetMindMap = useCallback(() => {
    const resetNodes = initialNodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        onAddChild: addChildNode,
        onDeleteNode: deleteNode,
      }
    }));
    setNodes(resetNodes);
    setEdges(initialEdges);
  }, [setNodes, setEdges, addChildNode, deleteNode]);

  const exportMindMap = useCallback(() => {
    const mindMapData = {
      nodes,
      edges,
      timestamp: new Date().toISOString(),
    };
    const dataStr = JSON.stringify(mindMapData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `mindmap-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [nodes, edges]);

  const importMindMap = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const mindMapData = JSON.parse(e.target?.result as string);
          setNodes(mindMapData.nodes || []);
          setEdges(mindMapData.edges || []);
        } catch (error) {
          console.error('Error importing mind map:', error);
          alert('Error importing mind map. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  }, [setNodes, setEdges]);

  const handleAIMindMapGenerated = useCallback((mindMapData: MindMapData) => {
    console.log('AI generated mind map:', mindMapData);
    
    // Add callbacks to nodes
    const nodesWithCallbacks = mindMapData.nodes.map(node => ({
      ...node,
      data: {
        ...node.data,
        onAddChild: (nodeId: string) => {
          console.log('AI node adding child to:', nodeId);
          addChildNode(nodeId);
        },
        onDeleteNode: (nodeId: string) => {
          console.log('AI node deleting:', nodeId);
          deleteNode(nodeId);
        },
      }
    }));
    
    setNodes(nodesWithCallbacks);
    setEdges(mindMapData.edges);
  }, [setNodes, setEdges, addChildNode, deleteNode]);

  const proOptions = useMemo(() => ({ hideAttribution: true }), []);

  return (
    <div className={`mind-map-container ${className || ''}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        fitView
        attributionPosition="bottom-left"
      >
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            const data = node.data as any;
            const colors = [
              '#f8fafc', // Very light gray - level 0 (root)
              '#e2e8f0', // Light gray - level 1
              '#cbd5e1', // Medium light gray - level 2
              '#94a3b8', // Medium gray - level 3
              '#64748b', // Dark gray - level 4
              '#475569'  // Very dark gray - level 5+
            ];
            return colors[Math.min(data.level || 0, colors.length - 1)];
          }}
          nodeStrokeWidth={1}
          nodeStrokeColor="#9ca3af"
          zoomable
          pannable
        />
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        
        <Panel position="top-right" className="mind-map-controls">
          <button 
            onClick={() => setShowAIUpload(true)} 
            className="control-btn ai-btn"
            title="Generate mind map from document (AI)"
          >
            <Brain size={16} />
            AI Generate
          </button>
          
          <button 
            onClick={addNewNode} 
            className="control-btn add-node-btn"
            title="Add new node"
          >
            <Plus size={16} />
            Add Node
          </button>
          
          <button 
            onClick={resetMindMap} 
            className="control-btn reset-btn"
            title="Reset mind map"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          
          <button 
            onClick={exportMindMap} 
            className="control-btn export-btn"
            title="Export mind map"
          >
            <Download size={16} />
            Export
          </button>
          
          <label className="control-btn import-btn" title="Import mind map">
            <Upload size={16} />
            Import
            <input
              type="file"
              accept=".json"
              onChange={importMindMap}
              style={{ display: 'none' }}
            />
          </label>
        </Panel>
      </ReactFlow>
      
      {showAIUpload && (
        <AIUpload
          onMindMapGenerated={handleAIMindMapGenerated}
          onClose={() => setShowAIUpload(false)}
        />
      )}
    </div>
  );
};
