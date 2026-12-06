import type { ERDiagram } from "../types/erd";

export const initialDaigram: ERDiagram = {
    tables: [
        {
            id: 'customer',
            name: 'Customer',
            x: 100,
            y: 100,
            columns: [
                {
                    id: 'customer-id',
                    name: 'id',
                    dataType: 'INTEGER',
                    isPrimaryKey: true,
                },

                {
                    id: 'customer-name',
                    name: 'name',
                    dataType: 'VARCHAR',
                    isPrimaryKey: false,
                },
            ],
        },

        {
            id: 'order',
            name: 'Order',
            x: 420,
            y: 260,
            columns: [
                {
                    id: 'order-id',
                    name: 'id',
                    dataType: 'INTEGER',
                    isPrimaryKey: true,
                },

                {
                    id: 'order-customer-id',
                    name: 'customer_id',
                    dataType: 'INTEGER',
                    isPrimaryKey: false,
                },
            ],
        },
    ],

    foreignKeys: [
        {
            id: 'fk-order-customer',
            name: 'fk_order_customer',
            sourceTableId: 'order',
            sourceColumnId: 'order-customer-id',
            targetTableId: 'customer',
            targetColumnId: 'cusotmer-id',
        },
    ],
};