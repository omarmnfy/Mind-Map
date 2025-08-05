import type { Node, Edge } from '@xyflow/react';

export interface MindMapNode extends Node {
  data: {
    label: string;
    level: number;
    color?: string;
    isEditing?: boolean;
  };
}

export interface MindMapData {
  nodes: MindMapNode[];
  edges: Edge[];
}

export type NodeType = 'mindMapNode' | 'default';

export interface Position {
  x: number;
  y: number;
}
