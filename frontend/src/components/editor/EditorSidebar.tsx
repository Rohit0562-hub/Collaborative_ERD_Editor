import { useState } from "react";
import type { ERTable } from "../../types/erd";

type EditorSidebarProps = {
    tables: ERTable[];
    selectedTable: ERTable | undefined;
    onAddTable: () => void;
    onSelectTable: (tableId: string) => void;
    onRenameTable: (tableId: string, name: string) => void;
};

export default function EditorSidebar({
    tables,
    selectedTable,
    onAddTable,
    onSelectTable,
    onRenameTable
}: EditorSidebarProps) {

    const [search, setSearch] = useState("");

    const filteredTables = tables.filter((table) =>
        table.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <aside className="editor-sidebar">

            {/* Schema heading */}
            <div className="schema-heading">
                <h3>Schema</h3>
                <span>{tables.length} TABLES</span>
            </div>

            {/* Search */}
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

                <button
                    type="button"
                    onClick={onAddTable}
                >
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
                        onClick={() => onSelectTable(table.id)}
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
                    <p className="no-tables">
                        No tables found.
                    </p>
                )}

            </div>

            {/* Selected table properties */}
            {selectedTable && (
                <div className="selected-table-properties">

                    <div className="selected-table-heading">
                        <span>{selectedTable.name.toUpperCase()}</span>
                        <span className="selected-label">Selected</span>
                    </div>

                    {/* Table name */}
                    <div className="sidebar-property-group">
                        <label htmlFor="table-name">
                            Table name
                        </label>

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

                    {/* Columns */}
                    <div className="sidebar-columns-heading">
                        <span>COLUMNS</span>
                        <span>{selectedTable.columns.length} columns</span>
                    </div>

                    <div className="sidebar-column-list">

                        {selectedTable.columns.map((column) => (
                            <div
                                className="sidebar-column-card"
                                key={column.id}
                            >
                                <div className="sidebar-column-name">
                                    <span>{column.name}</span>

                                    {column.isPrimaryKey && (
                                        <span className="pk-badge">PK</span>
                                    )}
                                </div>

                                <div className="sidebar-column-details">
                                    {column.dataType}
                                </div>
                            </div>
                        ))}

                    </div>

                    {/* Constraints */}
                    <div className="sidebar-constraints">
                        <h4>CONSTRAINTS</h4>

                        {selectedTable.columns.map((column) => (
                            <label key={column.id}>
                                <input
                                    type="checkbox"
                                    checked={column.isPrimaryKey}
                                    readOnly
                                />
                                Primary key: {column.name}
                            </label>
                        ))}
                    </div>

                </div>
            )}

            {!selectedTable && (
                <div className="sidebar-empty-selection">
                    Select a table to view its properties.
                </div>
            )}

            {/* Footer */}
            <div className="sidebar-footer">
                {tables.length} tables
            </div>

        </aside>
    );
}
