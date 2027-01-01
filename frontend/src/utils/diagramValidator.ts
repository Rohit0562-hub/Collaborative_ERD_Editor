import type { ERDiagram } from "../types/erd";

export type DiagramValidationError = {
    message: string;
    tableId?: string;
    columnId?: string;
    foreignKeyId?: string;
};

export function validateDiagram(
    diagram: ERDiagram
): DiagramValidationError[] {

    const errors: DiagramValidationError[] = [];

    //Check table names and primary keys
    diagram.tables.forEach((table)=> {

        if(!table.name.trim()) {
            errors.push({
                message: "Table name cannot be empty",
                tableId: table.id,
            });
        }

        const duplicateTable = diagram.tables.some(
            (otherTable) =>
                otherTable.id !== table.id &&
                otherTable.name.trim().toLowerCase() === table.name.trim().toLowerCase()
        );

        if (table.name.trim() && duplicateTable) {
            errors.push({
                message: `Duplicate table name: ${table.name}`,
                tableId: table.id,
            });
        }

        const hasPrimaryKey = table.columns.some(
            (column) => column.isPrimaryKey
        );

        if (!hasPrimaryKey) {
            errors.push({
                message: `Table "${table.name}" must have at least one primary key`,
                tableId: table.id,
            });
        }

        table.columns.forEach((column) => {

            if(!column.name.trim()) {
                errors.push({
                    message: "Column name cannot be empty",
                    tableId: table.id,
                    columnId: column.id,
                });
            }

            const duplicateColumn = table.columns.some(
                (otherColumn) => 
                    otherColumn.id !== column.id &&
                    otherColumn.name.trim().toLowerCase() ===
                    column.name.trim().toLowerCase()
            );

            if(column.name.trim() && duplicateColumn) {
                errors.push({
                    message: `Duplicate column name: ${column.name} in  table: ${table.name}`,
                    tableId: table.id,
                    columnId: column.id, 
                });
            }
        });
    });

    diagram.foreignKeys.forEach((foreignKey) => {

        const sourceTable = diagram.tables.find(
            (table) => table.id === foreignKey.sourceTableId
        );

        const targetTable = diagram.tables.find(
            (table) => table.id === foreignKey.targetTableId
        );

        if (!sourceTable) {
            errors.push({
                message: "A relationship references a missing source table",
                foreignKeyId: foreignKey.id,
            });

            return;
        }

        if (!targetTable) {
            errors.push({
                message: "A relationship references a missing target table",
                foreignKeyId: foreignKey.id
            });

            return;
        }

        const sourceColumn = sourceTable.columns.find(
            (column) => column.id === foreignKey.sourceColumnId
        );

        const targetColumn = targetTable.columns.find(
            (column) => column.id === foreignKey.targetColumnId
        );

        if (!sourceColumn) {
            errors.push({
                message: `Foreign key references a missing column in ${sourceTable.name}`,
                foreignKeyId: foreignKey.id,
            });

            return;
        }

        if (!targetColumn) {
            errors.push({
                message: `Foreign key references a missing column in ${targetTable.name}`,
                foreignKeyId: foreignKey.id,
            });

            return;
        }

        if (!targetColumn.isPrimaryKey) {
            errors.push({
                message: `${targetColumn.name} in ${targetTable.name} is no a primary key`,
                foreignKeyId: foreignKey.id,
            });
        }

        if (
            sourceColumn.dataType.trim().toUpperCase() !==
            targetColumn.dataType.trim().toUpperCase()
        ) {
            errors.push({
                message: `Data type mismatch between ${sourceTable.name} in ${sourceColumn.name} and ${targetTable.name} in ${targetColumn.name}`,
                foreignKeyId: foreignKey.id,
            });
        }
    });

    return errors;
}