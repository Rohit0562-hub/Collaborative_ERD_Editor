import { Request, Response } from "express";

import {
    createProject,
    getUserProjects,
    getProjectById,
    updateProject,
    deleteProject,
    updateProjectDiagram
} from "../services/project.service";
import { Prisma } from "../generated/prisma/client";
import { success } from "zod";

// Create a new project
export async function createProjectController(
    req: Request,
    res: Response
) {
    try {
        const { name, description, template } = req.body;

        const project = await createProject(req.user!.id, {
            name,
            description,
            template
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });
    } catch (error) {
        console.error("Create project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create project"
        });
    }
}

// Get all projects belonging to the logged-in user
export async function getUserProjectsController(
    req: Request,
    res: Response
) {
    try{

        const projects = await getUserProjects(req.user!.id);

        res.status(200).json({
            success: true,
            projects
        });
    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve projects"
        });
    }
}

// Get one project by ID
export async function getProjectByIdController(
    req: Request,
    res: Response
) {
    try {
        const { id } = req.params;

        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invaid project ID"
            });
            return;
        }

        const project = await getProjectById(id, req.user!.id);

        if (!project) {
            res.status(404).json({
                success: false,
                message: "Project not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            project
        });
    } catch (error) {
        console.error("Get project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve project"
        });
    }
}

export async function updateProjectController(
    req: Request,
    res: Response
) {
    try {

        const { id } = req.params;

        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invaid project ID"
            });
            return;
        }

        const { name, description } = req.body;

        const project = await updateProject(id, req.user!.id, {name, description});

        if (!project) {
            res.status(404).json({
                success: false, 
                message: "Project not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project
        });
    } catch (error) {
        console.error("Update project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update project"
        });
    }
}

export async function updateProjectDiagramController (
    req: Request,
    res: Response
) {
    try {

        const { projectId, diagramId } = req.params;
        const { data } = req.body;

        if (
            typeof projectId !== "string" ||
            typeof diagramId !== "string"
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid project or diagram ID"
            });

            return;
        }

        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data) ||
            !Array.isArray(data.tables) ||
            !Array.isArray(data.foreignKeys)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid Diagram data"
            });

            return;
        }

        const diagram = await updateProjectDiagram(
            projectId,
            diagramId,
            req.user!.id,
            data as Prisma.InputJsonValue
        );

        if (!diagram) {
            res.status(404).json({
                success: false,
                message: "Project or diagram not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Diagram saved successfully",
            diagram
        });

    } catch (error) {
        console.log("Update diagram error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update diagram"
        });
    }
}

export async function deleteProjectController(
    req: Request,
    res: Response
) {
    try {

        const { id } = req.params;
        
        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
            return;
        }

        const project = await deleteProject(id, req.user!.id);

        if (!project) {
            res.status(404).json({
                success: false,
                message: "Project not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });
    } catch (error) {
        console.error("Delete project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
}