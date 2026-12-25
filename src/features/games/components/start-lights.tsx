import { clsx } from "clsx";

/**
 * "3, 2, 1, Chạy!" (B-05): three lamps that light one per second and turn
 * green together, over a number that lands with its full weight. The same on
 * the phones and the projector, all on the server's clock, so the class
 * counts as one. `n` is 0 at the go.
 */
export function StartLights({
  n,
  go,
  stage = false,
}: {
  n: number;
  go: string;
  /** On the projector: as tall as the room can use. */
  stage?: boolean;
}) {
  const running = n <= 0;
  return (
    <div
      className={clsx(
        "flex flex-col items-center",
        stage ? "gap-[4vh] text-[52vh]" : "gap-8 text-[13rem]",
      )}
    >
      <div
        aria-hidden
        className={clsx("gm-gantry", stage ? "text-[9vh]" : "text-[2.75rem]")}
      >
        {[3, 2, 1].map((lamp) => (
          <span
            key={lamp}
            className={clsx(
              "gm-lamp",
              running ? "gm-lamp-go" : n <= lamp && "gm-lamp-on",
            )}
          />
        ))}
      </div>
      <div className="relative grid h-[0.9em] place-items-center leading-none">
        <span key={`ring${n}`} aria-hidden className="gm-shock" />
        <p
          key={n}
          aria-live="assertive"
          className={clsx(
            "gm-slam num font-bold font-display",
            running ? "text-[0.5em] text-success" : "text-accent",
          )}
        >
          {running ? go : n}
        </p>
      </div>
    </div>
  );
}
