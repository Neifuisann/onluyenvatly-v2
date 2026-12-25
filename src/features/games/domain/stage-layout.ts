/**
 * How the class track fills the projector (B-16): every racer on screen at
 * once, as large as the room allows. Few players get tall lanes in one
 * column; a full class of 60 gets three columns of thin ones.
 */

export type StageLayout = {
  columns: number;
  rows: number;
  /** Pixels. */
  columnWidth: number;
  laneHeight: number;
  gap: number;
  fontSize: number;
  /** The lanes together, for the list's height. */
  height: number;
};

const COLUMN_GAP = 32;
const MIN_COLUMN = 290;
const MAX_COLUMNS = 3;
const MIN_LANE = 24;
const MAX_LANE = 104;
/** Below this a second column is better than thinner lanes. */
const COMFORT_LANE = 48;
/** On a page that scrolls (the final board) there is no height to fill. */
const LIST_SLOT = 60;
const LIST_ROWS = 10;

/** One row's height split into its lane and the gap below it. */
function split(slot: number) {
  const gap = slot < 48 ? 5 : 8;
  return {
    gap,
    lane: Math.max(MIN_LANE, Math.min(MAX_LANE, Math.floor(slot) - gap)),
  };
}

const maxColumns = (width: number) =>
  Math.max(
    1,
    Math.min(
      MAX_COLUMNS,
      Math.floor((width + COLUMN_GAP) / (MIN_COLUMN + COLUMN_GAP)),
    ),
  );

/** The least height that still shows everyone; more players than that scroll. */
export function minStageHeight(players: number, width: number): number {
  const rows = Math.ceil(players / maxColumns(width));
  return rows * (MIN_LANE + 5);
}

/** `height` null: a list in a page that scrolls. */
export function stageLayout(
  players: number,
  width: number,
  height: number | null,
): StageLayout {
  const most = maxColumns(width);
  const rowsIn = (columns: number) => Math.max(1, Math.ceil(players / columns));
  const fit = (columns: number) =>
    split(height === null ? LIST_SLOT : height / rowsIn(columns));
  let columns = 1;
  if (height === null)
    columns = Math.min(most, Math.max(1, Math.ceil(players / LIST_ROWS)));
  else while (columns < most && fit(columns).lane < COMFORT_LANE) columns += 1;

  const { lane: laneHeight, gap } = fit(columns);
  const rows = rowsIn(columns);
  const columnWidth = Math.floor(
    (width - COLUMN_GAP * (columns - 1)) / columns,
  );
  return {
    columns,
    rows,
    columnWidth,
    laneHeight,
    gap,
    fontSize: Math.round(
      Math.max(13, Math.min(32, laneHeight * 0.42, columnWidth / 22)),
    ),
    height: rows * (laneHeight + gap) - gap,
  };
}

/** Where the lane of the player at `index` sits: down, then across. */
export function lanePosition(index: number, layout: StageLayout) {
  return {
    top: (index % layout.rows) * (layout.laneHeight + layout.gap),
    left: Math.floor(index / layout.rows) * (layout.columnWidth + COLUMN_GAP),
  };
}
