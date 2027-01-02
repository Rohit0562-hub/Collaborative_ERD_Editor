import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    applyNodeChanges,
    applyEdgeChanges,
    type Edge,
    type Connection,
    type NodeChange,
    type EdgeChange
} from "@xyflow/react";

import type { Dispatch, SetStateAction } from "react";

import "@xyflow/react/dist/style.css";

import type { TableFlowNode } from "./TableNode";
import TableNode from "./TableNode";

type EditorCanvasProps = {
    nodes: TableFlowNode[];
    edges: Edge[];
    setNodes: Dispatch<SetStateAction<TableFlowNode[]>>;
    setEdges: Dispatch<SetStateAction<Edge[]>>;
    onNodeSelect: (nodeId: string) => void;
    onConnect: (connection: Connection) => void;
    onNodeDragStart: () => void;
    onNodeDragStop: (
        draggedNode: TableFlowNode,
        allNodes: TableFlowNode[]
    ) => void;
};

const nodeTypes = {
    table: TableNode
};

export default function EditorCanvas({
    nodes,
    edges,
    setNodes,
    setEdges,
    onNodeSelect,
    onConnect,
    onNodeDragStart, 
    onNodeDragStop
}: EditorCanvasProps) {

    function handleNodesChange(changes: NodeChange<TableFlowNode>[]) {
        setNodes((currentNodes) =>
            applyNodeChanges(changes, currentNodes)
        );
    }

    function handleEdgesChange(changes: EdgeChange[]) {
        setEdges((currentEdges) =>
            applyEdgeChanges(changes, currentEdges)
        );
    }

    return (
        <div className="editor-canvas">

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}

                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}

                onNodeClick={(_, node) => {
                    onNodeSelect(node.id);
                }}
                onConnect={onConnect}

                onNodeDragStart={onNodeDragStart}
                
                onNodeDragStop={(_, node, allNodes) => {
                    onNodeDragStop(node, allNodes);
                }}

                /* Canvas positioning */
                fitView
                fitViewOptions={{
                    padding: 0.25
                }}

                /* Canvas movement */
                panOnDrag
                selectionOnDrag={false}

                /* Table movement */
                nodesDraggable
                nodesConnectable

                /* Zoom */
                zoomOnScroll
                zoomOnPinch
                minZoom={0.2}
                maxZoom={2}

                /* Disable accidental deletion */
                deleteKeyCode={null}
            >

                <Background
                    variant={BackgroundVariant.Dots}
                    gap={18}
                    size={1.2}
                    color="#d1d5db"
                />

                <Controls
                    position="bottom-center"
                    showInteractive={false}
                />

                <MiniMap
                    position="bottom-right"
                    pannable
                    zoomable
                />

            </ReactFlow>

        </div>
    );
}
