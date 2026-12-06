import type { ERDiagram } from "../types/erd";

export type ValidationError = {
    code: string;
    message: string;
    tableId?: string;
    foreignKeyId?: string;

};

export function validateDiagram(diagram: ERDiagram): ValidationError[] {
    const errors: ValidationError[] = [];

    const tablesName = new Set<string>();

    for (const table of diagram.tables) {
        const name = table.name.trim().toLowerCase();

        if (tablesName.has(name)) {
            errors.push({
                code: 'DUPLICATE_TABLE_NAME',
                message: `Table name "${table.name}" is already used,`,
                tableId: table.id,
            });
        } else {
            tablesName.add(name);
        }
    }

    for (const table of diagram.tables) {

        const columnNames = new Set<string>();

        for (const column of table.columns) {
            const name = column.name.trim().toLowerCase();

            if (columnNames.has(name)) {
                errors.push({
                    code: 'DUPLICATE_COLUMN_NAME',
                    message: `Column "${column.name}" is duplicated in table "${table.name}".`,
                    tableId: table.id,
                });
            } else {
                columnNames.add(name);
            }
        }
        
        const primaryKeys = table.columns.filter((column) => column.isPrimaryKey);
            if (primaryKeys.length === 0) {
                errors.push({
                code: 'MISSING_PRIMARY_KEY',
                message: `Table "${table.name}" does not have a primary key.`,
                tableId: table.id,
            });
        }
    }

    for (const foreignKey of diagram.foreignKeys) {

        const sourceTable = diagram.tables.find((table) => table.id === foreignKey.sourceTableId);
        const targetTable = diagram.tables.find((table) => table.id === foreignKey.targetTableId);

        if(!sourceTable) {
            errors.push({
                code: 'MISSING_SOURCE_KEY',
                message: `Foreign key "${foreignKey.name}" references a missing source table.`,
                tableId: foreignKey.id,
            });
        }

        if (!targetTable) {
            errors.push({
                code: 'MISSING_TARGET_KEY',
                message: `Foreign key "${foreignKey.name}" references a missing target table.`,
                foreignKeyId: foreignKey.id,
            });
        }

        if (sourceTable) {
            const sourceColumn = sourceTable.columns.find((column) => column.id === foreignKey.sourceColumnId);

            if (!sourceColumn) {
                errors.push({
                    code: 'MISSING_SOURCE_COLUMN',
                    message: `Foreign key "${foreignKey.name}" references a missing source column name.`,
                    foreignKeyId: foreignKey.id, 
                });
            }
        }

        if (targetTable) {
            const targetColumn = targetTable.columns.find((column) => column.id === foreignKey.targetColumnId);

            if (!targetColumn) {
                errors.push({
                    code: 'MISSING_TARGET COLUMN',
                    message: `Foreign key "${foreignKey.name}" references a missing target column name.`,
                    foreignKeyId: foreignKey.id,
                });
            }
        }

    }

    return errors;
}
