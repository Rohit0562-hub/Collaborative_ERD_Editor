import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { Edge, Connection } from "@xyflow/react";

import EditorHeader from "../../components/editor/EditorHeader";
import EditorSidebar from "../../components/editor/EditorSidebar";
import EditorCanvas from "../../components/editor/EditorCanvas";

import type { TableFlowNode } from "../../components/editor/TableNode";
import type { ERDiagram, ERTable, Column, ForeignKey } from "../../types/erd";

import {
    getProjectById,
    saveProjectDiagram
} from "../../services/project.service";

import {
    validateDiagram,
    type DiagramValidationError
} from "../../utils/diagramValidator";

import {
    addToHistory,
    cloneDiagram
} from "../../utils/diagramHistory";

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

    // Relationship modal state
    const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);

    const [sourceColumnId, setSourceColumnId] = useState("");
    const [targetColumnId, setTargetColumnId] = useState("");

    const [validationErrors, setValidationErrors] = useState<DiagramValidationError[]>([]);

    const [validationTarget, setValidationTarget] = useState<{tableId: string; columnId?: string;} | null>(null);

    const [undoStack, setUndoStack] = useState<ERDiagram[]>([]);
    const [redoStack, setRedoStack] = useState<ERDiagram[]>([]);
    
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

    useEffect(() => {

        if (!diagram) {
            setValidationErrors([]);
            return;
        }

        const errors = validateDiagram(diagram);

        setValidationErrors(errors);
    }, [diagram]);

    useEffect(() => {
        
        function handleKeyboardShortcuts(event: KeyboardEvent) {

            const activeElement = document.activeElement;

            //Dont intercept shortcuts while typing
            if (
                activeElement instanceof HTMLLIElement && (
                    activeElement.tagName === "INPUT" ||
                    activeElement.tagName === "TEXTAREA" ||
                    activeElement.tagName === "SELECT" ||
                    activeElement.isContentEditable
                )
            ) {
                return;
            }

            const isMac = navigator.platform.toUpperCase().includes("MAC");

            const modifiedPressed = isMac
                ? event.metaKey
                : event.ctrlKey;
            
            if (!modifiedPressed || event.key.toLowerCase() !== "z") {
                return;
            }

            event.preventDefault();

            if (event.shiftKey) {
                handleRedo();
            } else {
                handleRedo();
            }
        }

        window.addEventListener("keydown", handleKeyboardShortcuts);

        return () => {
            window.removeEventListener("keydown", handleKeyboardShortcuts);
        };
    }, [undoStack, redoStack, diagram]);

    // Save the current diagram to the backend
    async function handleSave() {

        if (!diagram || !projectId || !diagramId) {
            return;
        }
        
        if (validationErrors.length > 0) {
            setError("Please fix all validation errors before saving.");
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

        recordHistory();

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

        recordHistory();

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

    //Start creating a relationship between two columns
    function handleConnect(connection: Connection) {
        if(!diagram || !connection.source || !connection.target) {
            return;
        }

        if (connection.source === connection.target) {
            setError("Cannot create a relationship between the same table.");
            return;
        }

        const sourceTable = diagram.tables.find(
            (table) => table.id === connection.source
        );

        const targetTable = diagram.tables.find(
            (table) => table.id === connection.target
        );

        if (!sourceTable || !targetTable) {
            return;
        }

        const targetPrimaryKeys = targetTable.columns.filter(
            (column) => column.isPrimaryKey
        );

        if (targetPrimaryKeys.length === 0 ) {
            setError("The target table must have at least one primary key");
            return;
        }

        const defaultTarget = targetPrimaryKeys[0];

        const matchingSourceColumn = sourceTable.columns.find(
            (column) => column.dataType === defaultTarget.dataType
        );

        setSourceColumnId(
            matchingSourceColumn?.id ?? sourceTable.columns[0]?.id ?? ""
        );

        setTargetColumnId(defaultTarget.id);

        setError("");
        setPendingConnection(connection);
    }

    // Create relationship after modal confirmation
    function handleCreateRelationship() {

        if (!diagram || !pendingConnection) {
            return;
        }

        const sourceTable = diagram.tables.find(
            (table) => table.id === pendingConnection.source
        );

        const targetTable = diagram.tables.find(
            (table) => table.id === pendingConnection.target
        );

        if (!sourceTable || !targetTable) {
            return;
        }

        const sourceColumn = sourceTable.columns.find(
            (column) => column.id === sourceColumnId
        );

        const targetColumn = targetTable.columns.find(
            (column) => column.id === targetColumnId
        );

        if (!sourceColumn || !targetColumn) {
            setError('Please select valid columns for the relationship.');
            return;
        }

        if (!targetColumn.isPrimaryKey) {
            setError("The target column must be a primary key.");
            return;
        }

        if (sourceColumn.dataType !== targetColumn.dataType) {
            setError("The source and target columns must have the same data type.");
            return;
        }

        const alreadyExists = diagram.foreignKeys.some(
            (foreignKey) =>
                foreignKey.sourceTableId === sourceTable.id &&
                foreignKey.sourceColumnId === sourceColumn.id &&
                foreignKey.targetTableId === targetTable.id &&
                foreignKey.targetColumnId === targetColumn.id
        );

        if (alreadyExists) {
            setError("This relationship already exists.");
            return;
        }

        const newForeignKey: ForeignKey = {
            id: crypto.randomUUID(),
            name: `${sourceTable.name}_${sourceColumn.name}_fk`,
            sourceTableId: sourceTable.id,
            sourceColumnId: sourceColumn.id,
            targetTableId: targetTable.id,
            targetColumnId: targetColumn.id
        };

        const newEdge: Edge = {
            id: newForeignKey.id,
            source: newForeignKey.sourceTableId,
            target: newForeignKey.targetTableId,
            label: "1:N",
            style: {
                stroke: "#3b82f6",
                strokeWidth: 2
            }
        };

        recordHistory();

        setDiagram((current) => {

            if (!current) {
                return current;
            }

            return {
                ...current,
                foreignKeys: [
                    ...current.foreignKeys,
                    newForeignKey
                ]
            }
        });

        setEdges((current) => [
            ...current,
            newEdge
        ]);

        setPendingConnection(null);
        setError("");
    }

    function handleCancelRelationship() {
        setPendingConnection(null);
        setSourceColumnId("");
        setTargetColumnId("");
        setError("");
    }

    // Reset the diagram to its last saved state
    function handleReset() {

        if (!savedDiagram) {
            return;
        }

        recordHistory();

        setDiagram(savedDiagram);

        setNodes(createInitialNodes(savedDiagram));
        setEdges(createInitialEdges(savedDiagram));

        setSelectedTableId(
            savedDiagram.tables[0]?.id ?? null
        );
    }

    function handleValidationErrorClick(
        validationError: DiagramValidationError
    ) {

        if (!diagram) {
            return;
        }

        let tableId = validationError.tableId;
        let columnId = validationError.columnId;

        if (validationError.foreignKeyId) {

            const foreignKey = diagram.foreignKeys.find(
                (fk) => fk.id === validationError.foreignKeyId
            );

            if (foreignKey) {

                const sourceTable = diagram.tables.find(
                    (table) => table.id === foreignKey.sourceTableId
                );

                const sourceColumnExists = sourceTable?.columns.some(
                    (column) => column.id === foreignKey.sourceColumnId
                );

                if (sourceColumnExists) {
                    tableId = foreignKey.sourceTableId;
                    columnId = foreignKey.sourceColumnId;
                } else {
                    tableId = foreignKey.targetTableId;
                    columnId = foreignKey.targetColumnId;
                }
            }
        }

        if (!tableId) {
            return;
        }

        handleSelectTable(tableId);

        setValidationTarget({
            tableId,
            columnId
        });
    }

    //Save the current diagram before making a change
    function recordHistory() {

        if (!diagram){
            return;
        }

        setUndoStack((current) => 
            addToHistory(current, diagram)
        );

        //A new edit clears the redo history
        setRedoStack([]);
    }

    function handleUndo() {
        if (!diagram || undoStack.length === 0) {
            return;
        }

        //Get the previous diagram state
        const preivousDiagram = undoStack[undoStack.length - 1];

        //Store the current state for redo
        setRedoStack((current) => [
            ...current,
            cloneDiagram(diagram)
        ]);

        //Removed the restored state from undo history
        setUndoStack((current) => current.slice(0,1));

        //Restore the previous diagram
        const restoredDiagram = cloneDiagram(preivousDiagram);

        setDiagram(restoredDiagram);

        //Synchronize React Flow
        setNodes(createInitialNodes(restoredDiagram));
        setEdges(createInitialEdges(restoredDiagram));
    }

    function handleRedo() {
        if (!diagram || redoStack.length === 0) {
            return; 
        }

        //Get the next diagram state
        const nextDiagram = redoStack[redoStack.length - 1];

        //Store the current state for undo
        setUndoStack((current) =>
            addToHistory(current, diagram)
        );

        //Remove the restored state from undo history
        setRedoStack((current) => current.slice(0, -1));

        //Restore the next diagram
        const restoredDiagram = cloneDiagram(nextDiagram);

        setDiagram(restoredDiagram);

        //Synchronize React Flow
        setNodes(createInitialNodes(restoredDiagram));
        setEdges(createInitialEdges(restoredDiagram));
    }

    function handleNodeDragStart() {
        recordHistory();
    }

    function handleNodeDragStop(
        draggedNode: TableFlowNode,
        allNodes: TableFlowNode[]
    ) {
        if (!diagram) {
            return;
        }

        const updatedDiagram: ERDiagram = {
            ...diagram,

            tables: diagram.tables.map((table) => {
                const node = allNodes.find(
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

        setDiagram(updatedDiagram);
    }

    // Get the currently selected table
    const selectedTable = diagram?.tables.find(
        (table) => table.id === selectedTableId
    );

    const sourceTable = diagram?.tables.find(
        (table) => table.id === pendingConnection?.source
    );

    const targetTable = diagram?.tables.find(
        (table) => table.id === pendingConnection?.target
    );

    const targetPrimaryKeys = targetTable?.columns.filter(
        (column) => column.isPrimaryKey
    ) ?? [];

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

                <div className="validation-summary">

                    {validationErrors.length === 0 ? (

                        <span className="validation-success">
                            ✓ No validation errors
                        </span>
                    ) : (

                        <span className="validation-warning">
                            ⚠ {validationErrors.length} validation error(s) found
                        </span>

                    )}
                </div>

                {error && (
                    <span className="editor-error">
                        {error}
                    </span>
                )}

                <div className="history-buttons">
                    <button 
                        type="button"
                        onClick={handleUndo}
                        disabled={undoStack.length === 0}
                        title="Undo (Cmd/Ctrl + Z)"
                    >
                        ↶ Undo
                    </button>

                    <button
                        type="button"
                        onClick={handleRedo}
                        disabled={redoStack.length === 0}
                        title="Redo (Cmd/Ctrl + shift + Z)"
                    >
                        ↷ Redo
                    </button>
                </div>

                <button 
                    onClick={handleSave}
                    disabled={saving || validationErrors.length > 0}
                >
                    {saving ? "Saving..." : "Save Diagram"}
                </button>

            </div>

            {validationErrors.length > 0 && (

                <div className="validation-panel">

                    <h3>Schema Validation</h3>

                    <p>
                        Fix the following issues before saving the diagram.
                    </p>

                    <ul>
                        {validationErrors.map((validationError, index) => (
                            <li key={index}>
                                <button
                                    type="button"
                                    className="validation-error-button"
                                    onClick={()=>
                                        handleValidationErrorClick(validationError)
                                    }
                                >
                                    {validationError.message}
                                </button>
                            </li>
                        ))}
                    </ul>

                </div>
            )}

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
                    validationTarget={validationTarget}
                />

                <main className="editor-main">

                    <EditorCanvas
                        nodes={nodes}
                        edges={edges}
                        setNodes={setNodes}
                        setEdges={setEdges}
                        onNodeSelect={handleSelectTable}
                        onConnect={handleConnect}
                        onNodeDragStart={handleNodeDragStart}
                        onNodeDragStop={handleNodeDragStop}
                    />

                </main>

            </div>

            {pendingConnection && sourceTable && targetTable && (

                <div className="relationship-modal-backdrop">

                    <div className="relationship-modal">

                        <h2>Create Relationship</h2>

                        <p>
                            Connect {sourceTable.name} to {targetTable.name}
                        </p>

                        <label>
                            Foreign key column ({sourceTable.name})
                        </label>

                        <select
                            value={sourceColumnId}
                            onChange={(event) => 
                                setSourceColumnId(event.target.value)
                            }
                        >
                            {sourceTable.columns.map((column) => (
                                <option
                                    key={column.id}
                                    value={column.id}
                                >
                                    {column.name} ({column.dataType})
                                </option>
                            ))}
                        </select>

                        <label>
                            Referenced primary key column ({targetTable.name})
                        </label>

                        <select
                            value={targetColumnId}
                            onChange={(event) => 
                                setTargetColumnId(event.target.value)
                            }
                        >
                            {targetPrimaryKeys.map((column) => (
                                <option
                                    key={column.id}
                                    value={column.id}
                                >
                                    {column.name} ({column.dataType})
                                </option>
                            ))}
                        </select>

                        {error && (
                            <p className="editor-error">
                                {error}
                            </p>
                        )}

                        <div className="relationship-modal-actions">
                            <button
                                type="button"
                                onClick={handleCancelRelationship}
                            >
                                Cancel
                            </button>

                            <button 
                                type="button"
                                onClick={handleCreateRelationship}
                                disabled={
                                    !sourceColumnId ||
                                    !targetColumnId ||
                                    targetPrimaryKeys.length === 0
                                }
                            >
                                Create Relationship
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}