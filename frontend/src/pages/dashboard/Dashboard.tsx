import { useState } from "react";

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

import {
    dashboardProjects,
    type DashboardProject
} from "../../data/dashboardData";


import { useAuth } from "../../context/AuthContext";

import "../../styles/dashboard.css";

export default function Dashboard() {

    const { user } = useAuth();

    const [projects, setProjects] = 
        useState<DashboardProject[]>(dashboardProjects);

    const [showModal, setShowModal] = useState(false);

    const [selectedTemplate, setSelectedTemplate] = 
        useState<ProjectTemplate>("blank");

    const firstName = user?.name?.split(" ")[0] || "there";

    function openCreateModal(template: ProjectTemplate = "blank") {
        setSelectedTemplate(template);
        setShowModal(true);
    }

    function handleCreateProject(data: CreateProjectData) {

        let tables: DashboardProject["tables"] = [];

        if (data.template === "ecommerce") {
            tables = [
            {
                name: "Customer",
                columns: ["id · INTEGER", "name · VARCHAR"]
            },
            {
                name: "Product",
                columns: ["id · INTEGER", "name · VARCHAR"]
            },
            {
                name: "Order",
                columns: ["id · INTEGER", "customer_id · FK"]
            }

        ]
    }

    if (data.template === "project-management") {
        tables = [
            {
                name: "Team",
                columns: ["id · INTEGER", "name · VARCHAR"]
            },
            {
                name: "Project",
                columns: ["id · INTEGER", "team_id · FK"]
            },
            {
                name: "Task",
                columns: ["id · INTEGER", "project_id · FK"]
            }
        ];
    }

    const newProject: DashboardProject = {
        id: Date.now(),
        name: data.name,
        description: data.description || "No description provided",
        category: "Personal",
        lastEdited: "Just now",
        tables
    };

    setProjects((currnetProjects) => [
        newProject,
        ...currnetProjects
    ]);

    setShowModal(false);
    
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

                    <ProjectList projects={projects} />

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
