// Controller layer = Extracts inputs (req.body, req.params), calls the Service, and sends back proper HTTP status codes (200, 201, 404).
// src\controllers\firstCrud.controller.ts 

import type { Request, Response } from "express";
import * as firstCrudService from "../services/firstCrud.service";
import { success, z } from "zod";

// 1. Zod Schemas (Runtime Guards)

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createItemSchema = z.object({
  title: z.string().trim().min(1, { message: "Title is required" }).max(255),
  description: z.string().trim().nullable().optional(),
});

const updateItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().nullable().default(null),
  is_completed: z.boolean(),
})

const patchItemSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").max(255).optional(),
    description: z.string().trim().nullable().optional(),
    is_completed: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

// 2. Controller Handlers
export const getAll = async (req: Request, res: Response) => {
  const items = await firstCrudService.getAllItems();
  res.status(200).json({ data: items });
};

export const getById = async (req: Request, res: Response) => {
  const parsedParams = idParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Invalid ID format" });
    return;
  }

  const item = await firstCrudService.getItemById(parsedParams.data.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.status(200).json({ data: item });
};

export const create = async (req: Request, res: Response) => {
  const parsedBody = createItemSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Validation failed", details: z.flattenError(parsedBody.error) });
    return;
  }

  const newItem = await firstCrudService.createItem(
    parsedBody.data.title,
    parsedBody.data.description
  );
  res.status(201).json({ data: newItem });
};

export const update = async (req: Request, res: Response) => {
  const parsedParams = idParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Invalid ID format" });
    return;
  }

  const parsedBody = updateItemSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Validation failed", details: z.flattenError(parsedBody.error) });
    return;
  }

  const updatedItem = await firstCrudService.updateItem(
    parsedParams.data.id,
    parsedBody.data.title,
    parsedBody.data.description,
    parsedBody.data.is_completed
  );

  if (!updatedItem) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.status(200).json({ data: updatedItem });
};


export const patch = async (req: Request, res: Response) => {
  const parsedParams = idParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Invalid ID format" });
    return;
  }

  const parsedBody = patchItemSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Validation failed", details: z.flattenError(parsedBody.error) });
    return;
  }

  const patchedItem = await firstCrudService.patchItem(parsedParams.data.id, parsedBody.data);
  if (!patchedItem) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.status(200).json({ data: patchedItem });
};



export const remove = async (req: Request, res: Response) => {
  const parsedParams = idParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Invalid ID format" });
    return;
  }

  const deletedItem = await firstCrudService.deleteItem(parsedParams.data.id);
  if (!deletedItem) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.status(200).json({ message: "Item deleted", data: deletedItem });
};


