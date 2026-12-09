import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ArrowLeft,
  RotateCcw,
  LayoutDashboard,
  Bookmark,
  FileX,
  Highlighter,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundComponent() {
  return (
    <div className="flex h-dvh w-full flex-col bg-stone-100 dark:bg-stone-950 text-stone-900 dark:text-stone-100 select-none overflow-hidden font-sans">

      {/* 1. BARRE SUPERIEURE : REGISTRE DE CLASSE */}
      <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 px-4 sm:px-6 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-600/10 text-amber-700 dark:text-amber-400 border border-amber-600/20">
            <BookOpen size={18} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
              PROGRAMME_PEDAGOGIQUE
            </span>
            <span className="text-[10px] text-stone-500 dark:text-stone-400">
              STAF PRINT CENTER ACADEMY
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
            PAGE_CORROMPUE // 404
          </span>
        </div>
      </header>

      {/* 2. ZONE CENTRALE : MANUEL / LIVRE OUVERT */}
      <main className="relative flex flex-1 flex-col items-center justify-center p-4 sm:p-8 bg-stone-200/50 dark:bg-stone-900/40 overflow-y-auto">

        {/* Structure du Livre d'Enseignement */}
        <div className="relative w-full max-w-2xl rounded-2xl border border-stone-300 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-6 sm:p-10 shadow-2xl">

          {/* Marque-page d'onglet latéral */}
          <div className="absolute -top-3 right-8 flex items-center gap-1 rounded-t-md bg-rose-600 px-3 py-1 text-[10px] font-mono font-bold text-white shadow-sm">
            <Bookmark size={12} /> CHAPITRE_INEXISTANT
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">

            {/* Colonne Gauche : Illustration du Manuel */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl bg-stone-100 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700/60 text-center">
              <div className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <FileX size={32} />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  ?
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-stone-700 dark:text-stone-300">
                TOME #404
              </span>
              <span className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                Index des leçons
              </span>
            </div>

            {/* Colonne Droite : Contenu de la Leçon Manquante */}
            <div className="md:col-span-8 flex flex-col text-left">

              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-600 dark:text-amber-400 mb-1">
                <Highlighter size={14} /> LEÇON NON INSCRITE
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                Page manquante dans le manuel
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-sans">
                La référence ou le chapitre pédagogique que vous essayez d'étudier n'a pas été imprimé dans cette édition du programme.
              </p>

              {/* Annotation style correction au stylo */}
              <div className="mt-4 rounded-lg border-l-4 border-rose-500 bg-rose-500/5 dark:bg-rose-500/10 p-3 font-mono text-[11px] text-stone-700 dark:text-stone-300 space-y-1">
                <div className="flex justify-between font-bold text-rose-600 dark:text-rose-400">
                  <span>Note du Formateur :</span>
                  <span>404_NOT_FOUND</span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 italic">
                  Veuillez vérifier l'index du cours ou retourner au sommaire principal.
                </p>
              </div>

            </div>

          </div>

          {/* Actions du Manuel */}
          <div className="mt-8 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 justify-end">
            <Button asChild size="default" className="rounded-full font-semibold shadow-md bg-stone-900 dark:bg-stone-100 text-stone-100 dark:text-stone-900 hover:bg-stone-800">
              <Link to="/">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Sommaire du cours
              </Link>
            </Button>

            <Button
              variant="outline"
              size="default"
              className="rounded-full font-semibold border-stone-300 dark:border-stone-700"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Page précédente
            </Button>

            <Button
              variant="ghost"
              size="default"
              className="rounded-full text-stone-500 dark:text-stone-400"
              onClick={() => window.location.reload()}
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Recharger
            </Button>
          </div>

        </div>

      </main>

      {/* 3. FOOTER : NUMÉROTATION DE PAGE */}
      <footer className="flex h-9 w-full shrink-0 items-center justify-between border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 px-4 font-mono text-[11px] text-stone-500">
        <span>STAF PRINT CENTER // EDITIONS</span>
        <span className="font-bold">— PAGE 404 —</span>
        <span className="hidden sm:inline">ANNEE ACADEMIQUE 2026</span>
      </footer>

    </div>
  );
}