import { RacerArt } from "../racer-art";

/**
 * My racer, large, revving on its starting box under a lamp. A change of
 * racer or color drops the new one in.
 */
export function Garage({
  racer,
  color,
  small = false,
}: {
  racer: string;
  color: number;
  /** Leaves room for the choices under it. */
  small?: boolean;
}) {
  return (
    <div aria-hidden className={small ? "gm-garage w-36!" : "gm-garage"}>
      <span className="gm-shadow" />
      <span key={`${racer}${color}`} className="gm-garage-racer">
        <span className="gm-idle">
          <RacerArt racer={racer} color={color} className="w-full" />
        </span>
      </span>
    </div>
  );
}
