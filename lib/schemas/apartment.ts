"use client";

import { z } from "zod";

export const ApartmentInsertSchema = z.object({
  address: z.string().min(1, "L'adresse est requise"),
  monthly_rent: z.number().positive("Le loyer doit être positif"),
  charges: z.number().positive("Les charges doivent être positives"),
  surface_area: z.number().positive("La surface doit être positive"),
  strengths: z.array(z.string()).nullable().optional(),
  weaknesses: z.array(z.string()).nullable().optional(),
});

export const ApartmentUpdateSchema = z.object({
  address: z.string().min(1, "L'adresse est requise").optional(),
  monthly_rent: z.number().positive("Le loyer doit être positif").optional(),
  charges: z.number().positive("Les charges doivent être positives").optional(),
  surface_area: z.number().positive("La surface doit être positive").optional(),
  strengths: z.array(z.string()).nullable().optional(),
  weaknesses: z.array(z.string()).nullable().optional(),
});

export type ApartmentInsert = z.infer<typeof ApartmentInsertSchema>;
export type ApartmentUpdate = z.infer<typeof ApartmentUpdateSchema>;
