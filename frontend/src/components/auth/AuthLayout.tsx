import type { ReactNode } from "react";
import './Auth.css';

type AuthLayoutProps = {
    pageTitle: string; 
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
};

export default function AuthLayout({
    title,
    subtitle,
    children,
    footer
}: AuthLayoutProps) {
    return (
        <main className="auth-page">
            
            <div className="auth-frame">

                {/* Left branding panel */}
                <aside className="auth-sidebar">

                    <div className="auth-brand">
                        <div className="brand-makr">ER</div>
                        <span>SchemaSync</span>
                    </div>

                    <div className="sidebar-main">
                        <h2>
                            Design together.
                            <br />
                            Build with confidence
                        </h2>

                        <p className="sidebar-description">
                            A collaborative workspace for creating,
                            reviewing, and managing your database schemas.
                        </p>

                        {/* Decorative ER diagram */}
                        <div className="mini-erd">

                            <div className="mini-erd-table">
                                <h4>Customer</h4>
                                <div className="mini-erd-row">
                                    <span>PK &nbsp; id</span>
                                    <span>INTEGER</span>
                                </div>

                                <div className="mini-erd-row">
                                    <span>name</span>
                                    <span>VARCHAR</span>
                                </div>
                            </div>

                            <div className="erd-relation">
                                <span>1</span>
                                <div />
                                <span>N</span>
                            </div>

                            <div className="mini-erd-table">
                                <h4>Order</h4>
                                <div className="mini-erd-row">
                                    <span>PK &nbsp; id</span>
                                    <span>INTEGER</span>
                                </div>
                                <div className="mini-erd-row">
                                    <span>FK &nbsp; customer_id</span>
                                </div>
                            </div>

                        </div>

                        <p className="sidebar-tagline">
                            Keep your schema clear, consistent, and conflict-free.
                        </p>
                    </div>

                    <div className="sidebar-footer">
                        COLLABORATIVE ER DIAGRAM EDITOR &nbsp;·&nbsp; NEPAL
                    </div>

                </aside>

                {/* Right authentication panel */}
                <section className="auth-main">

                    <div className="auth-card">

                        <div className="card-brand">
                            <div className="brand-mark">ER</div>
                            <span>SchemaSync</span>
                        </div>

                        <div className="auth-card-heading">
                            <h1>{title}</h1>
                            <p>{subtitle}</p>
                        </div>

                        {children}

                        <div className="auth-footer">
                            {footer}
                        </div>

                    </div>

                </section>

            </div>
        </main>
    );
}