import React, { useState, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import './MindMapNode.css';

interface MindMapNodeData {
  label: string;
  level: number;
  color?: string;
  isEditing?: boolean;
  onAddChild?: (nodeId: string) => void;
  onDeleteNode?: (nodeId: string) => void;
}

export const MindMapNodeComponent: React.FC<NodeProps> = ({ data, selected, id }) => {
  const nodeData = data as unknown as MindMapNodeData;
  const [isEditing, setIsEditing] = useState(nodeData.isEditing || false);
  const [label, setLabel] = useState(nodeData.label);

  const handleLabelChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  }, []);

  const handleKeyPress = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      setIsEditing(false);
      // You can add a callback here to update the node data
    }
    if (event.key === 'Escape') {
      setLabel(nodeData.label);
      setIsEditing(false);
    }
  }, [nodeData.label]);

  const handleDoubleClick = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleAddChild = useCallback(() => {
    if (nodeData.onAddChild && id) {
      nodeData.onAddChild(id);
    }
  }, [nodeData, id]);

  const handleDeleteNode = useCallback(() => {
    if (nodeData.onDeleteNode && id) {
      nodeData.onDeleteNode(id);
    }
  }, [nodeData, id]);

  const getNodeColor = () => {
    if (nodeData.color) return nodeData.color;
    
    // Professional color palette with better visibility
    const colors = [
      '#dbeafe', // Light blue - level 0 (root)
      '#bfdbfe', // Medium light blue - level 1
      '#93c5fd', // Medium blue - level 2
      '#60a5fa', // Medium dark blue - level 3
      '#3b82f6', // Dark blue - level 4
      '#2563eb'  // Very dark blue - level 5+
    ];
    return colors[Math.min(nodeData.level, colors.length - 1)];
  };

  return (
    <div 
      className={`mind-map-node ${selected ? 'selected' : ''}`}
      style={{ backgroundColor: getNodeColor() }}
      onDoubleClick={handleDoubleClick}
      data-level={nodeData.level}
    >
      <Handle type="target" position={Position.Top} className="handle" />
      <Handle type="target" position={Position.Left} className="handle" />
      
      <div className="node-content">
        {isEditing ? (
          <input
            type="text"
            value={label}
            onChange={handleLabelChange}
            onKeyDown={handleKeyPress}
            onBlur={() => setIsEditing(false)}
            autoFocus
            className="node-input"
          />
        ) : (
          <span className="node-label">{label}</span>
        )}
      </div>

      {selected && (
        <div className="node-actions">
          <button 
            onClick={() => setIsEditing(true)}
            className="action-btn edit-btn"
            title="Edit"
          >
            <Edit2 size={12} />
          </button>
          <button 
            onClick={handleAddChild}
            className="action-btn add-btn"
            title="Add child node"
          >
            <Plus size={12} />
          </button>
          <button 
            onClick={handleDeleteNode}
            className="action-btn delete-btn"
            title="Delete node"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="handle" />
      <Handle type="source" position={Position.Right} className="handle" />
    </div>
  );
};