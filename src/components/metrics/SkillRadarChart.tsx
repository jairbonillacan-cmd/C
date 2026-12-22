import type { SkillRadarAxis } from "../../domain/metrics/skillRadar";

interface SkillRadarChartProps {
  axes: readonly SkillRadarAxis[];
  size?: number;
}

/**
 * Pure SVG 6-axis neurocognitive mastery radar (inspired by Lemma's multi-skill profile).
 * Zero external charting dependency, full dark/light token adaptation and WCAG accessibility.
 */
export function SkillRadarChart({ axes, size = 280 }: SkillRadarChartProps) {
  if (axes.length < 3) return null;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.33;
  const count = axes.length;

  const pointAt = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const ringPolygons = [0.25, 0.5, 0.75, 1].map((ratio) =>
    axes
      .map((_, i) => {
        const pt = pointAt(i, ratio);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" "),
  );

  // Give a visible minimum radius (0.08) so a Day-0 profile still reads cleanly as a center polygon
  const dataPoints = axes.map((axis, i) => {
    const ratio = Math.max(0.08, Math.min(1, axis.score / 100));
    return pointAt(i, ratio);
  });
  const dataPolygon = dataPoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const summaryText = axes.map((a) => `${a.labelEs}: ${a.score}%`).join(", ");

  return (
    <div className="simple-container direction-column align-center gap-12">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Perfil de dominio en 6 ejes: ${summaryText}`}
        style={{ maxInlineSize: "100%", blockSize: "auto", overflow: "visible" }}
      >
        <title>Perfil neurocognitivo de 6 habilidades</title>
        <desc>{summaryText}</desc>

        {/* Concentric reference rings */}
        {ringPolygons.map((pts, idx) => (
          <polygon
            key={`ring-${idx}`}
            points={pts}
            fill="none"
            stroke="var(--md-sys-color-outline-variant)"
            strokeOpacity={idx === 3 ? 0.65 : 0.35}
            strokeWidth={1}
          />
        ))}

        {/* Axis spokes */}
        {axes.map((axis, idx) => {
          const outer = pointAt(idx, 1);
          return (
            <line
              key={`spoke-${axis.id}`}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--md-sys-color-outline-variant)"
              strokeOpacity={0.4}
              strokeWidth={1}
            />
          );
        })}

        {/* Filled skill polygon */}
        <polygon
          points={dataPolygon}
          fill="var(--md-sys-color-primary)"
          fillOpacity={0.2}
          stroke="var(--md-sys-color-primary)"
          strokeWidth={2.25}
          strokeLinejoin="round"
        />

        {/* Vertex dots */}
        {dataPoints.map((pt, idx) => (
          <circle
            key={`dot-${axes[idx]!.id}`}
            cx={pt.x}
            cy={pt.y}
            r={3.8}
            fill="var(--md-sys-color-primary)"
          />
        ))}

        {/* Axis labels */}
        {axes.map((axis, idx) => {
          const labelPt = pointAt(idx, 1.26);
          const anchor =
            Math.abs(labelPt.x - cx) < 12
              ? "middle"
              : labelPt.x < cx
                ? "end"
                : "start";
          return (
            <g key={`lbl-${axis.id}`}>
              <text
                x={labelPt.x}
                y={labelPt.y - 4}
                textAnchor={anchor}
                fill="var(--md-sys-color-on-surface)"
                fontSize={11.5}
                fontWeight={600}
              >
                {axis.shortLabelEs}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 11}
                textAnchor={anchor}
                fill="var(--md-sys-color-on-surface-variant)"
                fontSize={10.5}
                fontWeight={500}
              >
                {axis.score}%
              </text>
            </g>
          );
        })}
      </svg>

      <div className="c-grid-2" style={{ inlineSize: "100%" }}>
        {axes.map((axis) => (
          <div
            key={`stat-${axis.id}`}
            className="content-box surface-container padding-12 gap-4"
          >
            <div className="simple-container justify-between align-center gap-8">
              <strong className="label-medium">{axis.labelEs}</strong>
              <span className="label-medium primary-text tabular-nums">{axis.score}%</span>
            </div>
            <span className="body-small on-surface-variant-text">{axis.detailEs}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
