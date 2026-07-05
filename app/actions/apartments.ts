"use client";

import { z } from "zod";
import { supabase } from "@/lib/supabase/client";
import { TABLES, ApartmentsRow } from "@/lib/supabase/tables";
import {
  ApartmentInsertSchema,
  ApartmentUpdateSchema,
  ApartmentInsert,
  ApartmentUpdate,
} from "@/lib/schemas/apartment";

export async function createApartment(
  data: ApartmentInsert
): Promise<{ success: true; data: ApartmentsRow } | { success: false; error: string[] }> {
  const parsed = ApartmentInsertSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues.map((issue: z.ZodIssue) => issue.message) };
  }

  const { data: apartment, error } = await supabase
    .from(TABLES.apartments)
    .insert(parsed.data)
    .select()
    .single();

  if (error) {
    return { success: false, error: [error.message] };
  }

  return { success: true, data: apartment as ApartmentsRow };
}

export async function updateApartment(
  id: string,
  data: ApartmentUpdate
): Promise<{ success: true; data: ApartmentsRow } | { success: false; error: string[] }> {
  const cleanedData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      cleanedData[key] = value;
    }
  }

  const parsed = ApartmentUpdateSchema.safeParse(cleanedData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues.map((issue: z.ZodIssue) => issue.message) };
  }

  const { data: apartment, error } = await supabase
    .from(TABLES.apartments)
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { success: false, error: [error.message] };
  }

  return { success: true, data: apartment as ApartmentsRow };
}

export async function deleteApartment(
  id: string
): Promise<{ success: true } | { success: false; error: string[] }> {
  const { error } = await supabase
    .from(TABLES.apartments)
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: [error.message] };
  }

  return { success: true };
}
