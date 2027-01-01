import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    getProjects,
    createProject as createProjectRequest
} from "../../services/project.service";

import { mapProjectToDashboard } from "../../utils/projectMapper";

import type { DashboardProject } from "../../data/dashboardData";

import DashboardHeader from "../../components/dashboard/DashboardHeader";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import ProjectStats from "../../components/dashboard/ProjectStats";
import ProjectList from "../../components/dashboard/ProjectList";
import TemplateSection from "../../components/dashboard/TemplateSection";


import CreateProjectModal from "../../components/dashboard/CreateProjectModal";

import type {
    CreateProjectData,
    ProjectTemplate
} from "../../components/dashboard/CreateProjectModal";

import "../../styles/dashboard.css";

export default function Dashboard() {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [projects, setProjects] = useState<DashboardProject[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [projectError, setProjectError] = useState("");

    const [showModal, setShowModal] = useState(false);

    const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate>("blank");

    const firstName = user?.name?.split(" ")[0] || "there";

    useEffect(() => {
        async function loadProjects() {
            try {
                setLoadingProjects(true);
                setProjectError("");

                const backendProjects = await getProjects();

                const mappedProjects = backendProjects.map((project) => 
                    mapProjectToDashboard(project, user!.id)
            );

            setProjects(mappedProjects);
            
            } catch (error) {
                console.error("Failed to load project:", error);

                setProjectError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load projects"
                );
            } finally {
                setLoadingProjects(false);
            }
        }

        if (user?.id) {
            loadProjects();
        }
    }, [user?.id]);

    function openCreateModal(template: ProjectTemplate = "blank") {
        setSelectedTemplate(template);
        setShowModal(true);
    }

    async function handleCreateProject(data: CreateProjectData) {

        try {
            setProjectError("");

            const newProject = await createProjectRequest(data);

            const mappedProject = mapProjectToDashboard(
                newProject,
                user!.id
            );
            
            setProjects((previousProjects) => [
                mappedProject,
                ...previousProjects
            ]);
        } catch (error) {
            console.error("Failed to create project:", error);

            setProjectError(
                error instanceof Error
                    ? error.message
                    : "Failed to create project"
            );
        }
    }

    function handleOpenProject(projectId: string) {
        navigate(`/editor/${projectId}`);
    }

    return (
        <div className="dashboard-page">

            <DashboardHeader />

            <div className="dashboard-body">

                <DashboardSidebar />

                <main className="dashboard-main">

                    {/* Welcome section */}

                    <div className="dashboard-welcome">

                        <div>
                            <span className="breadcrumb">
                                WORKSPACE / PROJECTS
                            </span>

                            <h1>
                                Good evening, {firstName}
                            </h1>

                            <p>
                                Pick up where you left off or start
                                a new database design.
                            </p>
                        </div>

                        <button 
                        className="new-project-button"
                        onClick={() => openCreateModal()}>
                            + New project
                        </button>

                    </div>

                    {/* Project statistics */}

                    <ProjectStats
                        totalProjects={projects.length}
                        sharedProjects={
                            projects.filter(
                                project => project.category === "Shared"
                            ).length
                        }
                        recentActivity={12}
                    />

                    {/* Recent projects */}

                    {loadingProjects ? (
                        <p className="project-loading">
                            Loading your projects...
                        </p>
                    ) : projectError ? (

                        <div className="project-error">
                            <p>{projectError}</p>

                            <button onClick={() => window.location.reload()}>
                                Try again
                            </button>
                        </div>
                    ) : (

                    <ProjectList 
                        projects={projects} 
                        onOpenProject={handleOpenProject}
                    />

                    )}

                    {/* Templates */}

                    <TemplateSection
                        onSelectTemplate={openCreateModal}
                    />

                </main>

            </div>

            {showModal && (
                <CreateProjectModal
                    initialTemplate={selectedTemplate}
                    onClose={() => setShowModal(false)}
                    onCreate={handleCreateProject}    
                />
            )}

        </div>
    );
}
