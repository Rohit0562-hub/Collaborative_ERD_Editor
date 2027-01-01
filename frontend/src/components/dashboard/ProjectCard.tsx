import type { DashboardProject } from "../../data/dashboardData";

type ProjectCardProps = {
    project: DashboardProject;
    onClick: () => void;
};

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
    return (
        <article 
            className="project-card"
            onClick={onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onClick();
                }
            }}
        >

            <div className="project-preview">

                <div className="preview-tables">
                    {project.tables.map((table) => (
                        <div className="preview-table" key={table.name}>

                            <div className="preview-table-header">
                                {table.name}
                            </div>

                            <div className="preview-table-columns">
                                {table.columns.map((column) => (
                                    <span key={column}>
                                        {column}
                                    </span>
                                ))}
                            </div>

                        </div>

                    ))}
                </div>

                {project.tables.length >= 2 && (
                    <div className="preview-relationship" />
                )}

            </div>

            <div className="project-card-content">

                <h3>{project.name}</h3>

                <p className="project-description">
                    {project.description}
                </p>

                <div className="project-card-footer">

                    <span className={`project-category ${project.category.toUpperCase()}`}>
                        {project.category.toUpperCase()}
                    </span>

                    <span className="project-edited">
                        Edited {project.lastEdited}
                    </span>

                </div>
                
            </div>

        </article>
    );
}