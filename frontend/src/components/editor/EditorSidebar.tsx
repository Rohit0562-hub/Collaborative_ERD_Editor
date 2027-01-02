import { useState, useEffect } from "react";
import type { ERTable, Column } from "../../types/erd";

type ValidationTarget = {
    tableId: string;
    columnId?: string;
};

type EditorSidebarProps = {
    tables: ERTable[];
    selectedTable: ERTable | undefined;
    onAddTable: () => void;
    onSelectTable: (tableId: string) => void;
    onRenameTable: (tableId: string, name: string) => void;
    onAddColumn: (tableId: string) => void;
    onUpdateColumn: (
        tableId: string,
        columnId: string,
        updates: Partial<Column>
    ) => void;
    onDeleteColumn: (tableId: string, columnId: string) => void;
    validationTarget: ValidationTarget | null;
};

const dataTypes = [
    "INTEGER",
    "VARCHAR",
    "TEXT",
    "BOOLEAN",
    "DATE",
    "DATETIME",
    "DECIMAL",
    "FLOAT",
    "UUID"
];

export default function EditorSidebar({
    tables,
    selectedTable,
    onAddTable,
    onSelectTable,
    onRenameTable,
    onAddColumn,
    onUpdateColumn,
    onDeleteColumn,
    validationTarget
}: EditorSidebarProps) {

    const [search, setSearch] = useState("");
    const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);

    const filteredTables = tables.filter((table) =>
        table.name.toLowerCase().includes(search.toLowerCase())
    );

    const selectedColumn = selectedTable?.columns.find(
        (column) => column.id === selectedColumnId
    ) ?? selectedTable?.columns[0];

    useEffect(() => {
        if (!validationTarget) {
            return;
        }

        if (validationTarget.tableId === selectedTable?.id) {
            setSelectedColumnId(validationTarget.columnId ?? null);
        }
    }, [validationTarget, selectedTable?.id]);

    return (
        <aside className="editor-sidebar">

            {/* Schema heading */}
            <div className="schema-heading">
                <h3>Schema</h3>
                <span>{tables.length} TABLES</span>
            </div>

            {/* Search tables */}
            <div className="table-search">
                <span>⌕</span>

                <input
                    type="text"
                    placeholder="Search tables..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </div>

            {/* Table list heading */}
            <div className="table-list-heading">
                <span>TABLES</span>

                <button type="button" onClick={onAddTable}>
                    + Add table
                </button>
            </div>

            {/* Table list */}
            <div className="table-list">

                {filteredTables.map((table) => (
                    <button
                        type="button"
                        key={table.id}
                        className={`table-list-item ${
                            selectedTable?.id === table.id ? "selected" : ""
                        }`}
                        onClick={() => {
                            onSelectTable(table.id);
                            setSelectedColumnId(null);
                        }}
                    >
                        <span className="table-list-icon">▦</span>

                        <span className="table-list-name">
                            {table.name}
                        </span>

                        <span className="table-column-count">
                            {table.columns.length}
                        </span>
                    </button>
                ))}

                {filteredTables.length === 0 && (
                    <p className="no-tables">No tables found.</p>
                )}

            </div>

            {/* Selected table properties */}
            {selectedTable && (
                <div className="selected-table-properties">

                    <div className="selected-table-heading">
                        <span>{selectedTable.name.toUpperCase()}</span>
                        <span className="selected-label">Selected</span>
                    </div>

                    {/* Rename table */}
                    <div className="sidebar-property-group">
                        <label htmlFor="table-name">Table name</label>

                        <input
                            id="table-name"
                            type="text"
                            value={selectedTable.name}
                            onChange={(event) =>
                                onRenameTable(
                                    selectedTable.id,
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    {/* Columns heading */}
                    <div className="sidebar-columns-heading">
                        <span>COLUMNS</span>

                        <button
                            type="button"
                            onClick={() => onAddColumn(selectedTable.id)}
                        >
                            + Add column
                        </button>
                    </div>

                    {/* Column list */}
                    <div className="sidebar-column-list">

                        {selectedTable.columns.map((column) => (
                            <div
                                key={column.id}
                                className={`sidebar-column-card ${
                                    selectedColumn?.id === column.id
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => setSelectedColumnId(column.id)}
                            >
                                <div className="sidebar-column-top">

                                    <input
                                        className="column-name-input"
                                        aria-label="Column name"
                                        value={column.name}
                                        onChange={(event) =>
                                            onUpdateColumn(
                                                selectedTable.id,
                                                column.id,
                                                { name: event.target.value }
                                            )
                                        }
                                    />

                                    {column.isPrimaryKey && (
                                        <span className="pk-badge">PK</span>
                                    )}

                                    <button
                                        type="button"
                                        className="delete-column-button"
                                        title="Delete column"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onDeleteColumn(
                                                selectedTable.id,
                                                column.id
                                            );
                                        }}
                                    >
                                        ×
                                    </button>

                                </div>

                                <select
                                    className="column-type-select"
                                    aria-label={`Data type for ${column.name}`}
                                    value={column.dataType}
                                    onClick={() =>
                                        setSelectedColumnId(column.id)
                                    }
                                    onChange={(event) =>
                                        onUpdateColumn(
                                            selectedTable.id,
                                            column.id,
                                            { dataType: event.target.value }
                                        )
                                    }
                                >
                                    {!dataTypes.includes(column.dataType) && (
                                        <option value={column.dataType}>
                                            {column.dataType}
                                        </option>
                                    )}

                                    {dataTypes.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>

                            </div>
                        ))}

                    </div>

                    {/* Selected column constraints */}
                    {selectedColumn && (
                        <div className="sidebar-constraints">

                            <h4>
                                CONSTRAINTS — {selectedColumn.name}
                            </h4>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedColumn.isPrimaryKey}
                                    onChange={(event) =>
                                        onUpdateColumn(
                                            selectedTable.id,
                                            selectedColumn.id,
                                            { isPrimaryKey: event.target.checked }
                                        )
                                    }
                                />
                                Primary key
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedColumn.isUnique ?? false}
                                    onChange={(event) =>
                                        onUpdateColumn(
                                            selectedTable.id,
                                            selectedColumn.id,
                                            { isUnique: event.target.checked }
                                        )
                                    }
                                />
                                Unique
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedColumn.isNullable ?? false}
                                    onChange={(event) =>
                                        onUpdateColumn(
                                            selectedTable.id,
                                            selectedColumn.id,
                                            { isNullable: event.target.checked }
                                        )
                                    }
                                />
                                Nullable
                            </label>

                        </div>
                    )}

                </div>
            )}

            {!selectedTable && (
                <div className="sidebar-empty-selection">
                    Select a table to view its properties.
                </div>
            )}

            <div className="sidebar-footer">
                {tables.length} tables
            </div>

        </aside>
    );
}
