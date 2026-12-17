"use client";

import { useState, useTransition } from "react";

import { formatMatchTime } from "@/lib/match-schedule";
import type { MatchResultActionState } from "@/lib/match-result-actions";

type MatchResultFormProps = {
  matchId: string;
  tournamentId: string;
  homePlayerId: string;
  awayPlayerId: string;
  initialScheduledAt: Date | null;
  initialCourt: number | null;
  initialHomeGames: number | null;
  initialAwayGames: number | null;
  initialSet1HomeGames?: number | null;
  initialSet1AwayGames?: number | null;
  initialSet2HomeGames?: number | null;
  initialSet2AwayGames?: number | null;
  initialSet3HomeGames?: number | null;
  initialSet3AwayGames?: number | null;
  updateMatchResult: (formData: FormData) => Promise<MatchResultActionState>;
  clearMatchScore?: (formData: FormData) => Promise<MatchResultActionState>;
  scoreInputLabel?: string;
  useSetsScoring?: boolean;
  /** Label S3 as super tie-break when tournament uses match TB at 1-1. */
  decidingSetIsSuperTiebreak?: boolean;
  compact?: boolean;
  /** When true, only set scores are editable (for public users). */
  scoresOnly?: boolean;
  submitLabel?: string;
};

export default function MatchResultForm({
  matchId,
  tournamentId,
  homePlayerId,
  awayPlayerId,
  initialScheduledAt,
  initialCourt,
  initialHomeGames,
  initialAwayGames,
  initialSet1HomeGames = null,
  initialSet1AwayGames = null,
  initialSet2HomeGames = null,
  initialSet2AwayGames = null,
  initialSet3HomeGames = null,
  initialSet3AwayGames = null,
  updateMatchResult,
  clearMatchScore,
  compact = false,
  decidingSetIsSuperTiebreak = false,
  scoresOnly = false,
  submitLabel = "Save",
}: MatchResultFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputClass = `rounded-md border border-black/15 px-2 py-1 text-xs dark:border-white/20 ${
    compact ? "w-12" : "w-14"
  }`;
  const hasScore =
    initialSet1HomeGames != null ||
    initialSet1AwayGames != null ||
    initialHomeGames != null ||
    initialAwayGames != null;

  function submitUpdate(formData: FormData) {
    startTransition(async () => {
      const result = await updateMatchResult(formData);
      setError(result.error);
    });
  }

  function submitClear(formData: FormData) {
    if (!clearMatchScore) return;
    startTransition(async () => {
      const result = await clearMatchScore(formData);
      setError(result.error);
    });
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <form action={submitUpdate} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="matchId" value={matchId} />
          <input type="hidden" name="tournamentId" value={tournamentId} />
          <input type="hidden" name="homePlayerId" value={homePlayerId} />
          <input type="hidden" name="awayPlayerId" value={awayPlayerId} />
          {scoresOnly ? <input type="hidden" name="scoresOnly" value="1" /> : null}

          {!scoresOnly && (
            <>
              <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
                <span className="sr-only">Time</span>
                <input
                  name="scheduledTime"
                  type="time"
                  defaultValue={formatMatchTime(initialScheduledAt)}
                  className="rounded-md border border-black/15 px-2 py-1 text-xs dark:border-white/20"
                />
              </label>
              <label className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
                <span className="sr-only">Court</span>
                <select
                  name="court"
                  defaultValue={initialCourt ? String(initialCourt) : ""}
                  className="rounded-md border border-black/15 px-2 py-1 text-xs dark:border-white/20"
                >
                  <option value="">Court</option>
                  <option value="1">Court 1</option>
                  <option value="2">Court 2</option>
                  <option value="3">Court 3</option>
                </select>
              </label>
            </>
          )}

          <span className="text-[10px] text-zinc-500">S1</span>
          <input
            name="set1HomeGames"
            type="number"
            min={0}
            max={20}
            required
            placeholder="H"
            title="Set 1 home games"
            defaultValue={initialSet1HomeGames ?? ""}
            className={inputClass}
          />
          <span className="text-xs">-</span>
          <input
            name="set1AwayGames"
            type="number"
            min={0}
            max={20}
            required
            placeholder="A"
            title="Set 1 away games"
            defaultValue={initialSet1AwayGames ?? ""}
            className={inputClass}
          />

          <span className="text-[10px] text-zinc-500">S2</span>
          <input
            name="set2HomeGames"
            type="number"
            min={0}
            max={20}
            placeholder="H"
            title="Set 2 home games (optional for 1-set matches)"
            defaultValue={initialSet2HomeGames ?? ""}
            className={inputClass}
          />
          <span className="text-xs">-</span>
          <input
            name="set2AwayGames"
            type="number"
            min={0}
            max={20}
            placeholder="A"
            title="Set 2 away games"
            defaultValue={initialSet2AwayGames ?? ""}
            className={inputClass}
          />

          <span className="text-[10px] text-zinc-500">
            {decidingSetIsSuperTiebreak ? "S3 (super TB)" : "S3"}
          </span>
          <input
            name="set3HomeGames"
            type="number"
            min={0}
            max={decidingSetIsSuperTiebreak ? 50 : 20}
            placeholder="H"
            title={
              decidingSetIsSuperTiebreak
                ? "Super tie-break points (only if sets are 1-1). Counts as 1-0 in standings."
                : "Set 3 (only if 1-1)"
            }
            defaultValue={initialSet3HomeGames ?? ""}
            className={inputClass}
          />
          <span className="text-xs">-</span>
          <input
            name="set3AwayGames"
            type="number"
            min={0}
            max={decidingSetIsSuperTiebreak ? 50 : 20}
            placeholder="A"
            title={
              decidingSetIsSuperTiebreak
                ? "Super tie-break points (away). Counts as 1-0 in standings."
                : "Set 3 away"
            }
            defaultValue={initialSet3AwayGames ?? ""}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={isPending}
            className="rounded-md border border-black/15 px-2 py-1 text-xs hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
          >
            {isPending ? "Saving…" : submitLabel}
          </button>
        </form>

        {hasScore && clearMatchScore ? (
          <form action={submitClear}>
            <input type="hidden" name="matchId" value={matchId} />
            <input type="hidden" name="tournamentId" value={tournamentId} />
            <input type="hidden" name="homePlayerId" value={homePlayerId} />
            <input type="hidden" name="awayPlayerId" value={awayPlayerId} />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-md border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
            >
              Clear score
            </button>
          </form>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
