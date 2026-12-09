import { Link } from "@tanstack/react-router";
import { GraduationCap, ArrowLeft, RotateCcw, BookOpen, Pencil, AlertCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundComponent() {
  return (
    <div className="flex h-dvh w-full flex-col bg-amber-50/40 dark:bg-zinc-950 text-foreground select-none overflow-hidden font-sans">

      {/* 1. BARRE SUPÉRIEURE : PORTAIL ÉTUDIANT */}
      <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
            <GraduationCap size={18} />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs font-bold tracking-wider uppercase text-foreground">
              ESPACE_APPRENANT // LEARNING_HUB
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              STAF PRINT CENTER ACADEMY
            </span>
          </div>
        </div>

        {/* Note / Statut de l'exercice */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-destructive">
            <AlertCircle size={13} /> EXERCICE_INTROUVABLE
          </span>
        </div>
      </header>

      {/* 2. ZONE CENTRALE : CAHIER D'EXERCICE / COPIE D'ÉLÈVE */}
      <main className="relative flex flex-1 flex-col items-center justify-center p-4 sm:p-6 bg-muted/20 overflow-y-auto">
        {/* Motif de fond : Lignes de cahier / Séyès */}
        <div className="pointer-events-none absolute inset-0 grid-field opacity-30" />

        <div className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl backdrop-blur-md">

          {/* Marge rouge style feuille de copie sur le côté */}
          <div className="pointer-events-none absolute top-0 bottom-0 left-6 w-0.5 bg-rose-400/40 hidden sm:block" />

          <div className="relative z-10 flex flex-col items-center text-center sm:pl-4">

            {/* Note d'évaluation rouge (Style 0/20 ou Non Remis) */}
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 font-mono text-xs font-extrabold text-rose-600 dark:text-rose-400">
              <Pencil size={14} />
              <span>STATUT : DEVOIR_NON_TROUVÉ</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Oups ! Leçon introuvable
            </h1>

            <p className="mt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm">
              Le cours, l'exercice ou le support de formation que tu cherches n'est pas disponible dans ton programme d'apprentissage.
            </p>

            {/* Fiche de suivi de l'apprenant */}
            <div className="mt-6 w-full rounded-xl border border-border bg-muted/40 p-4 font-mono text-[11px] sm:text-xs text-left space-y-2">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Module de cours :</span>
                <span className="text-destructive font-semibold">NON_RÉPERTORIÉ</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Progression :</span>
                <span className="text-foreground">Ressource absente</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Code erreur :</span>
                <span className="text-destructive font-bold">404_LESSON_MISSING</span>
              </div>
            </div>

            {/* Actions de retour au parcours d'apprentissage */}
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full justify-center">
              <Button asChild size="default" className="w-full sm:w-auto rounded-full font-semibold shadow-md">
                <Link to="/">
                  <Home className="mr-2 h-4 w-4" />
                  Mes cours
                </Link>
              </Button>

              <Button
                variant="outline"
                size="default"
                className="w-full sm:w-auto rounded-full font-semibold"
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>

              <Button
                variant="ghost"
                size="default"
                className="w-full sm:w-auto rounded-full text-muted-foreground"
                onClick={() => window.location.reload()}
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Recharger
              </Button>
            </div>

          </div>
        </div>
      </main>

      {/* 3. PIED DE PAGE : PROGRESSION ET ACADÉMIE */}
      <footer className="flex h-10 w-full shrink-0 items-center justify-between border-t border-border bg-card px-4 font-mono text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <BookOpen size={13} className="text-primary" /> MON PARCOURS D'APPRENTISSAGE
        </span>
        <span className="hidden sm:inline text-[10px]">
          STAF PRINT CENTER ACADEMY
        </span>
      </footer>

    </div>
  );
}