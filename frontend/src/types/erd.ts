export type Column = {
    id: string;
    name: string;
    dataType: string;
    isPrimaryKey: boolean;
};

export type ERTable = {
    id: string;
    name: string;
    x: number;
    y: number;
    columns: Column[];
};

export type ForeginKey = {
    id: string;
    name: string;
    sourceTableId: string;
    sourceColumnId: string;
    targetTableId: string;
    targetColumnId: string;
};

export type ERDiagram = {
    tables: ERTable[];
    foreignKeys: ForeginKey[];
};
