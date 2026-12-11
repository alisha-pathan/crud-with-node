// Router layer =  Maps HTTP verbs and URLs (GET /, POST /, PATCH /:id, DELETE /:id) to your Controller functions.
// src\routes\firstCrud.routes.ts 
import { Router } from "express";
import * as firstCrudController from "./firstCrud.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", firstCrudController.getAll);
router.get("/:id", firstCrudController.getById);
router.post("/", firstCrudController.create);
router.put("/:id", firstCrudController.update);
router.patch("/:id", firstCrudController.patch);
router.delete("/:id", firstCrudController.remove);

export default router;

