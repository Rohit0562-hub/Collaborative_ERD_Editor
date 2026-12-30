import { Router } from "express";

import { authenticate } from "../middleware/authenticate";

import {
    createProjectController,
    getUserProjectsController,
    getProjectByIdController,
    updateProjectController,
    updateProjectDiagramController,
    deleteProjectController
} from "../controllers/project.controller";

const router = Router();

router.use(authenticate);

router.post("/", createProjectController);
router.get("/", getUserProjectsController);
router.get("/:id", getProjectByIdController);
router.patch("/:id", updateProjectController);
router.put("/:projectId/diagrams/:diagramId", updateProjectDiagramController);
router.delete("/:id", deleteProjectController);

export default router;