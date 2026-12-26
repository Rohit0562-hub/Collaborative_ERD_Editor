import type { Project } from "../services/project.service";
import type { DashboardProject } from "../data/dashboardData";

import type { ERDiagram } from "../types/erd";

export function mapProjectToDashboard(
    project: Project,
    currentUserId: string
): DashboardProject {
    const diagramData = project.diagrams[0]?.data as ERDiagram | undefined;

    const tables = diagramData?.tables?.map((table) => ({
        name: table.name,
        columns: table.columns.map((column) =>
            `${column.name} · ${column.dataType}`
        )
    })) ?? [];

    return {
        id: project.id,
        name: project.name,
        description: project.description ?? "",
        category: project.ownerId === currentUserId ? "Personal" : "Shared",
        lastEdited: formatLastEdited(project.updatedAt),
        tables
    };
}

function formatLastEdited(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();

    const difference = now.getTime() - date.getTime();

    const minutes = Math.floor(difference / 600000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hours ago`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;

    return date.toLocaleDateString();
}