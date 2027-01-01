import TemplateCard from "./TemplateCard";
import type { ProjectTemplate } from "./CreateProjectModal";

type TemplateSectionProps = {
    onSelectTemplate: (template: ProjectTemplate) => void;
}
export default function TemplateSection({
    onSelectTemplate
}: TemplateSectionProps) {

    const templates: {
        icon: string;
        title: string;
        description: string;
        template: ProjectTemplate;
    }[] = [
        {
            icon: "▤",
            title: "E-commerce",
            description: "Products, customers, orders",
            template: "ecommerce"
        },
        {
            icon: "◷",
            title: "Project management",
            description: "Teams, tasks, milestones",
            template: "project-management"
        },
        {
            icon: "+",
            title: "Blank schema",
            description: "Start with an empty canvas",
            template: "blank"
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
