type TemplateCardProps = {
    icon: string;
    title: string;
    description: string;
    onClick: () => void;
};

export default function TemplateCard ({
    icon,
    title,
    description,
    onClick
} : TemplateCardProps) {

    return (
        <div className="template-card">
            
            <div className="template-info">

                <div className="template-icon">
                    {icon}
                </div>

                <h3>{title}</h3>

            </div>

            <p>{description}</p>

            <button onClick={onClick}>Use Template →</button>

        </div>
    );
}

