"use client";
import { create } from "zustand";
import { supabase } from "@/lib/supabase/client";
import { TABLES, ApartmentsRow } from "@/lib/supabase/tables";

function computePricePerM2(row: ApartmentsRow): number {
  if (row.surface_area <= 0) return 0;
  return row.monthly_rent / row.surface_area;
}

interface ApartmentsState {
  apartments: ApartmentsRow[];
  loading: boolean;
  error: string | null;
  fetchApartments: () => Promise<void>;
}

export const useApartmentsStore = create<ApartmentsState>((set) => ({
  apartments: [],
  loading: false,
  error: null,
  fetchApartments: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error: fetchError } = await supabase
        .from(TABLES.apartments)
        .select("*")
        .order("id", { ascending: true }); // initial order, we'll sort client-side

      if (fetchError) throw fetchError;

      const rows = (data as ApartmentsRow[]) ?? [];
      rows.sort((a, b) => computePricePerM2(a) - computePricePerM2(b));

      set({ apartments: rows, loading: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Une erreur est survenue lors du chargement.";
      set({ error: message, loading: false });
    }
  },
}));
