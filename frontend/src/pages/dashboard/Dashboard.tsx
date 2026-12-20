import DashboardHeader from "../../components/dashboard/DashboardHeader";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dashboard.css";

export default function Dashboard() {
    const { user } = useAuth();

    return (
        <div className="dashboard-page">

            <DashboardHeader />

            <div className="dashboard-body">

                <DashboardSidebar />

                <main className="dashboard-main">

                    <div className="dashboard-welcome">
                        <div>
                            <span className="breadcrumb">
                                WORKSPACE / PROJECTS
                            </span>

                            <h1>
                                Good evening, {user?.name?.split(" ")[0]}
                            </h1>

                            <p>
                                Pick up where you left off or start a new database design.
                            </p>
                        </div>

                        <button className="new-project-button">
                            + New project
                        </button>
                    </div>

                </main>

            </div>
            
        </div>
    );
}
