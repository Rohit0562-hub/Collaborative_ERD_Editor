
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import ProjectStats from "../../components/dashboard/ProjectStats";
import ProjectList from "../../components/dashboard/ProjectList";
import TemplateSection from "../../components/dashboard/TemplateSection";

import { useAuth } from "../../context/AuthContext";

import "../../styles/dashboard.css";

export default function Dashboard() {

    const { user } = useAuth();

    const firstName = user?.name?.split(" ")[0] || "there";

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

                        <button className="new-project-button">
                            + New project
                        </button>

                    </div>

                    {/* Project statistics */}

                    <ProjectStats
                        totalProjects={8}
                        sharedProjects={3}
                        recentActivity={12}
                    />

                    {/* Recent projects */}

                    <ProjectList />

                    {/* Templates */}

                    <TemplateSection />

                </main>

            </div>

        </div>
    );
}
