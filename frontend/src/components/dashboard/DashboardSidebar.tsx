import { NavLink } from "react-router-dom";

export default function DashboardSidebar() {
    return (
        <aside className="dashboard-sidebar">

            <div className="sidebar-section">
                <h3>WORKSPACE</h3>

                <NavLink
                    to="/dashboard" 
                    className={({isActive}) => 
                    `sidebar-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>▦</span>
                    Projects
                </NavLink>

                <NavLink 
                    to="/collaboration"
                    className={({ isActive }) => 
                    `sidebar-link ${isActive ? "active" : ""}`
                    }
                >

                    <span>♧</span>
                    Collaboration
                </NavLink>
            </div>

            <div className="sidebar-section">
                <h3>RECENT</h3>

                <div className="recent-projects">
                    <button>E-commerce schema</button>
                    <button>University portal</button>
                    <button>Inventory database</button>
                </div>
            </div>

            <div className="sidebar-section sidebar-resources">
                <h3>RESOURCES</h3>

                <button className="sidebar-resource">
                    Documentation ↗
                </button>

                <button className="sidebar-resource">
                    Keyboard shortcuts
                </button>
            </div>
            
        </aside>
    );
}