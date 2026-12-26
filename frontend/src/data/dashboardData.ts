export type DashboardProject = {
    id: string;
    name: string;
    description: string;
    category: "Personal" | "Shared";
    lastEdited: string;
    tables: {
        name: string;
        columns: string[];
    }[];
};

export const dashboardProjects: DashboardProject[] = [
    {
        id: "1",
        name: "E-commerce database",
        description: "Customer, order and product schema",
        category: "Personal",
        lastEdited: "18 min ago",
        tables: [
            {
                name: "Customer",
                columns: ["id · INTEGER", "name · VARCHAR"]
            },
            {
                name: "Order",
                columns: ["id · INTEGER", "customer_id · FK"]
            }
        ]
    },
    {
        id: "2",
        name: "University portal",
        description: "Student and course relationships",
        category: "Shared",
        lastEdited: "Yesterday",
        tables: [
            {
                name: "Student",
                columns: ["id · INTEGER", "email · VARCHAR"]
            },
            {
                name: "Course",
                columns: ["id · INTEGER", "title · VARCHAR"]
            }
        ]
    },
    {
        id: "3",
        name: "Inventory platform",
        description: "Stock, suppliers and warehouses",
        category: "Personal",
        lastEdited: "3 days ago",
        tables: [
            {
                name: "Product",
                columns: ["id · INTEGER", "sku · VARCHAR"]
            },
            {
                name: "Stock",
                columns: ["id · INTEGER", "quantity · INT"]
            }
        ]
    }
];
