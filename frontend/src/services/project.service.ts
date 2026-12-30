const API_URL = import.meta.env.VITE_API_URL;
import type { ERDiagram } from "../types/erd";

export type ProjectTemplate = 
    | "blank"
    | "ecommerce"
    | "project-management";

export type CreateProjectData = {
    name: string;
    description: string;
    template: ProjectTemplate;
};

export type ProjectDiagram = {
    id: string;
    name: string;
    data: ERDiagram;
    updatedAt: string;
};

export type Project = {
    id: string;
    name: string;
    description: string | null;
    ownerId: string;
    createdAt: string;
    updatedAt: string;
    diagrams: ProjectDiagram[];
};

type ProjectListResponse = {
    success: boolean;
    projects: Project[];
};

type SingleProjectResponse = {
    success: boolean;
    message?: string;
    project: Project;
};

async function handleResponse<T>(response: Response): Promise<T> {
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data as T;
}

//Get all projects belonging to the logged-in user
export async function getProjects(): Promise<Project[]> {
    const reponse = await fetch(`${API_URL}/projects`, {
        method: "GET",
        credentials: "include"
    });

    const data = await handleResponse<ProjectListResponse>(reponse);

    return data.projects;
}

//Create a new project
export async function createProject(
    projectData: CreateProjectData
): Promise<Project> {
    const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(projectData)
    });

    const data = await handleResponse<SingleProjectResponse>(response);

    return data.project;
}

// Get one project
export async function getProjectById(
    projectId: string
): Promise<Project> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    const data = await handleResponse<SingleProjectResponse>(response);

    return data.project;
}

//Update project details
export async function updateProject(
    projectId: string,
    projectData: {
        name?: string;
        description?: string | null;
    }
): Promise<Project> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(projectData)
        }
    );

    const data = await handleResponse<SingleProjectResponse>(response);

    return data.project;
}

// Save an ER Diagram

export async function saveProjectDiagram(
    projectId: string,
    diagramId: string,
    diagramData: ERDiagram

): Promise<ProjectDiagram> {
    const response = await fetch (
        `${API_URL}/projects/${projectId}/diagrams/${diagramId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                data: diagramData
            })
        }
    );
    
    const data = await handleResponse<{
        success: boolean;
        message: string;
        diagram: ProjectDiagram;
    }>(response);

    return data.diagram;
}

//Delete a project

export async function deleteProject (
    projectId: string
): Promise<void> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    await handleResponse<{ success: boolean; message: string }>(response);
}