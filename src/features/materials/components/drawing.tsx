import type { ReactNode } from "react";

/**
 * Line drawings for the theory pages (B-17); they replace v1's drawings made
 * of characters, which did not fit a phone. Coloured by the page's tokens, so
 * they follow light and dark. `<Drawing name="…" />` in MDX.
 */
const ink = { stroke: "currentColor", strokeWidth: 2, fill: "none" } as const;
const teal = "var(--primary)";
const gold = "var(--accent-text)";
const quiet = "var(--muted-foreground)";

function T({
  x,
  y,
  children,
  color = "currentColor",
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text x={x} y={y} fill={color} textAnchor={anchor} fontSize={15}>
      {children}
    </text>
  );
}

/** A symbol with an index, such as U with a small L. */
const sub = (s: string, i: string) => (
  <>
    {s}
    <tspan dy={4} fontSize={11}>
      {i}
    </tspan>
  </>
);

function Arrow({
  from: [x1, y1],
  to: [x2, y2],
  color = "currentColor",
  width = 2.5,
}: {
  from: [number, number];
  to: [number, number];
  color?: string;
  width?: number;
}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const at = (turn: number) =>
    `${(x2 - 11 * Math.cos(a + turn)).toFixed(1)},${(y2 - 11 * Math.sin(a + turn)).toFixed(1)}`;
  return (
    <>
      <path
        d={`M${x1} ${y1}L${(x2 - 8 * Math.cos(a)).toFixed(1)} ${(y2 - 8 * Math.sin(a)).toFixed(1)}`}
        stroke={color}
        strokeWidth={width}
      />
      <polygon points={`${x2},${y2} ${at(0.42)} ${at(-0.42)}`} fill={color} />
    </>
  );
}

/** Symbols 60 wide, centred on (x, 40). */
const R = (x: number) => (
  <>
    <rect
      x={x - 30}
      y={29}
      width={60}
      height={22}
      rx={3}
      stroke={teal}
      strokeWidth={2.5}
      fill="var(--primary-soft)"
    />
    <T x={x} y={20}>
      R
    </T>
  </>
);
const L = (x: number) => (
  <>
    <path
      d={`M${x - 30} 40${"a7.5 9 0 0 1 15 0".repeat(4)}`}
      stroke={teal}
      strokeWidth={2.5}
      fill="none"
    />
    <T x={x} y={20}>
      L
    </T>
  </>
);
const C = (x: number) => (
  <>
    <path d={`M${x - 30} 40H${x - 5}M${x + 5} 40H${x + 30}`} {...ink} />
    <path d={`M${x - 5} 26V54M${x + 5} 26V54`} stroke={teal} strokeWidth={3} />
    <T x={x} y={20}>
      C
    </T>
  </>
);

/** A loop with its parts on the top wire and the source below. */
function Circuit({ parts }: { parts: readonly ((x: number) => ReactNode)[] }) {
  const xs = parts.map((_, i) => 160 + (i - (parts.length - 1) / 2) * 88);
  const first = xs[0] ?? 160;
  const last = xs.at(-1) ?? 160;
  const gaps = xs.slice(1).map((x) => `M${x - 58} 40H${x - 30}`);
  return (
    <>
      <path
        d={`M${first - 30} 40H20V120H143M177 120H300V40H${last + 30}${gaps.join("")}`}
        {...ink}
      />
      {parts.map((part, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
        <g key={i}>{part(xs[i] ?? 0)}</g>
      ))}
      <circle cx={160} cy={120} r={17} {...ink} />
      <path d="M150 120q5 -10 10 0t10 0" {...ink} />
      <T x={196} y={108}>
        u
      </T>
    </>
  );
}

type Item = { label: string; box: string; art: ReactNode };

const D = {
  "mach-r": {
    label: "Mạch điện xoay chiều chỉ có điện trở R nối với nguồn u",
    box: "0 0 320 144",
    art: <Circuit parts={[R]} />,
  },
  "mach-l": {
    label: "Mạch điện xoay chiều chỉ có cuộn cảm L nối với nguồn u",
    box: "0 0 320 144",
    art: <Circuit parts={[L]} />,
  },
  "mach-c": {
    label: "Mạch điện xoay chiều chỉ có tụ điện C nối với nguồn u",
    box: "0 0 320 144",
    art: <Circuit parts={[C]} />,
  },
  "mach-rlc": {
    label: "Điện trở R, cuộn cảm L và tụ điện C mắc nối tiếp với nguồn u",
    box: "0 0 320 144",
    art: <Circuit parts={[R, L, C]} />,
  },
  "gian-do-r": {
    label: "Giản đồ vectơ: U và I cùng hướng",
    box: "0 0 320 70",
    art: (
      <>
        <Arrow from={[60, 44]} to={[250, 44]} color={teal} width={4} />
        <Arrow from={[60, 44]} to={[180, 44]} color={gold} />
        <T x={172} y={28} color={gold}>
          I
        </T>
        <T x={262} y={49} color={teal}>
          U
        </T>
      </>
    ),
  },
  "gian-do-l": {
    label: "Giản đồ vectơ: U vuông góc và hướng lên trên so với I",
    box: "0 0 320 140",
    art: (
      <>
        <Arrow from={[110, 116]} to={[230, 116]} color={gold} />
        <Arrow from={[110, 116]} to={[110, 20]} color={teal} />
        <path d="M110 102H124V116" stroke={quiet} strokeWidth={1.5} />
        <T x={244} y={121} color={gold}>
          I
        </T>
        <T x={94} y={30} color={teal}>
          U
        </T>
      </>
    ),
  },
  "gian-do-c": {
    label: "Giản đồ vectơ: U vuông góc và hướng xuống dưới so với I",
    box: "0 0 320 140",
    art: (
      <>
        <Arrow from={[110, 22]} to={[230, 22]} color={gold} />
        <Arrow from={[110, 22]} to={[110, 120]} color={teal} />
        <path d="M110 36H124V22" stroke={quiet} strokeWidth={1.5} />
        <T x={244} y={27} color={gold}>
          I
        </T>
        <T x={94} y={120} color={teal}>
          U
        </T>
      </>
    ),
  },
  "gian-do-rlc": {
    label:
      "Giản đồ vectơ khi cảm kháng lớn hơn dung kháng: U sớm pha hơn I góc phi",
    box: "0 0 320 220",
    art: (
      <>
        <Arrow from={[80, 140]} to={[290, 140]} color={gold} width={2} />
        <Arrow from={[80, 140]} to={[80, 20]} color={teal} />
        <Arrow from={[80, 140]} to={[80, 190]} color={teal} />
        <Arrow from={[80, 140]} to={[200, 140]} color={teal} width={4} />
        <path
          d="M200 140V70M80 70H200"
          stroke={quiet}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <Arrow from={[80, 140]} to={[200, 70]} width={3.5} />
        <path d="M114 140A34 34 0 0 0 109 123" {...ink} />
        <T x={128} y={131}>
          φ
        </T>
        <T x={60} y={28} color={teal}>
          {sub("U", "L")}
        </T>
        <T x={60} y={194} color={teal}>
          {sub("U", "C")}
        </T>
        <T x={186} y={162} color={teal}>
          {sub("U", "R")}
        </T>
        <T x={212} y={66}>
          U
        </T>
        <T x={302} y={145} color={gold}>
          I
        </T>
      </>
    ),
  },
  "tam-giac-cong-suat": {
    label:
      "Tam giác công suất: cạnh kề P, cạnh đối Q, cạnh huyền S, góc phi giữa P và S",
    box: "0 0 320 170",
    art: (
      <>
        <polygon points="50,136 230,136 230,30" fill="var(--primary-soft)" />
        <path d="M50 136H230" stroke={teal} strokeWidth={3.5} />
        <path d="M230 136V30" stroke={gold} strokeWidth={3.5} />
        <path d="M50 136L230 30" {...ink} strokeWidth={3} />
        <path d="M218 136V124H230" stroke={quiet} strokeWidth={1.5} />
        <path d="M94 136A44 44 0 0 0 88 114" {...ink} />
        <T x={108} y={126}>
          φ
        </T>
        <T x={140} y={158} color={teal}>
          P (W)
        </T>
        <T x={240} y={90} color={gold} anchor="start">
          Q (VAr)
        </T>
        <T x={118} y={70}>
          S (VA)
        </T>
      </>
    ),
  },
  "song-dien-tu": {
    label:
      "Tại một điểm, vectơ E, vectơ B và phương truyền sóng v vuông góc với nhau từng đôi một",
    box: "0 0 320 180",
    art: (
      <>
        <Arrow from={[120, 110]} to={[280, 110]} />
        <Arrow from={[120, 110]} to={[120, 16]} color={teal} />
        <Arrow from={[120, 110]} to={[62, 160]} color={gold} />
        <path
          d="M120 110q20 -76 40 0t40 0t40 0"
          stroke={teal}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <T x={102} y={26} color={teal}>
          E
        </T>
        <T x={50} y={158} color={gold}>
          B
        </T>
        <T x={294} y={115}>
          v
        </T>
        <T x={220} y={172} color={quiet}>
          Phương truyền sóng
        </T>
      </>
    ),
  },
  "may-phat-dien": {
    label:
      "Máy phát điện xoay chiều: khung dây quay giữa hai cực nam châm N và S, dòng điện lấy ra qua vành khuyên và chổi quét",
    box: "0 0 320 230",
    art: (
      <>
        <rect x={16} y={30} width={62} height={90} rx={8} fill={gold} />
        <rect x={242} y={30} width={62} height={90} rx={8} fill={teal} />
        <T x={47} y={81} color="var(--surface)">
          N
        </T>
        <T x={273} y={81} color="var(--surface)">
          S
        </T>
        <path
          d="M78 50H242M78 75H242M78 100H242"
          stroke={quiet}
          strokeWidth={1.2}
          strokeDasharray="4 5"
        />
        <path
          d="M150 178V126H112V24H208V126H170V178"
          {...ink}
          strokeWidth={3}
        />
        <ellipse cx={150} cy={146} rx={13} ry={5} {...ink} />
        <ellipse cx={170} cy={164} rx={13} ry={5} {...ink} />
        <path d="M150 178V206H200M170 178H200" {...ink} />
        <circle cx={214} cy={192} r={14} {...ink} />
        <path d="M206 192q4 -8 8 0t8 0" {...ink} />
        <T x={130} y={151} anchor="end">
          Vành khuyên
        </T>
        <T x={190} y={150} anchor="start">
          Khung dây quay
        </T>
        <T x={236} y={197} anchor="start">
          Ra ngoài
        </T>
      </>
    ),
  },
  "may-bien-ap": {
    label:
      "Máy biến áp: cuộn sơ cấp N1 vòng nối U1 và cuộn thứ cấp N2 vòng cho U2, quấn trên cùng một lõi thép",
    box: "0 0 320 180",
    art: (
      <>
        <rect
          x={90}
          y={24}
          width={140}
          height={118}
          rx={6}
          fill="none"
          stroke={quiet}
          strokeOpacity={0.45}
          strokeWidth={22}
        />
        {[48, 60, 72, 84, 96, 108, 120].map((y) => (
          <path
            key={y}
            d={`M74 ${y}q16 9 32 0`}
            stroke={teal}
            strokeWidth={4}
          />
        ))}
        {[60, 78, 96, 114].map((y) => (
          <path
            key={y}
            d={`M214 ${y}q16 9 32 0`}
            stroke={gold}
            strokeWidth={4}
          />
        ))}
        <path d="M74 48H36M74 120H36" stroke={teal} strokeWidth={2} />
        <path d="M246 60H284M246 114H284" stroke={gold} strokeWidth={2} />
        <T x={30} y={89} color={teal}>
          {sub("U", "1")}
        </T>
        <T x={290} y={92} color={gold}>
          {sub("U", "2")}
        </T>
        <T x={126} y={89} color={teal}>
          {sub("N", "1")}
        </T>
        <T x={194} y={92} color={gold}>
          {sub("N", "2")}
        </T>
        <T x={160} y={172}>
          Lõi thép
        </T>
      </>
    ),
  },
  "truyen-tai-dien": {
    label:
      "Nhà máy điện, máy tăng áp, đường dây 500 kV có điện trở, máy hạ áp, rồi nơi tiêu thụ 220 V",
    box: "0 0 320 150",
    art: (
      <>
        {(
          [
            [34, "Nhà máy", "P"],
            [100, "Tăng áp", "500 kV"],
            [220, "Hạ áp", "220 V"],
            [286, "Tiêu thụ", "P′"],
          ] as const
        ).map(([x, name, value], i) => (
          <g key={name}>
            <rect
              x={x - 20}
              y={44}
              width={40}
              height={40}
              rx={8}
              stroke={i % 3 ? teal : gold}
              strokeWidth={2.5}
              fill="var(--primary-soft)"
            />
            {i % 3 ? (
              <>
                <circle
                  cx={x - 6}
                  cy={64}
                  r={9}
                  stroke={teal}
                  strokeWidth={2}
                />
                <circle
                  cx={x + 6}
                  cy={64}
                  r={9}
                  stroke={teal}
                  strokeWidth={2}
                />
              </>
            ) : (
              <path
                d={`M${x + 3} 51L${x - 7} 66H${x + 1}L${x - 3} 78L${x + 8} 62H${x}Z`}
                fill={gold}
              />
            )}
            <text
              x={x}
              y={106}
              fontSize={13}
              textAnchor="middle"
              fill="currentColor"
            >
              {name}
            </text>
            <text x={x} y={126} fontSize={13} textAnchor="middle" fill={quiet}>
              {value}
            </text>
          </g>
        ))}
        <path d="M54 64H80M240 64H266" {...ink} />
        <path d="M120 64Q160 82 200 64M120 56Q160 74 200 56" {...ink} />
        <text
          x={160}
          y={42}
          fontSize={13}
          textAnchor="middle"
          fill="currentColor"
        >
          Đường dây R
        </text>
      </>
    ),
  },
  "dac-tuyen-ohm": {
    label:
      "Đặc tuyến V-A của điện trở thuần: đường thẳng qua gốc tọa độ, điện trở nhỏ thì dốc hơn",
    box: "0 0 320 190",
    art: (
      <>
        <Arrow from={[60, 160]} to={[290, 160]} width={2} />
        <Arrow from={[60, 160]} to={[60, 14]} width={2} />
        <path d="M60 160L190 34" stroke={teal} strokeWidth={3.5} />
        <path d="M60 160L262 92" stroke={gold} strokeWidth={3.5} />
        <T x={200} y={34} color={teal} anchor="start">
          R nhỏ
        </T>
        <T x={258} y={80} color={gold}>
          R lớn
        </T>
        <T x={46} y={24}>
          I
        </T>
        <T x={302} y={165}>
          U
        </T>
        <T x={48} y={176}>
          O
        </T>
      </>
    ),
  },
  "mach-lc": {
    label: "Mạch dao động: cuộn cảm L và tụ điện C nối thành mạch kín",
    box: "0 0 320 144",
    art: (
      <>
        {L(160)}
        <path d="M130 40H60V120H155M165 120H260V40H190" {...ink} />
        <path d="M155 106V134M165 106V134" stroke={teal} strokeWidth={3} />
        <T x={184} y={110}>
          C
        </T>
      </>
    ),
  },
  "ki-hieu-tu-dien": {
    label:
      "Kí hiệu tụ điện thường, tụ điện phân cực có dấu cộng và tụ điện biến đổi có mũi tên",
    box: "0 0 320 100",
    art: (
      <>
        {["Thường", "Phân cực", "Biến đổi"].map((name, i) => {
          const x = 56 + i * 104;
          return (
            <g key={name}>
              <path
                d={`M${x - 34} 40H${x - 5}M${x + 5} 40H${x + 34}`}
                {...ink}
              />
              <path
                d={`M${x - 5} 24V56M${x + 5} 24V56`}
                stroke={teal}
                strokeWidth={3}
              />
              {i === 1 && (
                <T x={x - 18} y={30} color={gold}>
                  +
                </T>
              )}
              {i === 2 && (
                <Arrow
                  from={[x - 20, 62]}
                  to={[x + 22, 16]}
                  color={gold}
                  width={2}
                />
              )}
              <T x={x} y={88}>
                {name}
              </T>
            </g>
          );
        })}
      </>
    ),
  },
  "tu-noi-tiep": {
    label: "Ba tụ điện C1, C2, C3 mắc nối tiếp",
    box: "0 0 320 76",
    art: (
      <>
        {[72, 160, 248].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 44} 48H${x - 5}M${x + 5} 48H${x + 44}`} {...ink} />
            <path
              d={`M${x - 5} 34V62M${x + 5} 34V62`}
              stroke={teal}
              strokeWidth={3}
            />
            <T x={x} y={22}>
              {sub("C", String(i + 1))}
            </T>
          </g>
        ))}
      </>
    ),
  },
  "tu-song-song": {
    label: "Ba tụ điện C1, C2, C3 mắc song song",
    box: "0 0 320 190",
    art: (
      <>
        <path d="M30 100H90M230 100H290M90 36V164M230 36V164" {...ink} />
        {[36, 100, 164].map((y, i) => (
          <g key={y}>
            <path d={`M90 ${y}H155M165 ${y}H230`} {...ink} />
            <path
              d={`M155 ${y - 14}V${y + 14}M165 ${y - 14}V${y + 14}`}
              stroke={teal}
              strokeWidth={3}
            />
            <T x={190} y={y - 10}>
              {sub("C", String(i + 1))}
            </T>
          </g>
        ))}
        <circle cx={90} cy={100} r={3.5} fill="currentColor" />
        <circle cx={230} cy={100} r={3.5} fill="currentColor" />
      </>
    ),
  },
} satisfies Record<string, Item>;

export type DrawingName = keyof typeof D;

export function Drawing({ name }: { name: DrawingName }) {
  const { label, box, art } = D[name];
  return (
    <svg data-drawing viewBox={box} fill="none" role="img" aria-label={label}>
      {art}
    </svg>
  );
}
