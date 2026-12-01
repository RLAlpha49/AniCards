import type { TrustedSVG } from "@/lib/types/svg";
import { displayNames } from "@/lib/card-data";
import {
  ANIMATION,
  POSITIONING,
  SPACING,
  TYPOGRAPHY,
  calculateDynamicFontSize,
  createRectElement,
  createStaggeredGroup,
  createTextElement,
  estimateCardTextWidth,
  fitCardText,
  generateCardBackground,
  generateCommonStyles,
  getCardDimensions,
  getStatColor,
  resolveCircleBaseColor,
} from "@/lib/svg-templates/common";
import { getCardBorderRadius } from "@/lib/cards/style";
import { processColorsForSVG } from "@/lib/color/gradients";
import { escapeForXml, markTrustedSvg } from "@/lib/svg-markup";
import type { ColorValue } from "@/lib/types/card";

/**
 * Truncate `label` to the widest prefix that fits `maxWidth`.
 *
 * Widths come from measured font advances. The previous per-character guess
 * over-measured prose by up to 1.7x, so labels were ellipsised with a third of
 * the row still empty. Radar labels render at weight 500, which resolves to
 * the same glyph advances as 600.
 * @source
 */
const fitLabel = (
  label: string,
  maxWidth: number,
  fontSize: number,
  weight: 400 | 600 = 400,
): string => fitCardText(label, maxWidth, fontSize, weight);

/**
 * The count a pie legend row shows, with its share of the total when the
 * caller asked for percentages.
 *
 * @param count - The row's count.
 * @param share - The row's share of the total, as a fraction.
 * @param showPercentages - Whether the share is appended.
 * @returns The row's value text.
 * @source
 */
const legendText = (
  count: number,
  share: number,
  showPercentages: boolean,
): string => {
  if (!showPercentages) return String(count);
  const pct = (Math.max(0, share) * 100).toFixed(0);
  return `${count} (${pct}%)`;
};

/**
 * Picks the text anchor for a radar axis label from its angle's cosine.
 *
 * Labels on the right of the plot read outward to the right, labels on the
 * left read outward to the left, and the ones near the vertical axis are
 * centred so they do not collide with the axis line.
 *
 * @param cos - Cosine of the axis angle.
 * @returns The anchor the label renders with.
 * @source
 */
const labelAnchorFor = (cos: number): "start" | "middle" | "end" => {
  if (cos > 0.35) return "start";
  if (cos < -0.35) return "end";
  return "middle";
};

/** Edges a radar axis label has to fit between. @source */
type RadarLabelBounds = {
  svgWidth: number;
  radarChartX: number;
  legendRightEdge: number;
};

/**
 * Width a radar axis label may occupy before it is truncated.
 *
 * A label anchored at its start grows toward the card's right edge, one
 * anchored at its end grows toward the legend, and a centred one is measured
 * from both sides so it cannot reach either.
 *
 * @param anchor - The anchor the label renders with.
 * @param lx - Label x within the card.
 * @param bounds - Plot and legend edges of the card.
 * @returns The available width in pixels, never negative.
 * @source
 */
const labelBudget = (
  anchor: "start" | "middle" | "end",
  lx: number,
  bounds: RadarLabelBounds,
): number => {
  const toRightEdge = bounds.svgWidth - 10 - bounds.radarChartX - lx;
  const toLegend = bounds.radarChartX + lx - bounds.legendRightEdge;
  if (anchor === "start") return Math.max(0, toRightEdge);
  if (anchor === "end") return Math.max(0, toLegend);
  return Math.max(0, Math.min(toLegend, toRightEdge) * 2);
};

/**
 * Render a left-aligned row label inside its own clipped viewport.
 *
 * `x` shifts the viewport right, which is how a row leaves room for a colour
 * swatch in front of the text.
 *
 * @param label - Text to draw.
 * @param maxWidth - Widest the text may render before it is truncated.
 * @param className - Stylesheet class for the text.
 * @param x - Left edge of the label within the row, in card coordinates.
 * @returns The label markup.
 * @source
 */
const createFittedLabel = (
  label: string,
  maxWidth: number,
  className: string,
  x = 0,
): string => {
  if (maxWidth <= 0) return "";
  const fitted = fitLabel(label, maxWidth, TYPOGRAPHY.STAT_SIZE);
  return `<svg x="${x}" y="0" width="${maxWidth}" height="18" overflow="hidden"><title>${escapeForXml(label)}</title>${createTextElement(0, 12.5, fitted, className)}</svg>`;
};

/**
 * Render `value` right-aligned at `x`, shrinking it when it overflows
 * `maxWidth`.
 *
 * The size is set through an inline style because a `font-size` attribute
 * loses to the stylesheet's `font:` shorthand. `textLength` is avoided so the
 * glyphs keep their natural advances instead of being squeezed.
 * @source
 */
const createFittedValue = (
  value: string,
  x: number,
  maxWidth: number,
): string => {
  const width = estimateCardTextWidth(value, TYPOGRAPHY.STAT_SIZE, 600);
  const style =
    width > maxWidth
      ? ` style="font-size:${Math.max(6, (TYPOGRAPHY.STAT_SIZE * maxWidth) / width).toFixed(2)}px"`
      : "";
  return `<text x="${x}" y="12.5" text-anchor="end" class="stat bold"${style}>${escapeForXml(value)}</text>`;
};

/**
 * Render an SVG card for additional anime/manga statistics including pie/bar
 * and a minimal default detail list. The function returns a string containing
 * ready-to-embed SVG markup.
 * @param data - Input shape required by the template.
 * @returns A string of SVG markup representing the card.
 * @source
 */
export const extraAnimeMangaStatsTemplate = (data: {
  username: string;
  variant?: "default" | "pie" | "donut" | "bar" | "radar";
  styles: {
    titleColor: ColorValue;
    backgroundColor: ColorValue;
    textColor: ColorValue;
    circleColor: ColorValue;
    borderColor?: ColorValue;
    borderRadius?: number;
  };
  format: string;
  stats: { name: string; count: number }[];
  showPieChart?: boolean;
  favorites?: string[];
  fixedStatusColors?: boolean;
  showPiePercentages?: boolean;
}): TrustedSVG => {
  // Process colors for gradient support
  const { gradientDefs, resolvedColors } = processColorsForSVG(
    {
      titleColor: data.styles.titleColor,
      backgroundColor: data.styles.backgroundColor,
      textColor: data.styles.textColor,
      circleColor: data.styles.circleColor,
      borderColor: data.styles.borderColor,
    },
    [
      "titleColor",
      "backgroundColor",
      "textColor",
      "circleColor",
      "borderColor",
    ],
  );

  const statBaseCircleColor = resolveCircleBaseColor(data.styles.circleColor);
  /**
   * Whether this card draws the fixed status palette. The palette only names
   * status rows, so a card whose rows are not statuses keeps the index-derived
   * colours.
   * @source
   */
  const useFixedStatusColors =
    !!data.fixedStatusColors && data.format.endsWith("Statuses");
  /**
   * Colour for one stat row, in every layout.
   *
   * A fixed status colour when the card asked for it and the row names a known
   * status, otherwise an index-derived variation of the circle colour. Every
   * layout draws from this so a single flag reaches all of them.
   *
   * @param index - Row position, used for the fallback variation.
   * @param name - Row label, matched against the status names.
   * @returns A CSS colour string.
   * @source
   */
  const statColor = (index: number, name: string): string =>
    getStatColor(index, name, statBaseCircleColor, useFixedStatusColors);

  const titleText = `${data.username}'s ${data.format}`;
  const safeTitle = escapeForXml(titleText);
  const titleFontSize =
    Number.parseFloat(calculateDynamicFontSize(titleText)) || 18;

  // Determine variant flags
  const isPie = data.showPieChart || data.variant === "pie";
  const isDonut = data.variant === "donut";
  const isBar = data.variant === "bar";
  const isRadar = data.variant === "radar";
  const isPieLike = isPie || isDonut;
  const showPercentages = isPieLike && !!data.showPiePercentages;

  let svgWidth: number;
  const svgDims = (() => {
    if (isPie) return getCardDimensions("extraStats", "pie");
    if (isDonut) return getCardDimensions("extraStats", "donut");
    if (isBar) return getCardDimensions("extraStats", "bar");
    if (isRadar) return getCardDimensions("extraStats", "radar");
    return getCardDimensions("extraStats", "default");
  })();
  svgWidth = svgDims.w;
  const viewBoxWidth = svgWidth;
  const visibleTitle = fitLabel(titleText, svgWidth - 40, titleFontSize);
  const baseHeight = svgDims.h;
  const cardRadius = getCardBorderRadius(data.styles.borderRadius);

  const BODY_Y = SPACING.CONTENT_Y;
  const bottomPad = SPACING.CARD_PADDING;

  const barRowCount = (() => {
    if (!isBar || !data.stats || data.stats.length === 0) return 0;
    return data.stats.length;
  })();

  const bodyContentHeight = (() => {
    if (!data.stats) return 0;

    if (isBar) {
      return barRowCount > 0 ? barRowCount * SPACING.ROW_HEIGHT_LARGE : 0;
    }

    if (isPieLike) {
      const pieLikeChartHeight = 100;
      const legendHeight =
        data.stats.length > 0 ? data.stats.length * SPACING.ROW_HEIGHT : 0;
      return Math.max(pieLikeChartHeight, legendHeight);
    }

    if (isRadar) {
      const radarChartHeight = 140;
      const legendHeight =
        data.stats.length > 0 ? data.stats.length * SPACING.ROW_HEIGHT : 0;
      return Math.max(radarChartHeight, legendHeight);
    }

    return data.stats.length > 0 ? data.stats.length * SPACING.ROW_HEIGHT : 0;
  })();

  const requiredHeight =
    bodyContentHeight > 0 ? BODY_Y + bodyContentHeight + bottomPad : baseHeight;

  const svgHeight = Math.max(baseHeight, requiredHeight);

  /** List of formats that should render hearts for favorites (pink heart). @source */
  const FAVORITE_FORMATS = [
    "Anime Voice Actors",
    "Anime Studios",
    "Anime Staff",
    "Manga Staff",
  ];
  const showFavorites = FAVORITE_FORMATS.includes(data.format);

  /** Inline SVG used to render the 'favorite' heart icon in lists and legends. @source */
  const heartSVG =
    '<svg x="-18" y="2" width="14" height="14" viewBox="0 0 20 20" fill="#fe428e" xmlns="http://www.w3.org/2000/svg"><path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/></svg>';

  const defaultValueX = svgWidth - SPACING.CARD_PADDING * 2;
  const legendValueX = 175;
  /**
   * Right edge of the legend column, in card coordinates. The column is drawn
   * inside `translate(${LEGEND_X}, 0)` and its value text is end-anchored at
   * `legendValueX`, so this is where legend content stops. Radar labels grow
   * leftward from the chart and must not cross it.
   * @source
   */
  const legendRightEdge = 45 + legendValueX;
  const defaultValueWidth = Math.min(
    defaultValueX - 110,
    Math.max(
      0,
      ...data.stats.map((stat) =>
        estimateCardTextWidth(String(stat.count), TYPOGRAPHY.STAT_SIZE, 600),
      ),
    ),
  );

  const statsContentWithoutPie = data.stats
    .map((stat, index) => {
      const isFavorite = showFavorites && data.favorites?.includes(stat.name);
      // The swatch exists to show the fixed status palette, so it is drawn only
      // when that palette is in effect and the label column shrinks to match.
      const swatch = useFixedStatusColors
        ? createRectElement(0, 2, 12, 12, {
            rx: 3,
            fill: statColor(index, stat.name),
          })
        : "";
      const labelX = useFixedStatusColors ? 18 : 0;
      const content =
        `${isFavorite ? heartSVG : ""}` +
        swatch +
        createFittedLabel(
          `${stat.name}:`,
          Math.max(0, defaultValueX - defaultValueWidth - 12 - labelX),
          "stat",
          labelX,
        ) +
        createFittedValue(String(stat.count), defaultValueX, defaultValueWidth);

      return createStaggeredGroup(
        `translate(${SPACING.CARD_PADDING}, ${index * SPACING.ROW_HEIGHT})`,
        content,
        `${ANIMATION.BASE_DELAY + index * ANIMATION.STAGGER_INCREMENT}ms`,
      );
    })
    .join("");

  const normalizedStats = data.stats.map((s) => ({
    ...s,
    count: Math.max(0, s.count),
  }));
  const totalForPie = normalizedStats.reduce((acc, s) => acc + s.count, 0) || 1;
  const legendValueWidth = Math.min(
    105,
    Math.max(
      0,
      ...data.stats.map((stat) =>
        estimateCardTextWidth(
          legendText(stat.count, stat.count / totalForPie, showPercentages),
          TYPOGRAPHY.STAT_SIZE,
          600,
        ),
      ),
    ),
  );
  const statsContentWithPie = data.stats
    .map((stat, index) => {
      const isFavorite = showFavorites && data.favorites?.includes(stat.name);
      const heartLegendSVG = heartSVG.replace('x="-18"', 'x="-36"');
      const fillColor = statColor(index, stat.name);
      const content =
        `${isFavorite ? heartLegendSVG : ""}` +
        createRectElement(-20, 2, 12, 12, { rx: 3, fill: fillColor }) +
        createFittedLabel(
          `${stat.name}:`,
          Math.max(0, legendValueX - legendValueWidth - 10),
          "stat",
        ) +
        createFittedValue(
          legendText(stat.count, stat.count / totalForPie, showPercentages),
          legendValueX,
          legendValueWidth,
        );

      return createStaggeredGroup(
        `translate(0, ${index * SPACING.ROW_HEIGHT})`,
        content,
        `${ANIMATION.BASE_DELAY + index * ANIMATION.STAGGER_INCREMENT}ms`,
      );
    })
    .join("");

  const pieChartContent = (() => {
    const statsForPie = data.stats.map((stat, index) => ({
      ...stat,
      index,
      count: Math.max(0, stat.count),
    }));
    const total = statsForPie.reduce((acc, stat) => acc + stat.count, 0);
    let currentAngle = 0;
    if (total <= 0) {
      const cx = 40,
        cy = 40,
        r = 40;
      const fillColor = statColor(0, "no-data");
      return `
        <circle
          cx="${cx}"
          cy="${cy}"
          r="${r}"
          fill="${fillColor}"
          stroke="${resolvedColors.backgroundColor}"
          stroke-width="1.5"
          class="stagger"
          style="animation-delay: ${ANIMATION.BASE_DELAY}ms"
        />
      `;
    }
    return statsForPie
      .filter((s) => s.count > 0)
      .map((stat) => {
        const angle = (stat.count / total) * 360;
        const startAngle = currentAngle;
        currentAngle += angle;

        const cx = 40,
          cy = 40,
          r = 40;
        const startRadians = ((startAngle - 90) * Math.PI) / 180;
        const endRadians = ((currentAngle - 90) * Math.PI) / 180;
        const largeArc = angle > 180 ? 1 : 0;
        const path =
          angle >= 360
            ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`
            : `M ${cx} ${cy} L ${cx + r * Math.cos(startRadians)} ${cy + r * Math.sin(startRadians)} A ${r} ${r} 0 ${largeArc} 1 ${cx + r * Math.cos(endRadians)} ${cy + r * Math.sin(endRadians)} Z`;

        return `
              <path
                d="${path}"
                fill="${statColor(stat.index, stat.name)}"
                stroke="${resolvedColors.backgroundColor}"
                stroke-width="1.5"
                stroke-linejoin="round"
                class="stagger"
                style="animation-delay: ${ANIMATION.BASE_DELAY + stat.index * ANIMATION.STAGGER_INCREMENT}ms"
              />
            `;
      })
      .join("");
  })();

  const donutChartContent = (() => {
    const statsForDonut = data.stats.map((stat, index) => ({
      ...stat,
      index,
      count: Math.max(0, stat.count),
    }));
    const total = statsForDonut.reduce((acc, stat) => acc + stat.count, 0);

    const cx = 40;
    const cy = 40;
    const outerR = 40;
    const innerR = 22;

    if (total <= 0) {
      const strokeColor = statColor(0, "no-data");
      const ringR = (outerR + innerR) / 2;
      const ringW = outerR - innerR;
      return `
        <circle
          cx="${cx}"
          cy="${cy}"
          r="${ringR}"
          fill="none"
          stroke="${strokeColor}"
          stroke-width="${ringW}"
          stroke-linecap="butt"
          class="stagger"
          style="animation-delay: ${ANIMATION.BASE_DELAY}ms"
        />
        <text x="${cx}" y="${cy}" text-anchor="middle" class="donut-total">0</text>
        <text x="${cx}" y="${cy + 15}" text-anchor="middle" class="donut-label">Total</text>
      `;
    }

    let currentAngle = 0;
    const slices = statsForDonut
      .filter((s) => s.count > 0)
      .map((stat) => {
        const angle = (stat.count / total) * 360;
        const startAngle = currentAngle;
        currentAngle += angle;

        const startRadians = ((startAngle - 90) * Math.PI) / 180;
        const endRadians = ((currentAngle - 90) * Math.PI) / 180;
        const largeArc = angle > 180 ? 1 : 0;

        const ox1 = cx + outerR * Math.cos(startRadians);
        const oy1 = cy + outerR * Math.sin(startRadians);
        const ox2 = cx + outerR * Math.cos(endRadians);
        const oy2 = cy + outerR * Math.sin(endRadians);

        const ix1 = cx + innerR * Math.cos(startRadians);
        const iy1 = cy + innerR * Math.sin(startRadians);
        const ix2 = cx + innerR * Math.cos(endRadians);
        const iy2 = cy + innerR * Math.sin(endRadians);

        const fill = statColor(stat.index, stat.name);
        const path =
          angle >= 360
            ? `M ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 1 1 ${cx} ${cy + outerR} A ${outerR} ${outerR} 0 1 1 ${cx} ${cy - outerR} Z M ${cx} ${cy - innerR} A ${innerR} ${innerR} 0 1 0 ${cx} ${cy + innerR} A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - innerR} Z`
            : `M ${ox1} ${oy1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${ox2} ${oy2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix1} ${iy1} Z`;

        return `
          <path
            d="${path}"
            fill="${fill}"
            stroke="${resolvedColors.backgroundColor}"
            stroke-width="1.2"
            stroke-linejoin="round"
            class="stagger"
            style="animation-delay: ${ANIMATION.BASE_DELAY + stat.index * ANIMATION.STAGGER_INCREMENT}ms"
          />
        `;
      })
      .join("");

    return `
      ${slices}
      <text x="${cx}" y="${cy}" text-anchor="middle" class="donut-total" style="font-size:${Math.min(14, (14 * 38) / estimateCardTextWidth(String(total), 14, 700))}px">${total}</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" class="donut-label">Total</text>
    `;
  })();

  const radarChartContent = (() => {
    const statsForRadar = data.stats.map((stat, index) => ({
      ...stat,
      index,
      count: Math.max(0, stat.count),
    }));

    const n = statsForRadar.length;
    if (n === 0) {
      return `<text x="70" y="70" text-anchor="middle" class="radar-empty">No data</text>`;
    }

    const maxCount = Math.max(1, ...statsForRadar.map((s) => s.count));
    const cx = 70;
    const cy = 70;
    const R = 55;
    const rings = 4;
    const startAngle = -Math.PI / 2;
    const step = (Math.PI * 2) / Math.max(1, n);

    const radarChartX = Math.max(
      svgWidth - 250,
      POSITIONING.STAT_VALUE_X_LARGE + 135,
    );

    const axisPoints = statsForRadar.map((s, i) => {
      const angle = startAngle + i * step;
      const ax = cx + R * Math.cos(angle);
      const ay = cy + R * Math.sin(angle);
      const r = (s.count / maxCount) * R;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);

      // Label placement
      const labelPad = 14;
      const lx = cx + (R + labelPad) * Math.cos(angle);
      const ly = cy + (R + labelPad) * Math.sin(angle);
      const anchor = labelAnchorFor(Math.cos(angle));

      return {
        i,
        angle,
        ax,
        ay,
        px,
        py,
        lx,
        ly,
        anchor,
        label: fitLabel(
          s.name,
          labelBudget(anchor, lx, {
            svgWidth,
            radarChartX,
            legendRightEdge,
          }),
          9,
          600,
        ),
      };
    });

    const mkPointList = (radius: number) => {
      if (n < 3) return "";
      return axisPoints
        .map((p) => {
          const x = cx + radius * Math.cos(p.angle);
          const y = cy + radius * Math.sin(p.angle);
          return `${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(" ");
    };

    const grid = (() => {
      if (n < 3) {
        return Array.from({ length: rings }, (_, idx) => {
          const rr = ((idx + 1) / rings) * R;
          return `<circle cx="${cx}" cy="${cy}" r="${rr.toFixed(2)}" class="radar-grid" />`;
        }).join("");
      }
      return Array.from({ length: rings }, (_, idx) => {
        const rr = ((idx + 1) / rings) * R;
        return `<polygon points="${mkPointList(rr)}" class="radar-grid" />`;
      }).join("");
    })();

    const axes = axisPoints
      .map(
        (p) =>
          `<line x1="${cx}" y1="${cy}" x2="${p.ax.toFixed(2)}" y2="${p.ay.toFixed(2)}" class="radar-axis" />`,
      )
      .join("");

    const valuePointsStr = axisPoints
      .map((p) => `${p.px.toFixed(2)},${p.py.toFixed(2)}`)
      .join(" ");

    const area =
      n >= 3
        ? `<polygon points="${valuePointsStr}" class="radar-area" />`
        : `<polyline points="${valuePointsStr}" class="radar-area" fill="none" />`;

    const vertices = axisPoints
      .map((p) => {
        const fill = statColor(p.i, data.stats[p.i]?.name ?? "");
        return `
          <circle cx="${p.px.toFixed(2)}" cy="${p.py.toFixed(2)}" r="3" fill="${fill}" stroke="${resolvedColors.backgroundColor}" stroke-width="1" class="stagger" style="animation-delay: ${ANIMATION.BASE_DELAY + p.i * ANIMATION.STAGGER_INCREMENT}ms" />
        `;
      })
      .join("");

    const labels = axisPoints
      .map((p, idx) => {
        const safe = escapeForXml(p.label);
        return `
          <text x="${p.lx.toFixed(2)}" y="${p.ly.toFixed(2)}" text-anchor="${p.anchor}" dominant-baseline="central" class="radar-label stagger" style="animation-delay: ${ANIMATION.BASE_DELAY + idx * ANIMATION.STAGGER_INCREMENT}ms">${safe}</text>
        `;
      })
      .join("");

    return `
      <g>
        ${grid}
        ${axes}
        ${area}
        ${vertices}
        ${labels}
      </g>
    `;
  })();

  const barsContent = isBar
    ? (() => {
        if (!data.stats || data.stats.length === 0) {
          return "";
        }

        const sanitizedCounts = data.stats.map((s) => Math.max(0, s.count));
        const maxCount = Math.max(1, ...sanitizedCounts);
        const valueX = svgWidth - SPACING.CARD_PADDING * 2;
        const valueWidth = Math.min(
          140,
          Math.max(
            ...data.stats.map((stat) =>
              estimateCardTextWidth(
                String(stat.count),
                TYPOGRAPHY.STAT_SIZE,
                600,
              ),
            ),
          ),
        );
        const barX = 150;
        const trackWidth = Math.max(0, valueX - valueWidth - 10 - barX);

        return data.stats
          .map((stat, index) => {
            const count = Math.max(0, stat.count);
            const barWidth = ((count / maxCount) * trackWidth).toFixed(2);
            const isFavorite =
              showFavorites && data.favorites?.includes(stat.name);
            const fill = statColor(index, stat.name);
            const w = Number(barWidth);
            const content =
              `${isFavorite ? heartSVG : ""}` +
              createFittedLabel(`${stat.name}:`, barX - 10, "stat") +
              createRectElement(barX, 2, trackWidth, 12, {
                rx: 6,
                fill,
                opacity: 0.16,
              }) +
              createRectElement(barX, 2, w, 12, { rx: 6, fill }) +
              createFittedValue(String(stat.count), valueX, valueWidth);

            return createStaggeredGroup(
              `translate(0, ${index * SPACING.ROW_HEIGHT_LARGE})`,
              content,
              `${ANIMATION.BASE_DELAY + index * ANIMATION.SLOW_INCREMENT}ms`,
            );
          })
          .join("");
      })()
    : "";

  let mainStatsContent: string;
  if (isPie) {
    mainStatsContent = `
        <g transform="translate(45, 0)">
          ${statsContentWithPie}
        </g>
        <g transform="translate(240, 20)">
          ${pieChartContent}
        </g>
      `;
  } else if (isDonut) {
    mainStatsContent = `
        <g transform="translate(45, 0)">
          ${statsContentWithPie}
        </g>
        <g transform="translate(240, 20)">
          ${donutChartContent}
        </g>
      `;
  } else if (isBar) {
    mainStatsContent = `<g transform="translate(25, 0)">${barsContent}</g>`;
  } else if (isRadar) {
    const radarChartX = Math.max(
      svgWidth - 250,
      POSITIONING.STAT_VALUE_X_LARGE + 135,
    );
    mainStatsContent = `
        <g transform="translate(45, 0)">
          ${statsContentWithPie}
        </g>
        <g transform="translate(${radarChartX}, -5)">
          ${radarChartContent}
        </g>
      `;
  } else {
    mainStatsContent = statsContentWithoutPie;
  }

  return markTrustedSvg(`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="${svgWidth}"
      height="${svgHeight}"
      viewBox="0 0 ${viewBoxWidth} ${svgHeight}"
      fill="none"
      role="img"
      aria-labelledby="title-id desc-id"
    >
      ${gradientDefs ? `<defs>${gradientDefs}</defs>` : ""}
      <title id="title-id">${safeTitle}</title>
      <desc id="desc-id">
        ${data.stats.map((stat) => `${escapeForXml(stat.name)}: ${escapeForXml(stat.count)}`).join(", ")}
      </desc>
      <style>
        ${generateCommonStyles(resolvedColors, titleFontSize)}

        .stat.bold {
          fill: ${resolvedColors.textColor};
          font: 600 ${TYPOGRAPHY.STAT_SIZE}px 'Segoe UI', Ubuntu, Sans-Serif;
        }

        .donut-total {
          fill: ${resolvedColors.textColor};
          font: 700 14px 'Segoe UI', Ubuntu, Sans-Serif;
        }

        .donut-label {
          fill: ${resolvedColors.textColor};
          opacity: 0.7;
          font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif;
        }

        .radar-grid {
          fill: none;
          stroke: ${resolvedColors.textColor};
          opacity: 0.16;
          stroke-width: 1;
        }

        .radar-axis {
          stroke: ${resolvedColors.textColor};
          opacity: 0.18;
          stroke-width: 1;
        }

        .radar-area {
          stroke: ${resolvedColors.titleColor};
          stroke-width: 2;
          fill: ${resolvedColors.titleColor};
          fill-opacity: 0.16;
        }

        .radar-label {
          fill: ${resolvedColors.textColor};
          font: 500 9px 'Segoe UI', Ubuntu, Sans-Serif;
          opacity: 0.95;
        }

        .radar-empty {
          fill: ${resolvedColors.textColor};
          font: 600 12px 'Segoe UI', Ubuntu, Sans-Serif;
          opacity: 0.7;
        }
      </style>
      ${generateCardBackground({ w: viewBoxWidth, h: svgHeight }, cardRadius, resolvedColors)}
      <g data-testid="card-title" transform="translate(25, 35)">
        <svg x="0" y="-20" width="${svgWidth - 40}" height="25" overflow="hidden">
          <text x="0" y="20" class="header" data-testid="header">
            ${escapeForXml(visibleTitle)}
          </text>
        </svg>
      </g>
      <g data-testid="main-card-body" transform="translate(0, ${BODY_Y})">
        ${mainStatsContent}
      </g>
    </svg>
  `);
};

/**
 * Factory function to create format-specific template wrappers.
 * Accepts a format string (from displayNames) and returns a wrapper function.
 */
export function createExtraStatsTemplate(format: string) {
  return (
    input: Omit<Parameters<typeof extraAnimeMangaStatsTemplate>[0], "format">,
  ) => {
    return extraAnimeMangaStatsTemplate({ ...input, format });
  };
}

/**
 * Pre-configured template functions for all extra stats card types.
 * Maps card type names to their corresponding template functions.
 */
export const extraStatsTemplates = {
  animeGenres: createExtraStatsTemplate(displayNames["animeGenres"]),
  mangaGenres: createExtraStatsTemplate(displayNames["mangaGenres"]),
  animeTags: createExtraStatsTemplate(displayNames["animeTags"]),
  mangaTags: createExtraStatsTemplate(displayNames["mangaTags"]),
  animeStaff: createExtraStatsTemplate(displayNames["animeStaff"]),
  mangaStaff: createExtraStatsTemplate(displayNames["mangaStaff"]),
  animeStudios: createExtraStatsTemplate(displayNames["animeStudios"]),
  animeVoiceActors: createExtraStatsTemplate(displayNames["animeVoiceActors"]),
  animeSeasonalPreference: createExtraStatsTemplate(
    displayNames["animeSeasonalPreference"],
  ),
  animeEpisodeLengthPreferences: createExtraStatsTemplate(
    displayNames["animeEpisodeLengthPreferences"],
  ),
  animeStatusDistribution: createExtraStatsTemplate(
    displayNames["animeStatusDistribution"],
  ),
  mangaStatusDistribution: createExtraStatsTemplate(
    displayNames["mangaStatusDistribution"],
  ),
  animeFormatDistribution: createExtraStatsTemplate(
    displayNames["animeFormatDistribution"],
  ),
  mangaFormatDistribution: createExtraStatsTemplate(
    displayNames["mangaFormatDistribution"],
  ),
  animeCountry: createExtraStatsTemplate(displayNames["animeCountry"]),
  mangaCountry: createExtraStatsTemplate(displayNames["mangaCountry"]),
} as const;

export type ExtraStatsTemplateInput = Parameters<
  ReturnType<typeof createExtraStatsTemplate>
>[0];
