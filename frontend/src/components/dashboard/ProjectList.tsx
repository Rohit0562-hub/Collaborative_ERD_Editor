import { useState } from "react";
import type { DashboardProject } from "../../data/dashboardData";

import ProjectCard from "./ProjectCard";

type ProjectListProps = {
    projects: DashboardProject[];
    onOpenProject: (projectId: string) => void;
}

export default function ProjectList({ projects, onOpenProject }: ProjectListProps) {

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [sort, setSort] = useState("recent");

    let filteredProjects = projects.filter((project) => {

            const matchesSearch = project.name.toLowerCase().includes(search.toLowerCase());

            const matchesFilter = filter === "All" || project.category === filter;

            return matchesSearch && matchesFilter;
        });

        if (sort === "alphabetical") {
            filteredProjects = [...filteredProjects].sort((a, b) => 
                a.name.localeCompare(b.name)
            );
        }

        return (
            <section className="recent-projects-selection">

                <div className="projects-heading">

                    <div>
                        <h2>Recent Projects</h2>
                        <p>Your Latest Database Design</p>
                    </div>

                    <div className="project-controls">

                        <input 
                            type="text" 
                            placeholder="⌕ Search for projects...." 
                            value={search} 
                            onChange={(event) => setSearch(event.target.value)}>
                        </input>

                        <select 
                            value={filter}
                            onChange={(event) => setFilter(event.target.value)}
                        >
                            <option value="All">All projects</option>
                            <option value="Personal">Personal</option>
                            <option value="Shared">Shared</option>
                        </select>

                        <select
                            value={sort}
                            onChange={(event) => setSort(event.target.value)}
                        >
                            <option value="recent">Recently Edited</option>
                            <option value="alphabetical">Alphabetical</option>
                        </select>

                    </div>

                </div>

                {filteredProjects.length > 0 ? (
                    
                    <div className="project-grid">
                        {filteredProjects.map((project) => (
                            <ProjectCard 
                                key={project.id}
                                project={project}
                                onClick={() => onOpenProject(project.id)}
                            />
                        ))}
                    </div>
                ) : (
                    
                    <div className="empty-projects">
                        <h3>No Projects Found</h3>
                        <p>Try another search or change your filters</p>
                    </div>

                )}

            </section>
        );
}