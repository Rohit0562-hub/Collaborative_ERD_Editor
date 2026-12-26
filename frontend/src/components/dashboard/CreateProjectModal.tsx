import { useState } from "react";
import type { SubmitEvent } from "react";

export type ProjectTemplate = 
    | "blank"
    | "ecommerce"
    | "project-management";

export type CreateProjectData = {
    name: string;
    description: string;
    template: ProjectTemplate;
};

type CreateProjectModalProps = {
    onClose: () => void;
    onCreate: (data: CreateProjectData ) => void;
    initialTemplate?: ProjectTemplate;
};

export default function CreateProjectModal({
    onClose,
    onCreate,
    initialTemplate = "blank"
}: CreateProjectModalProps) {
    
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [template, setTemplate] = useState<ProjectTemplate>(initialTemplate);

    const [error, setError] = useState("");

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) {
            setError("Please eneter a project name.");
            return;
        }

        onCreate({
            name: trimmedName,
            description: description.trim(),
            template
        });
    }

    return(
        <div 
            className="modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                onClose();
                }
            }}
        >
            <div
                className="create-project-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-project-title"
            >
                <div className="modal-header">
                    <div>
                        <h2 id="create-project-title">
                            Create new project
                        </h2>

                        <p>
                            Set up a new database design workspace.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        x
                    </button>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="modal-body">

                        <div className="form-group">
                            <label htmlFor="project-form">
                                Project name
                            </label>

                            <input
                                id="project-name"
                                type="text"
                                placeholder="e.g. E-commerce database"
                                value={name}
                                onChange={(event) => {
                                    setName(event.target.value);
                                    setError("");
                                }}
                                maxLength={100}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="project-description">
                                Description
                                <span className="optional-label">
                                    Optional
                                </span>
                            </label>

                            <textarea
                                id="project-description"
                                placeholder="Describe what this database will be used for..."
                                value={description}
                                onChange={(event) => 
                                    setDescription(event.target.value)
                                }
                                rows={3}
                                maxLength={500}
                            />
                        </div>

                        <div className="form-group">
                            <label>Satrt with</label>

                            <div className="template-options">
                                
                                <button
                                    type="button"
                                    className={`tmeplate-option ${
                                        template === "blank" ? "selected" : ""
                                    }`}
                                    onClick={() => setTemplate("blank")}
                                >
                                    <span className="option-icon">+</span>

                                    <span>
                                        <strong>Blank schema</strong>
                                        <small>Start from scratch</small>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className={`template-option ${
                                        template === "ecommerce" ? "selected" : ""
                                    }`}
                                    onClick={()=> setTemplate("ecommerce")}
                                >
                                    <span className="option-icon">▤</span>

                                    <span>
                                        <strong>E-commerce</strong>
                                        <small>Products and orders</small>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className={`template-option ${
                                        template === "project-management" ? "selected" : ""
                                    }`}
                                    onClick={() =>
                                        setTemplate("project-management")
                                    }
                                >
                                    <span className="option-icon">◷</span>

                                    <span>
                                        <strong>Project Management</strong>
                                        <small>Teams and tasks</small>
                                    </span>
                                    </button>
                            </div>
                        </div>

                        {error && (
                            <p className="modal-error" role="alert">
                                {error}
                            </p>
                        )}

                    </div>

                    <div className="modal-footer">

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="create-button"
                        >
                            Create Project
                        </button>
                    </div>
                </form>
            </div>

        </div>
    );
}
