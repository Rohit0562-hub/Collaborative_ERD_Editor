import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    applyNodeChanges,
    applyEdgeChanges,
    type Edge,
    type NodeChange,
    type EdgeChange
} from "@xyflow/react";

import type { Dispatch, SetStateAction } from "react";

import type { TableFlowNode } from "./TableNode";
import TableNode from "./TableNode";

type EditorCanvasProps = {
    nodes: TableFlowNode[];
    edges: Edge[];
    setNodes: Dispatch<SetStateAction<TableFlowNode[]>>;
    setEdges: Dispatch<SetStateAction<Edge[]>>;
    onNodeSelect: (nodeId: string) => void;
};

const nodeTypes = {
    table: TableNode
};

export default function EditorCanvas({
    nodes,
    edges,
    setNodes,
    setEdges,
    onNodeSelect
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
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onNodeClick={(_, node) => onNodeSelect(node.id)}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.25 }}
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

            </ReactFlow>

        </div>
    );
}
