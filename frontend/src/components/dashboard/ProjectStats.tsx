type ProjectStatsProps = {
    totalProjects: number;
    sharedProjects: number;
    recentActivity: number;
};

export default function ProjectStats({
    totalProjects,
    sharedProjects,
    recentActivity
}: ProjectStatsProps) {

    const stats = [
        {
            title: "YOUR PROEJCTS",
            value: totalProjects.toString().padStart(2, "0"),
            description: "Across your workspace"
        },
        {
            title: "SHARED WITH YOU",
            value: sharedProjects.toString().padStart(2, "0"),
            description: "Collaborative projects"
        },
        {
            title: "RECENT ACTIVITY",
            value: recentActivity.toString().padStart(2, "0"),
            description: "Updated this week"
        }
    ];

    return (
        <div className="project-stats">

            {stats.map((stat) => (
                <div className="stat-card" key={stat.title}>
                    <span>{stat.title}</span>

                    <div className="stat-details">
                        <h2>{stat.value}</h2>
                        <p>{stat.description}</p>
                    </div>
                </div>
            ))}
            
        </div>
    );
}