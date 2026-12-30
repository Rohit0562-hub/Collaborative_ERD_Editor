import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { Edge } from "@xyflow/react";

import EditorHeader from "../../components/editor/EditorHeader";
import EditorSidebar from "../../components/editor/EditorSidebar";
import EditorCanvas from "../../components/editor/EditorCanvas";

import type { TableFlowNode } from "../../components/editor/TableNode";
import type { ERDiagram, ERTable, Column } from "../../types/erd";

import {
    getProjectById,
    saveProjectDiagram
} from "../../services/project.service";

import "../../styles/editor.css";

// Convert the diagram tables into React Flow nodes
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

// Convert the diagram foreign keys into React Flow edges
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

    const { projectId } = useParams();

    const [diagram, setDiagram] = useState<ERDiagram | null>(null);
    const [savedDiagram, setSavedDiagram] = useState<ERDiagram | null>(null);

    const [diagramId, setDiagramId] = useState<string | null>(null);

    const [nodes, setNodes] = useState<TableFlowNode[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);

    const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load the project and its diagram from the backend
    useEffect(() => {

        async function loadProject() {

            try {
                setLoading(true);
                setError("");

                if (!projectId) {
                    throw new Error("Project ID is missing");
                }

                const project = await getProjectById(projectId);

                const projectDiagram = project.diagrams[0];

                if (!projectDiagram) {
                    throw new Error("This project does not have a diagram");
                }

                const loadedDiagram = projectDiagram.data;

                setDiagramId(projectDiagram.id);

                setDiagram(loadedDiagram);
                setSavedDiagram(loadedDiagram);

                setNodes(createInitialNodes(loadedDiagram));
                setEdges(createInitialEdges(loadedDiagram));

                setSelectedTableId(
                    loadedDiagram.tables[0]?.id ?? null
                );

            } catch (error) {

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load project"
                );

            } finally {
                setLoading(false);
            }
        }

        loadProject();

    }, [projectId]);

    // Save the current diagram to the backend
    async function handleSave() {

        if (!diagram || !projectId || !diagramId) {
            return;
        }

        try {
            setSaving(true);
            setError("");

            // Copy the latest canvas positions into the diagram
            const updatedDiagram: ERDiagram = {
                ...diagram,

                tables: diagram.tables.map((table) => {

                    const node = nodes.find(
                        (item) => item.id === table.id
                    );

                    if (!node) {
                        return table;
                    }

                    return {
                        ...table,
                        x: node.position.x,
                        y: node.position.y
                    };
                })
            };

            await saveProjectDiagram(
                projectId,
                diagramId,
                updatedDiagram
            );

            setDiagram(updatedDiagram);
            setSavedDiagram(updatedDiagram);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to save diagram"
            );

        } finally {
            setSaving(false);
        }
    }

    // Add a new table
    function handleAddTable() {

        if (!diagram) {
            return;
        }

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
                    isNullable: false
                }
            ]
        };

        // Add the table to the diagram
        setDiagram((current) => {

            if (!current) {
                return current;
            }

            return {
                ...current,
                tables: [...current.tables, newTable]
            };
        });

        // Add the table to React Flow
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

    // Update a table in both the diagram and React Flow
    function updateTable(tableId: string, updatedTable: ERTable) {

        setDiagram((current) => {

            if (!current) {
                return current;
            }

            return {
                ...current,

                tables: current.tables.map((table) =>
                    table.id === tableId
                        ? updatedTable
                        : table
                )
            };
        });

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

    // Select a table
    function handleSelectTable(tableId: string) {
        setSelectedTableId(tableId);
    }

    // Rename a table
    function handleRenameTable(tableId: string, name: string) {

        if (!diagram) {
            return;
        }

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );

        if (!table) {
            return;
        }

        updateTable(tableId, {
            ...table,
            name
        });
    }

    // Add a column to a table
    function handleAddColumn(tableId: string) {

        if (!diagram) {
            return;
        }

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );

        if (!table) {
            return;
        }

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

    // Update an existing column
    function handleUpdateColumn(
        tableId: string,
        columnId: string,
        updates: Partial<Column>
    ) {

        if (!diagram) {
            return;
        }

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );

        if (!table) {
            return;
        }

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

    // Delete a column
    function handleDeleteColumn(
        tableId: string,
        columnId: string
    ) {

        if (!diagram) {
            return;
        }

        // Check whether the column is used in a relationship
        const isUsedInRelationship = diagram.foreignKeys.some(
            (foreignKey) =>
                (
                    foreignKey.sourceTableId === tableId &&
                    foreignKey.sourceColumnId === columnId
                ) ||
                (
                    foreignKey.targetTableId === tableId &&
                    foreignKey.targetColumnId === columnId
                )
        );

        if (isUsedInRelationship) {

            alert(
                "This column is used in a relationship. Remove the relationship first."
            );

            return;
        }

        const table = diagram.tables.find(
            (item) => item.id === tableId
        );

        if (!table) {
            return;
        }

        // Prevent deleting the last column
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

    // Reset the diagram to its last saved state
    function handleReset() {

        if (!savedDiagram) {
            return;
        }

        setDiagram(savedDiagram);

        setNodes(createInitialNodes(savedDiagram));
        setEdges(createInitialEdges(savedDiagram));

        setSelectedTableId(
            savedDiagram.tables[0]?.id ?? null
        );
    }

    // Get the currently selected table
    const selectedTable = diagram?.tables.find(
        (table) => table.id === selectedTableId
    );

    // Loading state
    if (loading) {
        return (
            <div className="editor-message">
                Loading Project...
            </div>
        );
    }

    // Error state
    if (error && !diagram) {
        return (
            <div className="editor-message">
                {error}
            </div>
        );
    }

    // Empty diagram state
    if (!diagram) {
        return (
            <div className="editor-message">
                No diagram found.
            </div>
        );
    }

    return (
        <div className="editor-page">

            <EditorHeader
                onReset={handleReset}
            />

            <div className="editor-save-bar">

                {error && (
                    <span className="editor-error">
                        {error}
                    </span>
                )}

                <button
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Diagram"}
                </button>

            </div>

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