import {
    Handle,
    Position,
    type Node,
    type NodeProps
} from "@xyflow/react";

import type { ERTable } from "../../types/erd";

export type TableNodeData = {
    table: ERTable;
};

export type TableFlowNode = Node<TableNodeData, "table">;

export default function TableNode({
    data
}: NodeProps<TableFlowNode>) {

    const { table } = data;

    return (
        <div className="table-node">

            <Handle
                type="target"
                position={Position.Top}
            />

            <div className="table-header">
                {table.name}
            </div>

            <div className="table-columns">
                {table.columns.map((column) => (
                    <div
                        className="table-column"
                        key={column.id}
                    >
                        {column.isPrimaryKey && (
                            <strong>PK </strong>
                        )}

                        <span>{column.name}</span>

                        <span>: {column.dataType}</span>
                    </div>
                ))}
            </div>

            <Handle
                type="source"
                position={Position.Bottom}
            />

        </div>
    );
}
