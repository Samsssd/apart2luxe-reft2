"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Euro,
  Maximize,
  Save,
  Loader2,
  AlertTriangle,
  Home,
  Sparkles,
  FileText,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useApartmentsStore } from "@/lib/stores/useApartmentsStore";
import { updateApartment } from "@/app/actions/apartments";
import { ApartmentUpdateSchema } from "@/lib/schemas/apartment";
import type { ApartmentsRow } from "@/lib/supabase/tables";

type FormState = {
  address: string;
  monthly_rent: string;
  charges: string;
  surface_area: string;
  strengths: string;
  weaknesses: string;
};

const INITIAL_FORM: FormState = {
  address: "",
  monthly_rent: "",
  charges: "",
  surface_area: "",
  strengths: "",
  weaknesses: "",
};

function formatNumberInput(value: number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-stone-200/60 bg-white/50 p-8 backdrop-blur-sm">
      <div className="space-y-6">
        {[0, 1, 2, 3].map((i: number) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 rounded bg-stone-200" />
            <div className="h-12 w-full rounded-xl bg-stone-200/70" />
          </div>
        ))}
        <div className="h-12 w-full rounded-xl bg-stone-200" />
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-rose-200/60 bg-rose-50/80 p-8 text-center backdrop-blur-sm"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100">
        <AlertTriangle className="h-7 w-7 text-rose-600" />
      </div>
      <h2 className="mb-2 text-lg font-semibold text-stone-900">
        Impossible de charger l&apos;appartement
      </h2>
      <p className="mb-6 text-stone-600">{message}</p>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
      >
        Réessayer
      </button>
    </motion.div>
  );
}

function NotFoundState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-stone-200/60 bg-white/50 p-12 text-center backdrop-blur-sm"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
        <Home className="h-7 w-7 text-stone-400" />
      </div>
      <h2 className="mb-2 text-lg font-semibold text-stone-900">
        Appartement introuvable
      </h2>
      <p className="mb-6 text-stone-600">
        L&apos;appartement que vous souhaitez modifier n&apos;existe pas ou a été supprimé.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l&apos;accueil
      </Link>
    </motion.div>
  );
}

export default function EditApartmentPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === "string" ? params.id : "";

  const { apartments, loading, error, fetchApartments } = useApartmentsStore();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [hasPrefilled, setHasPrefilled] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchApartments();
  }, [fetchApartments]);

  const apartment: ApartmentsRow | undefined = useMemo(() => {
    return apartments.find((a: ApartmentsRow) => a.id === id);
  }, [apartments, id]);

  useEffect(() => {
    if (apartment && !hasPrefilled) {
      setForm({
        address: apartment.address ?? "",
        monthly_rent: formatNumberInput(apartment.monthly_rent),
        charges: formatNumberInput(apartment.charges),
        surface_area: formatNumberInput(
          typeof apartment.surface_area === "number" ? apartment.surface_area : null
        ),
        strengths: typeof apartment.strengths === "string" ? apartment.strengths : "",
        weaknesses: typeof apartment.weaknesses === "string" ? apartment.weaknesses : "",
      });
      setHasPrefilled(true);
    }
  }, [apartment, hasPrefilled]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev: FormState) => ({ ...prev, [name]: value }));
    setFieldErrors((prev: Record<string, string>) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !apartment) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    const payload = {
      address: form.address.trim(),
      monthly_rent: Number(form.monthly_rent),
      charges: Number(form.charges),
      surface_area: Number(form.surface_area),
      strengths: form.strengths.trim(),
      weaknesses: form.weaknesses.trim(),
    };

    const parsed = ApartmentUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      const issues = parsed.error.issues;
      const nextErrors: Record<string, string> = {};
      issues.forEach((issue) => {
        const key = issue.path[0];
        if (typeof key === "string") {
          nextErrors[key] = issue.message;
        }
      });
      setFieldErrors(nextErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await updateApartment(id, parsed.data);
      if (result && typeof result === "object" && "error" in result) {
        const errorValue = (result as { error: unknown }).error;
        setSubmitError(typeof errorValue === "string" ? errorValue : "Une erreur est survenue.");
        setIsSubmitting(false);
        return;
      }
      router.push("/");
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : "Une erreur est survenue lors de la mise à jour.";
      setSubmitError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-white to-stone-100 text-stone-900">
      <Header />

      <main className="relative z-10 px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour à la liste
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-10"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
                Modifier l&apos;appartement
              </h1>
            </div>
            <p className="mt-3 text-stone-600">
              Mettez à jour les informations de la fiche. Les changements seront pris en compte immédiatement.
            </p>
          </motion.div>

          {loading && !apartment ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchApartments} />
          ) : !apartment ? (
            <NotFoundState />
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              onSubmit={handleSubmit}
              className="rounded-2xl border border-stone-200/60 bg-white/70 p-6 shadow-sm backdrop-blur-sm sm:p-10"
            >
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                  >
                    <MapPin className="h-4 w-4 text-stone-500" />
                    Adresse
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="12 rue de la Paix, 75002 Paris"
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                  <AnimatePresence>
                    {fieldErrors.address && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 text-sm text-rose-600"
                      >
                        {fieldErrors.address}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="monthly_rent"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                    >
                      <Euro className="h-4 w-4 text-stone-500" />
                      Loyer mensuel
                    </label>
                    <input
                      id="monthly_rent"
                      name="monthly_rent"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.monthly_rent}
                      onChange={handleChange}
                      placeholder="1200"
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                    <AnimatePresence>
                      {fieldErrors.monthly_rent && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 text-sm text-rose-600"
                        >
                          {fieldErrors.monthly_rent}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label
                      htmlFor="charges"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                    >
                      <Euro className="h-4 w-4 text-stone-500" />
                      Charges
                    </label>
                    <input
                      id="charges"
                      name="charges"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.charges}
                      onChange={handleChange}
                      placeholder="150"
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                    <AnimatePresence>
                      {fieldErrors.charges && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 text-sm text-rose-600"
                        >
                          {fieldErrors.charges}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label
                      htmlFor="surface_area"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                    >
                      <Maximize className="h-4 w-4 text-stone-500" />
                      Surface m²
                    </label>
                    <input
                      id="surface_area"
                      name="surface_area"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.surface_area}
                      onChange={handleChange}
                      placeholder="45"
                      className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                    />
                    <AnimatePresence>
                      {fieldErrors.surface_area && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 text-sm text-rose-600"
                        >
                          {fieldErrors.surface_area}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="strengths"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                  >
                    <Sparkles className="h-4 w-4 text-stone-500" />
                    Points forts
                  </label>
                  <textarea
                    id="strengths"
                    name="strengths"
                    rows={4}
                    value={form.strengths}
                    onChange={handleChange}
                    placeholder="Lumineux, calme, proche des transports..."
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                  <AnimatePresence>
                    {fieldErrors.strengths && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 text-sm text-rose-600"
                      >
                        {fieldErrors.strengths}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div>
                  <label
                    htmlFor="weaknesses"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-stone-700"
                  >
                    <FileText className="h-4 w-4 text-stone-500" />
                    Points faibles
                  </label>
                  <textarea
                    id="weaknesses"
                    name="weaknesses"
                    rows={4}
                    value={form.weaknesses}
                    onChange={handleChange}
                    placeholder="Rue bruyante, cuisine petite..."
                    className="w-full resize-none rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                  />
                  <AnimatePresence>
                    {fieldErrors.weaknesses && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 text-sm text-rose-600"
                      >
                        {fieldErrors.weaknesses}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <AnimatePresence>
                {submitError && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
                >
                  Annuler
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-stone-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Enregistrer les modifications
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
