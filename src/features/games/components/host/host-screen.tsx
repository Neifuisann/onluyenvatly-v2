"use client";

import { AlarmClock, Check, Copy, Flag, Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState, useTransition } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { QuestionType } from "@/features/lessons/schema";
import { formatClock, formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  endGameAction,
  removePlayerAction,
  replayGameAction,
  startGameAction,
} from "../../admin-actions";
import type { Pace } from "../../domain/rules";
import type { Standing } from "../../domain/standings";
import { gameCopy } from "../../messages";
import type { RoomState } from "../../types";
import { Confetti, Podium } from "../podium";
import { StageBar } from "../stage";
import { useCountdown } from "../use-countdown";
import { useRoomPoll } from "../use-room-poll";
import { ClassClock } from "./class-clock";
import { StageTrack } from "./stage-track";
import { StartCountdown } from "./start-countdown";
import { StartingGrid } from "./starting-grid";

const t = gameCopy.host;

/**
 * The teacher's projector (B-05): the PIN, link and QR in the lobby, the
 * whole class on the track during the race, the podium and the hardest
 * questions at the end. Polls every 2 s while the room is open (ADR-008).
 * A scheduled room (B-15) counts down in the lobby and starts itself; the
 * host may still start it early.
 */
export function HostScreen({
  roomId,
  title,
  pin,
  joinUrl,
  joinHost,
  qr,
  settings,
  types,
  pace,
  initial,
  report,
}: {
  roomId: string;
  title: string;
  pin: string;
  joinUrl: string;
  /** The link without the scheme, as people type it. */
  joinHost: string;
  qr: ReactNode;
  settings: string;
  /** The bank's question types and pace: the class clock's only input. */
  types: readonly QuestionType[];
  pace: Pace;
  initial: RoomState;
  /** Server-rendered once the race is over. */
  report: ReactNode;
}) {
  const router = useRouter();
  const { state, problem, pollNow } = useRoomPoll(roomId, {
    intervalMs: 2000,
    initial,
    enabled: initial.status !== "finished",
  });
  // Ending the race refreshes the page, which can beat the last poll and then
  // stops polling: a finished page is the final word.
  const room = initial.status === "finished" ? initial : (state ?? initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [removing, setRemoving] = useState<Standing | null>(null);
  const left = useCountdown(
    room.status === "lobby" ? room.scheduledAt : null,
    room.serverNow,
  );

  // The scheduled time: poll at once, the room starts on this poll.
  useEffect(() => {
    if (left === 0) pollNow();
  }, [left, pollNow]);

  // The report is rendered on the server: fetch the page once it's over.
  useEffect(() => {
    if (room.status === "finished" && initial.status !== "finished")
      router.refresh();
  }, [room.status, initial.status, router]);

  const run = (action: () => Promise<{ ok: boolean; message?: string }>) =>
    startTransition(async () => {
      setError(null);
      const result = await action();
      if (!result.ok) setError(result.message ?? null);
      pollNow();
    });

  const done = room.players.filter((p) => p.finished).length;
  const out = room.players.filter((p) => p.eliminated).length;
  // A zombie room (B-14): the longest survivor wins.
  const waves = room.zombie?.waves ?? null;
  const survival = waves !== null;

  return (
    <div className="flex min-h-dvh flex-col">
      {room.status === "finished" && room.players.length > 0 && (
        <Confetti delayMs={4000} />
      )}
      <StageBar title={title} className="border-lane border-b">
        {room.status !== "lobby" && (
          <span className="num hidden rounded-full bg-lane px-3 py-1 font-bold font-display sm:inline">
            {t.pinLabel} {pin}
          </span>
        )}
        {room.status === "lobby" && (
          <Button
            variant="accent"
            size="lg"
            disabled={pending || room.players.length === 0}
            onClick={() => run(() => startGameAction(roomId))}
            className={cn(room.players.length > 0 && !pending && "gm-ready")}
          >
            <Play aria-hidden className="fill-current" />
            {pending ? t.starting : room.scheduledAt ? t.startNow : t.start}
          </Button>
        )}
        {room.status === "running" && (
          <Button variant="ink" onClick={() => setConfirmEnd(true)}>
            <Flag aria-hidden />
            {t.end}
          </Button>
        )}
      </StageBar>

      {(error || problem === "offline") && (
        <p
          role="alert"
          className="bg-danger px-4 py-2 text-center text-danger-foreground text-sm"
        >
          {error ?? t.connection}
        </p>
      )}

      {room.status === "lobby" && (
        <main className="gm-lobby">
          <section className="gm-ticket">
            <p className="text-ink-muted text-lg sm:text-2xl">
              {t.joinAt}{" "}
              <strong className="whitespace-nowrap font-semibold text-ink-foreground">
                {joinHost}
              </strong>
            </p>
            <div>
              <p className="text-ink-muted">{t.pinLabel}</p>
              <p
                data-pin={pin}
                className="num gm-pin font-bold font-display text-accent"
              >
                {pin.slice(0, 3)}
                <span className="ml-[0.18em]">{pin.slice(3)}</span>
              </p>
            </div>
            <div className="gm-qr rounded-xl bg-ink-foreground p-3 text-ink">
              {qr}
            </div>
            {room.scheduledAt && left !== null && (
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-2 font-semibold text-lg">
                  <AlarmClock aria-hidden className="size-5 text-accent" />
                  {t.scheduledFor(formatDateTime(new Date(room.scheduledAt)))}
                </span>
                <span className="num font-bold font-display text-4xl text-accent tabular-nums">
                  {t.startsIn} {formatClock(left)}
                </span>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <CopyLink url={joinUrl} />
              <p className="min-w-0 flex-1 basis-40 text-ink-muted text-sm">
                {settings}
              </p>
            </div>
          </section>

          <section
            aria-labelledby="host-players"
            className="flex min-h-0 min-w-0 flex-col gap-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2
                id="host-players"
                className="font-bold font-display text-3xl sm:text-5xl"
              >
                <span
                  key={room.players.length}
                  className="num inline-block animate-pop"
                >
                  {t.playerCount(room.players.length)}
                </span>
              </h2>
              {room.players.length === 0 && (
                <p className="flex items-center gap-3 text-ink-muted text-lg sm:text-xl">
                  <span
                    aria-hidden
                    className="size-2.5 animate-pulse rounded-full bg-accent"
                  />
                  {t.waiting}
                </p>
              )}
            </div>
            <StartingGrid players={room.players} onRemove={setRemoving} />
          </section>
        </main>
      )}

      {room.status === "running" && (
        <main className="mx-auto flex w-full max-w-[120rem] flex-1 flex-col gap-3 px-4 py-4 sm:px-8">
          {!survival && room.startedAt && (
            <StartCountdown
              startedAt={room.startedAt}
              serverNow={room.serverNow}
              players={room.players}
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <h1 className="font-bold font-display text-2xl">
              {survival ? t.zombieTrack : t.track}
            </h1>
            {!survival && room.settings.sameQuestion && room.startedAt && (
              <ClassClock
                startedAt={room.startedAt}
                serverNow={room.serverNow}
                types={types}
                pace={pace}
              />
            )}
            <output className="num text-ink-muted text-lg">
              {survival ? (
                <span className="font-bold font-display text-2xl text-accent">
                  {t.aliveCount(room.players.length - out, room.players.length)}
                </span>
              ) : (
                <>
                  {t.finishedCount(done, room.players.length)}
                  {out > 0 && ` · ${t.eliminatedCount(out)}`}
                </>
              )}
            </output>
          </div>
          <StageTrack
            players={room.players}
            questionCount={room.questionCount}
            waves={waves}
            fill
            label={t.leaderboard}
          />
        </main>
      )}

      {room.status === "finished" && (
        <main className="mx-auto flex w-full max-w-[100rem] flex-1 flex-col gap-10 px-4 py-6 sm:px-8">
          <section
            aria-labelledby="host-podium"
            className="flex min-h-[calc(100dvh-7.5rem)] flex-col justify-between gap-4"
          >
            <h1
              id="host-podium"
              className="text-center font-bold font-display text-3xl sm:text-5xl"
            >
              {t.podium}
            </h1>
            {room.players.length > 0 ? (
              <Podium
                players={room.players}
                label={t.podium}
                survival={survival}
                stage
              />
            ) : (
              <p className="text-center text-ink-muted">{t.nobody}</p>
            )}
          </section>
          {room.players.length > 3 && (
            <section aria-labelledby="host-board" className="space-y-4">
              <h2
                id="host-board"
                className="font-display font-semibold text-xl"
              >
                {t.leaderboard}
              </h2>
              <StageTrack
                players={room.players}
                questionCount={room.questionCount}
                waves={waves}
                label={t.leaderboard}
              />
            </section>
          )}
          {report}
          <div className="flex flex-wrap justify-center gap-3 pb-6">
            <Button
              variant="accent"
              size="lg"
              disabled={pending}
              onClick={() => run(() => replayGameAction(roomId))}
            >
              <RotateCcw aria-hidden />
              {pending ? t.replaying : t.replay}
            </Button>
            <Link
              href="/admin/games"
              prefetch={false}
              className={buttonVariants({ variant: "ink", size: "lg" })}
            >
              {t.backToList}
            </Link>
          </div>
        </main>
      )}

      <Dialog
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        title={t.endConfirm}
        closeLabel={t.cancel}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmEnd(false)}>
              {t.cancel}
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => {
                setConfirmEnd(false);
                run(() => endGameAction(roomId));
              }}
            >
              {pending ? t.ending : t.end}
            </Button>
          </>
        }
      >
        <p>
          {survival
            ? t.aliveCount(room.players.length - out, room.players.length)
            : t.finishedCount(done, room.players.length)}
        </p>
      </Dialog>
      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={removing ? t.remove(removing.name) : ""}
        closeLabel={t.cancel}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              {t.cancel}
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => {
                const p = removing;
                setRemoving(null);
                if (p)
                  run(() => removePlayerAction({ roomId, playerId: p.id }));
              }}
            >
              {t.removeAction}
            </Button>
          </>
        }
      >
        <p>{removing && t.removeConfirm(removing.name)}</p>
      </Dialog>
    </div>
  );
}

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ink"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className={cn(copied && "bg-success text-success-foreground")}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{copied ? t.copied : t.copyLink}</span>
    </Button>
  );
}
