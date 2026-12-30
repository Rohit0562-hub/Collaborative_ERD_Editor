import { prisma } from "../config/prisma";
import { Prisma } from "../generated/prisma/client";

export type ProjectTemplate = 
    | "blank"
    | "ecommerce"
    | "project-management";

export type CreateProjectInput = {
    name: string;
    description?: string;
    template: ProjectTemplate;
};

function getInitialDiagramData(
    template: ProjectTemplate
): Prisma.InputJsonValue {
    if (template === "ecommerce") {
        return {
            tables: [
                {
                    id: "customer",
                    name: "Customer",
                    x: 100,
                    y: 100,
                    columns: [
                        {
                            id: "customer-id",
                            name: "id",
                            dataType: "INTEGER",
                            isPrimaryKey: true
                        },
                        {
                            id: "customer-name",
                            name: "name",
                            dataType: "VARCHAR",
                            isPrimaryKey: false
                        },
                        {
                            id: "customer-email",
                            name: "email",
                            dataType: "VARCHAR",
                            isPrimaryKey: false
                        }
                    ]
                },
                {
                    id: "order",
                    name: "Order",
                    x: 450,
                    y: 100,
                    columns: [
                        {
                            id: "order-id",
                            name: "id",
                            dataType: "INTEGER",
                            isPrimaryKey: true
                        },
                        {
                            id: "order-customer-id",
                            name: "customer_id",
                            dataType: "INTEGER",
                            isPrimaryKey: false
                        }
                    ]
                }
            ],
            foreignKeys: [
                {
                    id: "fk-order-customer",
                    name: "FK_Order_Customer",
                    sourceTableId: "order",
                    sourceColumnId: "order-customer-id",
                    targetTableId: "customer",
                    targetColumnId: "customer-id"
                }
            ]
        };
    }

    if (template === "project-management") {
        return {
            tables: [
                {
                    id: "project",
                    name: "Project",
                    x: 100,
                    y: 100,
                    columns: [
                        {
                            id: "project-id",
                            name: "id",
                            dataType: "INTEGER",
                            isPrimaryKey: true
                        },
                        {
                            id: "project-name",
                            name: "name",
                            dataType: "VARCHAR",
                            isPrimaryKey: false
                        }
                    ]
                },
                {
                    id: "task",
                    name: "Task",
                    x: 450,
                    y: 100,
                    columns: [
                        {
                            id: "task-id",
                            name: "id",
                            dataType: "INTEGER",
                            isPrimaryKey: true
                        },
                        {
                            id: "task-project-id",
                            name: "project_id",
                            dataType: "INTEGER",
                            isPrimaryKey: false
                        },
                        {
                            id: "task-title",
                            name: "title",
                            dataType: "VARCHAR",
                            isPrimaryKey: false
                        }
                    ]
                }
            ],
            foreignKeys: [
                {
                    id: "fk-task-project",
                    name: "FK_Task_Project",
                    sourceTableId: "task",
                    sourceColumnId: "task-project-id",
                    targetTableId: "project",
                    targetColumnId: "project-id"
                }
            ]
        };
    }

    return {
        tables: [],
        foreignKeys: []
    };
}

export async function createProject(
    userId: string,
    input: CreateProjectInput
) {
    return prisma.project.create({
        data: {
            name: input.name,
            description: input.description || null,

            owner: {
                connect: { id: userId }
            },

            diagrams: {
                create: {
                    name: "Main Diagram",
                    data: getInitialDiagramData(input.template)
                }
            }
        },
        include: {
            diagrams: true
        }
    });
}

// Get all projects owned by or shared with the user
export async function getUserProjects(userId: string) {
    return prisma.project.findMany({
        where: {
            OR: [
                { ownerId: userId },
                {
                    members: {
                        some: { userId }
                    }
                }
            ]
        },
        orderBy: {
            updatedAt: "desc"
        },
        include: {
            diagrams: {
                orderBy: {
                    updatedAt: "desc"
                },
                select: {
                    id: true,
                    name: true,
                    data: true,
                    updatedAt: true
                }
            },
            _count: {
                select: {
                    members: true
                }
            }
        }
    });
}

// Get one project if the user owns it or is a member
export async function getProjectById(
    projectId: string,
    userId: string
) {
    return prisma.project.findFirst({
        where: {
            id: projectId,
            OR: [
                { ownerId: userId },
                {
                    members: {
                        some: { userId }
                    }
                }
            ]
        },
        include: {
            diagrams: true,
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                }
            }
        }
    });
}

// Update project details (owner only)
export async function updateProject(
    projectId: string,
    userId: string,
    data: {
        name?: string;
        description?: string | null;
    }
) {
    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            ownerId: userId
        }
    });

    if (!project) {
        return null;
    }

    return prisma.project.update({
        where: { id: projectId },
        data
    });
}

// Delete a project (owner only)
export async function deleteProject(
    projectId: string,
    userId: string
) {
    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            ownerId: userId
        }
    });

    if (!project) {
        return null;
    }

    return prisma.project.delete({
        where: { id: projectId }
    });
}

//Update an existing project's ER diagram

export async function updateProjectDiagram(
    projectId: string,
    diagramId: string,
    userId: string,
    diagramData: Prisma.InputJsonValue
) {

    // Check whether the user can edit the project or not
    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            OR: [
                { ownerId: userId },
                {
                    members: {
                        some: {
                            userId,
                            role: "EDITOR"
                        }
                    }
                }
            ]
        }
    })

    if (!project) {
        return null;
    }

    //Check whether the diagram belongs to the project
    const diagram = await prisma.diagram.findFirst({
        where: {
            id: diagramId,
            projectId
        }
    });

    if (!diagram) {
        return null;
    }

    //Save the updated diagram

    return prisma.$transaction(async (tx) => {
        const updatedDiagram = await tx.diagram.update({
            where: {
                id: diagramId,
            },
            data: {
                data: diagramData,
            }
        });

        //Update the project's updatedAt timestamp

        await tx.project.update({
            where: {
                id: projectId,
            },
            data: {
                updatedAt: new Date()
            }
        });

        return updatedDiagram;
    })
}