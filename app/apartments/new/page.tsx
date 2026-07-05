"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Euro,
  Ruler,
  Plus,
  ArrowLeft,
  Home,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createApartment } from "@/app/actions/apartments";
import {
  ApartmentInsertSchema,
  type ApartmentInsert,
} from "@/lib/schemas/apartment";

type FormState = {
  address: string;
  monthly_rent: string;
  charges: string;
  surface_area: string;
  strengths: string;
  weaknesses: string;
};

type FormErrors = Partial<Record<keyof ApartmentInsert, string>>;

const INITIAL_STATE: FormState = {
  address: "",
  monthly_rent: "",
  charges: "",
  surface_area: "",
  strengths: "",
  weaknesses: "",
};

function splitToList(value: string): string[] {
  return value
    .split(",")
    .map((s: string) => s.trim())
    .filter((s: string) => s.length > 0);
}

export default function NewApartmentPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const updateField = useCallback(
    (field: keyof FormState, value: string) => {
      setForm((prev: FormState) => ({ ...prev, [field]: value }));
      setErrors((prev: FormErrors) => {
        const next = { ...prev };
        delete next[field as keyof ApartmentInsert];
        return next;
      });
      setGeneralError(null);
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setGeneralError(null);

      const payload: ApartmentInsert = {
        address: form.address,
        monthly_rent: Number(form.monthly_rent),
        charges: Number(form.charges),
        surface_area: Number(form.surface_area),
        strengths: splitToList(form.strengths),
        weaknesses: splitToList(form.weaknesses),
      };

      const result = ApartmentInsertSchema.safeParse(payload);

      if (!result.success) {
        const fieldErrors: FormErrors = {};
        for (const issue of result.error.issues) {
          const path = issue.path[0] as keyof ApartmentInsert | undefined;
          if (path) {
            fieldErrors[path] = issue.message;
          }
        }
        setErrors(fieldErrors);
        return;
      }

      setIsLoading(true);
      try {
        await createApartment(result.data);
        router.push("/");
      } catch (e: unknown) {
        const message =
          e instanceof Error
            ? e.message
            : "Une erreur est survenue lors de la cr&eacute;ation.";
        setGeneralError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [form, router]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-stone-50 to-slate-100">
      <Header />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mx-auto"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour &agrave; l&apos;accueil
          </Link>

          <div className="bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[2rem] shadow-2xl shadow-slate-200/50 overflow-hidden">
            <div className="relative px-8 py-10 md:px-12 md:py-14 bg-gradient-to-br from-slate-900 to-slate-800">
              <div className="absolute top-0 right-0 p-8 opacity-20">
                <Home className="w-24 h-24 text-white" />
              </div>
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white/80 text-xs font-medium mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  Nouveau bien
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                  Ajouter un appartement
                </h1>
                <p className="mt-3 text-slate-300 max-w-lg">
                  Renseignez les informations de la visite pour le comparer aux
                  autres candidats et calculer son prix au m&egrave;tre carr&eacute;.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
              <AnimatePresence mode="wait">
                {generalError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-start gap-3 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-rose-700"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium">{generalError}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="address"
                    className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                  >
                    <MapPin className="w-4 h-4 text-slate-400" />
                    Adresse
                  </label>
                  <input
                    id="address"
                    type="text"
                    value={form.address}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      updateField("address", e.target.value)
                    }
                    placeholder="12 rue de la R&eacute;publique, 75001 Paris"
                    className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all"
                  />
                  {errors.address && (
                    <p className="text-sm font-medium text-rose-500">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="monthly_rent"
                      className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Euro className="w-4 h-4 text-slate-400" />
                      Loyer mensuel
                    </label>
                    <input
                      id="monthly_rent"
                      type="number"
                      min="0"
                      step="any"
                      value={form.monthly_rent}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updateField("monthly_rent", e.target.value)
                      }
                      placeholder="1200"
                      className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all"
                    />
                    {errors.monthly_rent && (
                      <p className="text-sm font-medium text-rose-500">
                        {errors.monthly_rent}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="charges"
                      className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Euro className="w-4 h-4 text-slate-400" />
                      Charges mensuelles
                    </label>
                    <input
                      id="charges"
                      type="number"
                      min="0"
                      step="any"
                      value={form.charges}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updateField("charges", e.target.value)
                      }
                      placeholder="150"
                      className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all"
                    />
                    {errors.charges && (
                      <p className="text-sm font-medium text-rose-500">
                        {errors.charges}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="surface_area"
                      className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                      <Ruler className="w-4 h-4 text-slate-400" />
                      Surface (m&egrave;tre carr&eacute;)
                    </label>
                    <input
                      id="surface_area"
                      type="number"
                      min="0"
                      step="any"
                      value={form.surface_area}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updateField("surface_area", e.target.value)
                      }
                      placeholder="45"
                      className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all"
                    />
                    {errors.surface_area && (
                      <p className="text-sm font-medium text-rose-500">
                        {errors.surface_area}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="strengths"
                    className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                  >
                    <Plus className="w-4 h-4 text-emerald-500" />
                    Points forts
                  </label>
                  <textarea
                    id="strengths"
                    rows={3}
                    value={form.strengths}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      updateField("strengths", e.target.value)
                    }
                    placeholder="Lumineux, double vitrage, cave..."
                    className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all resize-none"
                  />
                  {errors.strengths && (
                    <p className="text-sm font-medium text-rose-500">
                      {errors.strengths}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="weaknesses"
                    className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    Points faibles
                  </label>
                  <textarea
                    id="weaknesses"
                    rows={3}
                    value={form.weaknesses}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      updateField("weaknesses", e.target.value)
                    }
                    placeholder="Rue bruyante, ascenseur en panne..."
                    className="w-full rounded-2xl border border-slate-200 bg-white/70 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-0 focus:outline-none transition-all resize-none"
                  />
                  {errors.weaknesses && (
                    <p className="text-sm font-medium text-rose-500">
                      {errors.weaknesses}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-4">
                <Link
                  href="/"
                  className="px-6 py-3 rounded-2xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all"
                >
                  Annuler
                </Link>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white text-sm font-semibold shadow-lg shadow-slate-900/20 hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Cr&eacute;ation...
                    </span>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Cr&eacute;er l&apos;appartement
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
