"use client";

import { fetchCommentary, fetchMatches } from "@/lib/api";
import { formatDateTime } from "@/lib/formatDateTime";
import { Comment, Match } from "@/lib/types";
import { useWebSocket } from "@/lib/useWebSocket";
import { useEffect, useState } from "react";

const statusTone: Record<string, string> = {
  connected: "bg-emerald-400",
  connecting: "bg-amber-300",
  reconnecting: "bg-amber-300",
  disconnected: "bg-rose-400",
  error: "bg-rose-400",
};

const eventTone: Record<string, string> = {
  goal: "bg-emerald-400/18 text-emerald-100 ring-1 ring-emerald-300/25",
  wicket: "bg-sky-400/18 text-sky-100 ring-1 ring-sky-300/25",
  foul: "bg-rose-400/18 text-rose-100 ring-1 ring-rose-300/25",
  substitution: "bg-violet-400/18 text-violet-100 ring-1 ring-violet-300/25",
  start: "bg-amber-400/18 text-amber-100 ring-1 ring-amber-300/25",
  end: "bg-slate-200/12 text-slate-100 ring-1 ring-white/15",
};

function formatMetricLabel(matches: Match[]) {
  const liveMatches = matches.filter((match) =>
    /live|in progress|ongoing/i.test(match.status)
  ).length;

  return {
    liveMatches,
    sports: new Set(matches.map((match) => match.sport)).size,
  };
}

function formatEventLabel(eventType: string) {
  return eventType.replace(/_/g, " ");
}

export default function Home() {
  const [viewingRecap, setViewingRecap] = useState<number | null>(46);
  const [matches, setMatches] = useState<Match[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingComments, setLoadingComments] = useState(viewingRecap !== null);
  const selectedMatch =
    viewingRecap === null
      ? null
      : matches.find((match) => match.id === viewingRecap) ?? null;
  const metrics = formatMetricLabel(matches);

  const { status, subscribeMatch, connectGlobal } = useWebSocket((msg) => {
    if (msg.type === "commentary") {
      const commentData = msg.data as Comment;
      if (commentData.matchId === viewingRecap) {
        setComments((prev) => [commentData, ...prev]);
      }
    }

    // Update matches if score changes, etc.
    if (msg.type ===  "match_created") {
      const updatedMatch = msg.data as Match;
      setMatches((prev) => {
        const existingIndex = prev.findIndex(m => m.id === updatedMatch.id);
        if (existingIndex >= 0) {
          // Update existing match
          return prev.map(m => m.id === updatedMatch.id ? updatedMatch : m);
        } else {
          // Add new match
          return [updatedMatch, ...prev];
        }
      });
    }
  })


  useEffect(() => {
    connectGlobal();
  }, [connectGlobal]);

  useEffect(() => {
    if (viewingRecap !== null) {
      subscribeMatch(viewingRecap);
    }
  }, [viewingRecap, subscribeMatch]);

  useEffect(() => {
    fetchMatches()
      .then(setMatches)
      .catch(() => setError("Failed to load matches."))
      .finally(() => setLoadingMatches(false));
  }, []);

  useEffect(() => {
    if (viewingRecap === null) {
      return;
    }

    fetchCommentary(viewingRecap)
      .then(setComments)
      .catch(() => setError("Failed to load commentary."))
      .finally(() => setLoadingComments(false));
  }, [viewingRecap]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-8">
        <header className="overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(247,201,75,0.96),rgba(255,143,61,0.92))] text-slate-950 shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col gap-8 px-5 py-6 sm:px-8 sm:py-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/15 bg-black/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em]">
                Match Center
              </div>
              <h1 className="max-w-xl text-4xl font-black tracking-[-0.05em] sm:text-5xl">
                Spotrz keeps every scoreline and swing in one live view.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-950/72 sm:text-base">
                Follow active fixtures, jump into a match recap, and watch commentary stream in
                without losing the bigger picture.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[30rem]">
              <div className="rounded-[1.5rem] border border-black/10 bg-black/10 p-4 backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-950/55">
                  Matches
                </p>
                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">{matches.length}</p>
              </div>
              <div className="rounded-[1.5rem] border border-black/10 bg-black/10 p-4 backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-950/55">
                  Live Now
                </p>
                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">{metrics.liveMatches}</p>
              </div>
              <div className="rounded-[1.5rem] border border-black/10 bg-black/10 p-4 backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-950/55">
                  Sports
                </p>
                <p className="mt-3 text-3xl font-black tracking-[-0.05em]">{metrics.sports}</p>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] xl:gap-6">
          <div className="space-y-4">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/6 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur-md sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300/70">
                    Live Board
                  </p>
                  <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
                    Today&apos;s fixtures
                  </h2>
                </div>
                <div className="inline-flex items-center gap-3 self-start rounded-full border border-white/10 bg-slate-950/45 px-4 py-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      statusTone[status] ?? "bg-slate-400"
                    }`}
                  />
                  <span className="font-semibold capitalize text-slate-100">{status}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {loadingMatches
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="animate-pulse rounded-[1.75rem] border border-white/10 bg-white/6 p-5 backdrop-blur-md"
                    >
                      <div className="h-3 w-20 rounded-full bg-white/12" />
                      <div className="mt-5 space-y-3">
                        <div className="h-5 w-3/4 rounded-full bg-white/12" />
                        <div className="h-5 w-2/3 rounded-full bg-white/12" />
                      </div>
                      <div className="mt-8 h-10 w-full rounded-2xl bg-white/12" />
                    </div>
                  ))
                : matches.map((match) => (
                    <article
                      key={match.id}
                      className={`group rounded-[1.75rem] border p-5 shadow-[0_16px_48px_rgba(0,0,0,0.18)] transition-transform duration-200 backdrop-blur-md ${
                        viewingRecap === match.id
                          ? "border-amber-300/45 bg-[linear-gradient(180deg,rgba(247,201,75,0.18),rgba(255,255,255,0.08))] md:-translate-y-1"
                          : "border-white/10 bg-white/6 hover:-translate-y-1 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex rounded-full border border-white/10 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-200/72">
                            {match.sport}
                          </span>
                          <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                            {match.status}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2 text-right">
                          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                            Start
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
                            {formatDateTime(match.startTime)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 space-y-3">
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-slate-950/30 px-4 py-3">
                          <span className="min-w-0 truncate text-base font-bold text-white">
                            {match.homeTeam}
                          </span>
                          <span className="rounded-xl bg-white px-3 py-1 text-lg font-black text-slate-950">
                            {match.homeScore}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-slate-950/30 px-4 py-3">
                          <span className="min-w-0 truncate text-base font-bold text-white">
                            {match.awayTeam}
                          </span>
                          <span className="rounded-xl bg-white px-3 py-1 text-lg font-black text-slate-950">
                            {match.awayScore}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-sm text-slate-400">
                          Match ID <span className="font-semibold text-slate-200">#{match.id}</span>
                        </div>
                        {viewingRecap === match.id ? (
                          <div className="flex flex-wrap gap-2">
                            <button className="rounded-full bg-amber-300 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-950">
                              Viewing recap
                            </button>
                            <button
                              onClick={() => {
                                setViewingRecap(null);
                                setLoadingComments(false);
                                setComments([]);
                              }}
                              className="rounded-full border border-white/14 bg-transparent px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white"
                            >
                              Close
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setLoadingComments(true);
                              setComments([]);
                              setViewingRecap(match.id);
                              subscribeMatch(match.id);
                            }}
                            className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-950 transition-colors group-hover:bg-amber-200"
                          >
                            Open recap
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="overflow-hidden rounded-[1.9rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-md">
              <div className="border-b border-white/10 px-5 py-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300/70">
                      Commentary Feed
                    </p>
                    <h3 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
                      {selectedMatch
                        ? `${selectedMatch.homeTeam} vs ${selectedMatch.awayTeam}`
                        : "Select a match"}
                    </h3>
                  </div>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-400/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-100">
                    Real-time
                  </span>
                </div>
                <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
                  {selectedMatch
                    ? "Fresh events will appear at the top as the selected fixture updates."
                    : "Pick any match card to pin its live recap here."}
                </p>
              </div>

              <div className="max-h-[38rem] overflow-y-auto">
                {loadingComments ? (
                  <div className="space-y-4 px-5 py-5">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="animate-pulse rounded-2xl border border-white/8 bg-slate-950/30 p-4">
                        <div className="h-3 w-24 rounded-full bg-white/10" />
                        <div className="mt-3 h-4 w-2/3 rounded-full bg-white/10" />
                        <div className="mt-2 h-4 w-full rounded-full bg-white/10" />
                      </div>
                    ))}
                  </div>
                ) : comments.length > 0 ? (
                  <div className="space-y-3 px-4 py-4">
                    {comments.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/8 bg-slate-950/35 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-300 shadow-[0_0_18px_rgba(247,201,75,0.85)]" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
                                {formatDateTime(item.createdAt)}
                              </span>
                              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                                {item.period}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                  eventTone[item.eventType] ??
                                  "bg-white/8 text-slate-100 ring-1 ring-white/10"
                                }`}
                              >
                                {formatEventLabel(item.eventType)}
                              </span>
                            </div>
                            <p className="mt-3 text-sm font-semibold text-slate-200">{item.actor}</p>
                            <p className="mt-2 text-sm leading-6 text-slate-100">{item.message}</p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="px-5 py-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/6 text-2xl">
                      .
                    </div>
                    <h4 className="mt-4 text-lg font-bold text-white">No commentary yet</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Commentary will populate here once a match is selected and events start flowing in.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
