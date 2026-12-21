
import TemplateCard from "./TemplateCard";

export default function TemplateSection() {

    const templates = [
        {
            icon: "▤",
            title: "E-commerce",
            description: "Products, customers, orders"
        },
        {
            icon: "◷",
            title: "Project management",
            description: "Teams, tasks, milestones"
        },
        {
            icon: "+",
            title: "Blank schema",
            description: "Start with an empty canvas"
        }
    ];

    function handleTemplateClick(templateName: string) {
        console.log("Selected template:", templateName);
    }

    return (
        <section className="template-section">

            <h2>Start with a template</h2>

            <div className="template-grid">

                {templates.map((template) => (
                    <TemplateCard
                        key={template.title}
                        icon={template.icon}
                        title={template.title}
                        description={template.description}
                        onClick={() =>
                            handleTemplateClick(template.title)
                        }
                    />
                ))}

            </div>

        </section>
    );
}
