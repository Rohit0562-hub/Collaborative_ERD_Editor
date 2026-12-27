import { useNavigate, useParams } from "react-router-dom";

type EditorHeaderProps = {
    onReset: () => void;
};

export default function EditorHeader({
    onReset
}: EditorHeaderProps) {

    const navigate = useNavigate();
    const { projectId } = useParams();

    return (
        <header className="editor-header">

            <div className="editor-brand">

                <div className="editor-logo">
                    ER
                </div>

                <div className="editor-brand-info">
                    <h2>SchemaSync</h2>

                    <p>
                        <span
                            className="breadcrumb-link"
                            onClick={() => navigate("/dashboard")}
                        >
                            Project workspace
                        </span>

                        <span>/</span>
                        {projectId ? "Untitled diagram" : "New diagram"}
                    </p>
                </div>

            </div>

            <div className="editor-header-actions">

                <span className="saved-indicator">
                    <span></span>
                    Saved
                </span>

                <span className="header-avatar">A</span>
                <span className="header-avatar">M</span>

                <button
                    type="button"
                    className="header-secondary-button"
                    disabled
                    title="Version history will be implemented later"
                >
                    Version history
                </button>

                <button
                    type="button"
                    className="header-share-button"
                    disabled
                    title="Collaboration will be implemented later"
                >
                    Share
                </button>

                <button
                    type="button"
                    className="header-reset-button"
                    onClick={onReset}
                >
                    Reset
                </button>

            </div>

        </header>
    );
}
