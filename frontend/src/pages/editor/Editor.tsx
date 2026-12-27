
import { useState } from "react";
import type { Edge } from "@xyflow/react";

import EditorHeader from "../../components/editor/EditorHeader";
import EditorSidebar from "../../components/editor/EditorSidebar";
import EditorCanvas from "../../components/editor/EditorCanvas";

import type { TableFlowNode } from "../../components/editor/TableNode";

import { initialDaigram } from "../../data/initialDiagram";
import type { ERDiagram, ERTable, Column } from "../../types/erd";

import "../../styles/editor.css";

function createInitialNodes(diagram: ERDiagram): TableFlowNode[] {
    return diagram.tables.map((table) => ({
        id: table.id,
        type: "table",
        position: {
            x: table.x,
            y: table.y
        },
        data: {
            table
        }
    }));
}

function createInitialEdges(diagram: ERDiagram): Edge[] {
    return diagram.foreignKeys.map((foreignKey) => ({
        id: foreignKey.id,
        source: foreignKey.sourceTableId,
        target: foreignKey.targetTableId,
        label: "1:N",
        style: {
            stroke: "#3b82f6",
            strokeWidth: 2
        }
    }));
}

export default function Editor() {

    const [diagram, setDiagram] = useState<ERDiagram>(initialDaigram);

    const [nodes, setNodes] = useState<TableFlowNode[]>(
        () => createInitialNodes(initialDaigram)
    );

    const [edges, setEdges] = useState<Edge[]>(
        () => createInitialEdges(initialDaigram)
    );

    const [selectedTableId, setSelectedTableId] =
        useState<string | null>(
            initialDaigram.tables[0]?.id ?? null
        );

    const selectedTable = diagram.tables.find(
        (table) => table.id === selectedTableId
    );

    function handleAddTable() {

        const newTable: ERTable = {
            id: crypto.randomUUID(),
            name: `Table ${diagram.tables.length + 1}`,
            x: 150 + diagram.tables.length * 40,
            y: 150 + diagram.tables.length * 40,
            columns: [
                {
                    id: crypto.randomUUID(),
                    name: "id",
                    dataType: "INTEGER",
                    isPrimaryKey: true,
                    isUnique: true,
                    isNullable: false,
                }
            ]
        };

        setDiagram((current) => ({
            ...current,
            tables: [...current.tables, newTable]
        }));

        setNodes((current) => [
            ...current,
            {
                id: newTable.id,
                type: "table",
                position: {
                    x: newTable.x,
                    y: newTable.y
                },
                data: {
                    table: newTable
                }
            }
        ]);

        setSelectedTableId(newTable.id);
    }

    function updateTable(tableId: string, updatedTable: ERTable) {

    setDiagram((current) => ({
        ...current,
        tables: current.tables.map((table) =>
            table.id === tableId ? updatedTable : table
        )
    }));

    setNodes((current) =>
        current.map((node) =>
            node.id === tableId
                ? {
                    ...node,
                    data: {
                        table: updatedTable
                    }
                }
                : node
        )
    );
}

    function handleSelectTable(tableId: string) {
        setSelectedTableId(tableId);
    }

    function handleRenameTable(tableId: string, name: string) {

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );
    
        if (!table) return;
    
        updateTable(tableId, {
            ...table,
            name
        });
    }

    function handleAddColumn(tableId: string) {

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );
    
        if (!table) return;
    
        const newColumn: Column = {
            id: crypto.randomUUID(),
            name: `column_${table.columns.length + 1}`,
            dataType: "VARCHAR",
            isPrimaryKey: false,
            isUnique: false,
            isNullable: true
        };
    
        updateTable(tableId, {
            ...table,
            columns: [...table.columns, newColumn]
        });
    }
    
    function handleUpdateColumn(
        tableId: string,
        columnId: string,
        updates: Partial<Column>
    ) {
    
        const table = diagram.tables.find(
            (item) => item.id === tableId
        );
    
        if (!table) return;
    
        const updatedColumns = table.columns.map((column) =>
            column.id === columnId
                ? { ...column, ...updates }
                : column
        );
    
        updateTable(tableId, {
            ...table,
            columns: updatedColumns
        });
    }
    
    function handleDeleteColumn(tableId: string, columnId: string) {

        const isUsedInRelationship = diagram.foreignKeys.some(
            (foreignKey) =>
                (foreignKey.sourceTableId === tableId &&
                    foreignKey.sourceColumnId === columnId) ||
                (foreignKey.targetTableId === tableId &&
                    foreignKey.targetColumnId === columnId)
        );
        
        if (isUsedInRelationship) {
            alert("This column is used in a relationship. Remove the relationship first.");
            return;
        }
    
        const table = diagram.tables.find(
            (item) => item.id === tableId
        );
    
        if (!table) return;
    
        if (table.columns.length === 1) {
            alert("A table must have at least one column.");
            return;
        }
    
        updateTable(tableId, {
            ...table,
            columns: table.columns.filter(
                (column) => column.id !== columnId
            )
        });
    }

    function handleReset() {
        setDiagram(initialDaigram);
        setNodes(createInitialNodes(initialDaigram));
        setEdges(createInitialEdges(initialDaigram));
        setSelectedTableId(initialDaigram.tables[0]?.id ?? null);
    }

    return (
        <div className="editor-page">

            <EditorHeader onReset={handleReset} />

            <div className="editor-workspace">

                <EditorSidebar
                    tables={diagram.tables}
                    selectedTable={selectedTable}
                    onAddTable={handleAddTable}
                    onSelectTable={handleSelectTable}
                    onRenameTable={handleRenameTable}
                    onAddColumn={handleAddColumn}
                    onUpdateColumn={handleUpdateColumn}
                    onDeleteColumn={handleDeleteColumn}
                />

                <main className="editor-main">

                    <EditorCanvas
                        nodes={nodes}
                        edges={edges}
                        setNodes={setNodes}
                        setEdges={setEdges}
                        onNodeSelect={handleSelectTable}
                    />

                </main>

            </div>

        </div>
    );
}
