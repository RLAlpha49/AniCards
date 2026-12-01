import type { ColorValue } from "@/lib/types/card";
import type { ActivityHistoryItem } from "@/lib/types/records";
import type { TrustedSVG } from "@/lib/types/svg";
import {
  HEATMAP,
  SHAPES,
  TYPOGRAPHY,
  calculateDynamicFontSize,
  getCardDimensions,
} from "@/lib/svg-templates/common";
import { escapeForXml, markTrustedSvg } from "@/lib/svg-markup";
import { getCardBorderRadius } from "@/lib/cards/style";
import { processColorsForSVG } from "@/lib/color/gradients";
import {
  fitActivityTitle,
  getHeatmapColor,
  type HeatmapPalette,
} from "./activity-stats";

/**
 * Cell edge in pixels for the heatmap grid.
 *
 * The three radius bands step the cell by a pixel so the grid keeps its
 * margins inside the card's rounded corner.
 *
 * @param cardRadius - Radius the card draws at.
 * @returns The cell edge in pixels.
 * @source
 */
function heatmapCellSize(cardRadius: number): number {
  if (cardRadius > 70) return SHAPES.CELL_SIZE - 1;
  if (cardRadius > 40) return SHAPES.CELL_SIZE;
  return SHAPES.CELL_SIZE + 1;
}

/** Where the heatmap grid starts and how one cell steps to the next. @source */
type HeatmapGrid = {
  /** Left edge of the first column. */
  x: number;
  /** Top edge of the first row. */
  y: number;
  /** Cell edge, gap included. */
  step: number;
  /** Cell edge in pixels. */
  cellSize: number;
};

/**
 * Grid geometry for the card's radius band.
 *
 * A larger radius pulls the grid in from the edge so it clears the rounded
 * corner, and the cells step one pixel smaller to keep the same footprint.
 *
 * @param cardRadius - Radius the card draws at.
 * @returns The grid geometry.
 * @source
 */
function heatmapGrid(cardRadius: number): HeatmapGrid {
  return {
    x: cardRadius > 70 ? 48 : 36,
    y: 58,
    step: heatmapCellSize(cardRadius) + SHAPES.CELL_GAP,
    cellSize: heatmapCellSize(cardRadius),
  };
}

/**
 * Draws the calendar cells, one per day, coloured by that day's activity.
 *
 * @param activityMap - Activity totals keyed by UTC day.
 * @param maxAmount - The busiest day's total, used to scale the intensity.
 * @param grid - Grid geometry.
 * @param weeks - Number of weeks to draw.
 * @param startDate - First day of the grid.
 * @param palette - Which colour ramp the variant uses.
 * @param titleColor - Colour the darkest ramp step is mixed from.
 * @returns The cell markup.
 * @source
 */
function renderCells(
  activityMap: Map<string, number>,
  maxAmount: number,
  grid: HeatmapGrid,
  weeks: number,
  startDate: Date,
  palette: HeatmapPalette,
  titleColor: string,
): string {
  const cells: string[] = [];
  const currentDate = new Date(startDate);
  for (let week = 0; week < weeks; week++) {
    for (let day = 0; day < 7; day++) {
      const key = currentDate.toISOString().split("T")[0];
      const amount = activityMap.get(key) || 0;
      const colorData = getHeatmapColor(
        amount / maxAmount,
        palette,
        titleColor,
      );
      const delay =
        HEATMAP.BASE_ANIMATION_DELAY +
        week * HEATMAP.WEEK_DELAY_INCREMENT +
        day * HEATMAP.DAY_DELAY_INCREMENT;
      cells.push(`
        <rect
          x="${grid.x + week * grid.step}"
          y="${grid.y + day * grid.step}"
          width="${grid.cellSize}"
          height="${grid.cellSize}"
          rx="2"
          fill="${colorData.color}"
          ${colorData.opacity === 1 ? "" : `fill-opacity="${colorData.opacity}"`}
          class="stagger"
          style="animation-delay: ${delay}ms"
        >
          <title>${key}: ${amount} activities</title>
        </rect>
      `);
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }
  }
  return cells.join("");
}

/**
 * Draws one label per month, at the first week that month covers.
 *
 * @param weeks - Number of weeks to label.
 * @param startDate - First day of the grid.
 * @param grid - Grid geometry.
 * @returns The month label markup.
 * @source
 */
function renderMonthLabels(
  weeks: number,
  startDate: Date,
  grid: HeatmapGrid,
): string {
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ] as const;
  const labels: string[] = [];
  let prevMonth: number | undefined;
  for (let week = 0; week < weeks; week++) {
    const weekStart = new Date(startDate);
    weekStart.setUTCDate(startDate.getUTCDate() + week * HEATMAP.DAYS_PER_WEEK);
    const month = weekStart.getUTCMonth();
    if (week === 0 || month !== prevMonth) {
      labels.push(
        `<text x="${grid.x + week * grid.step}" y="${grid.y - 10}" class="month-label">${monthNames[month]}</text>`,
      );
      prevMonth = month;
    }
  }
  return labels.join("");
}

/**
 * Draws the weekday names down the left of the grid.
 *
 * Only alternating rows are labelled, so the column does not crowd.
 *
 * @param grid - Grid geometry.
 * @returns The day label markup.
 * @source
 */
function renderDayLabels(grid: HeatmapGrid): string {
  const baselineOffset = grid.cellSize - 3;
  return ["Sun", "", "Tue", "", "Thu", "", "Sat"]
    .map((label, index) =>
      label
        ? `<text x="${grid.x - 6}" y="${grid.y + index * grid.step + baselineOffset}" class="day-label">${label}</text>`
        : "",
    )
    .join("");
}

/**
 * Counts one entry per UTC day, and the busiest day's total.
 *
 * @param history - The user's stored activity entries.
 * @returns A day-keyed count and the largest count seen, at least one.
 * @source
 */
function groupActivityByDay(history: ActivityHistoryItem[]): {
  byDay: Map<string, number>;
  maxAmount: number;
} {
  const byDay = new Map<string, number>();
  let maxAmount = 1;
  for (const item of history) {
    const key = new Date(item.date * 1000).toISOString().split("T")[0];
    const amount = (byDay.get(key) || 0) + item.amount;
    byDay.set(key, amount);
    maxAmount = Math.max(maxAmount, amount);
  }
  return { byDay, maxAmount };
}

/**
 * Generates a GitHub-style activity heatmap calendar.
 * @param data - Template input with username, styles, activity history, and variant.
 * @returns TrustedSVG string for the heatmap card.
 * @source
 */
export function activityHeatmapTemplate(data: {
  username: string;
  variant?: "default" | "github" | "fire";
  styles: {
    titleColor: ColorValue;
    backgroundColor: ColorValue;
    textColor: ColorValue;
    circleColor: ColorValue;
    borderColor?: ColorValue;
    borderRadius?: number;
  };
  activityHistory: ActivityHistoryItem[];
}): TrustedSVG {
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

  const cardRadius = getCardBorderRadius(data.styles.borderRadius);
  const palette = (data.variant as HeatmapPalette) || "default";
  const title = `${data.username}'s Activity Heatmap`;
  const safeTitle = escapeForXml(title);

  // Process activity history into a date map
  const { byDay: activityMap, maxAmount } = groupActivityByDay(
    data.activityHistory,
  );

  // Generate calendar grid for the last ~90 days (13 weeks)
  const weeks = HEATMAP.WEEKS;
  const grid = heatmapGrid(cardRadius);
  const now = new Date();
  // Start from midnight UTC today
  const startDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  startDate.setUTCDate(
    startDate.getUTCDate() - weeks * HEATMAP.DAYS_PER_WEEK + 1,
  );
  // Align to start of week (Sunday) in UTC
  startDate.setUTCDate(startDate.getUTCDate() - startDate.getUTCDay());

  const cells = renderCells(
    activityMap,
    maxAmount,
    grid,
    weeks,
    startDate,
    palette,
    resolvedColors.titleColor,
  );
  const monthLabels = renderMonthLabels(weeks, startDate, grid);
  const dayLabelsSvg = renderDayLabels(grid);

  const dims = getCardDimensions("activityHeatmap", "default");
  const headerFontSize = Number(
    calculateDynamicFontSize(title, TYPOGRAPHY.LARGE_TEXT_SIZE, 180),
  );

  return markTrustedSvg(`
<svg
  xmlns="http://www.w3.org/2000/svg"
  width="${dims.w}"
  height="${dims.h}"
  viewBox="0 0 ${dims.w} ${dims.h}"
  fill="none"
  role="img"
  aria-labelledby="desc-id"
>
  ${gradientDefs ? `<defs>${gradientDefs}</defs>` : ""}
  <title id="title-id">${safeTitle}</title>
  <desc id="desc-id">Activity heatmap showing ${data.activityHistory.length} activity entries</desc>
  <style>
    .header {
      fill: ${resolvedColors.titleColor};
      font: 600 ${headerFontSize}px 'Segoe UI', Ubuntu, Sans-Serif;
      animation: fadeInAnimation 0.8s ease-in-out forwards;
    }
    .day-label {
      fill: ${resolvedColors.textColor};
      font: 500 ${TYPOGRAPHY.SMALL_TEXT_SIZE + 1}px 'Segoe UI', Ubuntu, Sans-Serif;
      opacity: 0.7;
      text-anchor: end;
    }
    .month-label {
      fill: ${resolvedColors.textColor};
      font: 500 ${TYPOGRAPHY.SMALL_TEXT_SIZE + 1}px 'Segoe UI', Ubuntu, Sans-Serif;
      opacity: 0.7;
    }
    .stagger {
      opacity: 0;
      animation: fadeInAnimation 0.3s ease-in-out forwards;
    }
    @keyframes fadeInAnimation {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  </style>
  <rect
    x="0.5"
    y="0.5"
    rx="${cardRadius}"
    height="${dims.h - 1}"
    width="${dims.w - 1}"
    fill="${resolvedColors.backgroundColor}"
    ${resolvedColors.borderColor ? `stroke="${resolvedColors.borderColor}"` : ""}
    stroke-width="2"
  />
  <g transform="translate(${cardRadius > 70 ? 40 : 15}, 30)">
    <text x="0" y="0" class="header" ${fitActivityTitle(title, headerFontSize, dims.w - (cardRadius > 70 ? 80 : 30))}>${safeTitle}</text>
  </g>
  ${monthLabels}
  ${dayLabelsSvg}
  ${cells}
</svg>
`);
}
