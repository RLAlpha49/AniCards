import type { TrustedSVG } from "@/lib/types/svg";
import type { UserAvatar, UserStatistics } from "@/lib/types/records";
import {
  ANIMATION,
  PROFILE,
  TYPOGRAPHY,
  calculateDynamicFontSize,
  getCardDimensions,
} from "@/lib/svg-templates/common";
import { escapeForXml, markTrustedSvg } from "@/lib/svg-markup";
import { getCardBorderRadius } from "@/lib/cards/style";
import { processColorsForSVG } from "@/lib/color/gradients";
import { toFiniteNumber } from "@/lib/numbers";
import {
  fitText,
  type ProfileVariant,
  type TemplateStyles,
} from "./profile-favorite-stats";
import { generateCommonStyles } from "../common/style-generators";
import { generateCardBackground } from "../common/base-template-utils";

/**
 * Geometry and content the header row needs.
 *
 * Passed as one object because every field is a derived layout value rather
 * than a separate argument the caller has to order correctly.
 * @source
 */
type ProfileHeaderInput = {
  username: string;
  safeUsername: string;
  /** Account-age label, empty when the record has no creation date. */
  activeLabel: string;
  isDefault: boolean;
  isMinimal: boolean;
  cardWidth: number;
  headerX: number;
  headerWidth: number;
  titleFontSize: number;
  showAvatar: boolean;
  avatarSize: number;
  avatarRadius: number;
  hrefAttr: string;
  ringColor: string;
};

/**
 * High-level counters the body draws, already normalised for the variant.
 * @source
 */
type ProfileBodyInput = {
  animeCount: number;
  mangaCount: number;
  daysWatched: number;
  chaptersRead: number;
  isMinimal: boolean;
};

/**
 * Left edge of the title, clear of the avatar when one is drawn.
 *
 * The default avatar is wider than the compact one, so the text starts further
 * right there.
 *
 * @param showAvatar - Whether an avatar is drawn beside the title.
 * @param isDefault - Whether the default variant is rendered.
 * @returns The title's x offset in pixels.
 * @source
 */
function titleOffsetX(showAvatar: boolean, isDefault: boolean): number {
  if (!showAvatar) return 20;
  return isDefault ? 100 : 78;
}

/**
 * Days watched, rounded from the stored minutes.
 * @param animeStats - The user's anime statistics.
 * @returns Whole days, 0 when the stored minutes are unusable.
 * @source
 */
function daysWatchedFrom(animeStats: UserStatistics["anime"]): number {
  return Math.round(
    (toFiniteNumber(animeStats.minutesWatched, { fallback: 0 }) ?? 0) /
      (60 * 24),
  );
}

/**
 * Whole years between account creation and now.
 * @param createdAt - Account creation time in seconds, when the record has it.
 * @returns The age in years, at least one, or undefined when unknown.
 * @source
 */
function activeYearsFrom(createdAt: number | undefined): number | undefined {
  if (!createdAt) return undefined;
  const seconds = Date.now() / 1000 - createdAt;
  return Math.max(1, Math.floor(seconds / (365.25 * 24 * 60 * 60)));
}

/**
 * Names the account age twice: as a sentence for the `desc` and as a label
 * beside the title.
 * @param yearsActive - Account age in years, or undefined when unknown.
 * @returns The sentence and the label, both empty when the age is unknown.
 * @source
 */
function describeActiveYears(yearsActive: number | undefined): {
  sentence: string;
  label: string;
} {
  if (!yearsActive) return { sentence: "", label: "" };
  const suffix = yearsActive > 1 ? "s" : "";
  return {
    sentence: `Active for ${yearsActive} year${suffix}.`,
    label: `${yearsActive} year${suffix} active`,
  };
}

/**
 * Places the account-age label: under the title on the full variants, and at
 * the far right of the header on the minimal one.
 * @param input - Header layout.
 * @returns The label element.
 * @source
 */
function renderActiveYears(input: ProfileHeaderInput): string {
  const x = input.isMinimal ? 280 : input.headerX;
  const y = input.isMinimal ? 30 : 53;
  const anchor = input.isMinimal ? 'text-anchor="end"' : "";
  const width = input.isMinimal ? 90 : input.cardWidth - input.headerX - 20;
  return `<text class="stat-label" x="${x}" y="${y}" ${anchor} ${fitText(input.activeLabel, width, 12)}>${input.activeLabel}</text>`;
}

/**
 * Draws the circular avatar the two full variants show.
 * @param input - Header layout, with the image href already built.
 * @returns The avatar group.
 * @source
 */
function renderAvatar(input: ProfileHeaderInput): string {
  const offsetY = input.isDefault ? 10 : 12;
  return `<g transform="translate(20, ${offsetY})">
          <clipPath id="avatar-clip">
            <circle cx="${input.avatarRadius}" cy="${input.avatarRadius}" r="${input.avatarRadius}"/>
          </clipPath>
          <image x="0" y="0" width="${input.avatarSize}" height="${input.avatarSize}" ${input.hrefAttr}
            clip-path="url(#avatar-clip)" preserveAspectRatio="xMidYMid slice"/>
          <circle cx="${input.avatarRadius}" cy="${input.avatarRadius}" r="${input.avatarRadius}" fill="none" stroke="${input.ringColor}" stroke-width="${PROFILE.AVATAR_STROKE_WIDTH}"/>
        </g>`;
}

/**
 * Title, account-age label, and avatar.
 * @param input - Header layout.
 * @returns The header fragments, empty where a part does not apply.
 * @source
 */
function renderHeader(input: ProfileHeaderInput): string {
  const titleY = input.isMinimal ? 30 : 33;
  const activeYears = input.activeLabel ? renderActiveYears(input) : "";
  const avatar = input.showAvatar ? renderAvatar(input) : "";
  return `<g data-testid="card-title" transform="translate(${input.headerX}, ${titleY})">
    <text x="0" y="0" class="header" ${fitText(input.username, input.headerWidth, input.titleFontSize)}>${input.safeUsername}</text>
  </g>
  ${activeYears}
  ${avatar}`;
}

/**
 * Body of the default variant: one column per media type.
 * @param input - The counters to show.
 * @returns The body group.
 * @source
 */
function renderDefaultBody(input: ProfileBodyInput): string {
  const sections = [
    {
      label: "ANIME",
      count: input.animeCount,
      detail: `${input.daysWatched} days watched`,
    },
    {
      label: "MANGA",
      count: input.mangaCount,
      detail: `${input.chaptersRead} chapters read`,
    },
  ]
    .map(
      (item, index) => `
              <g class="stagger" style="animation-delay: ${ANIMATION.BASE_DELAY - 150 + index * 150}ms" transform="translate(${index * PROFILE.SECTION_SPACING}, 0)">
                <text class="section-title" x="0" y="0">${item.label}</text>
                <text x="0" y="20" ${fitText(`${item.count} titles`, 110, 14)}><tspan class="stat-value">${item.count}</tspan><tspan class="stat-label"> titles</tspan></text>
                <text class="stat-label" x="0" y="40" ${fitText(item.detail, 110, 12)}>${item.detail}</text>
              </g>`,
    )
    .join("");
  return `<g data-testid="main-card-body" transform="translate(20, 100)">
          ${sections}
        </g>`;
}

/**
 * Body of the compact and minimal variants: four counters on one row.
 * @param input - The counters to show.
 * @returns The body group.
 * @source
 */
function renderCompactBody(input: ProfileBodyInput): string {
  const metrics = [
    { label: "ANIME", value: input.animeCount },
    { label: "MANGA", value: input.mangaCount },
    { label: "DAYS", value: input.daysWatched },
    { label: "CHAPTERS", value: input.chaptersRead },
  ];
  const offsetY = input.isMinimal ? 60 : 83;
  const cells = metrics
    .map(
      (metric, index) => `
              <g class="stagger" style="animation-delay: ${ANIMATION.BASE_DELAY - 150 + index * ANIMATION.FAST_INCREMENT}ms" transform="translate(${index * 67}, 0)">
                <text class="stat-value" x="0" y="0" ${fitText(metric.value, 60, 14)}>${metric.value}</text>
                <text class="metric-label" x="0" y="17">${metric.label}</text>
              </g>`,
    )
    .join("");
  return `<g data-testid="main-card-body" transform="translate(20, ${offsetY})">
          ${cells}
        </g>`;
}

/**
 * Renders the Profile Overview card showing avatar, display name, and high-level
 * counters (total anime, total manga, days watched, chapters read).
 * @param data - Template input including username, styles, statistics, and avatar.
 * @returns The generated SVG markup as a TrustedSVG.
 * @source
 */
export const profileOverviewTemplate = (data: {
  username: string;
  variant?: ProfileVariant;
  styles: TemplateStyles;
  statistics: UserStatistics;
  avatar?: UserAvatar;
  avatarDataUrl?: string;
  createdAt?: number;
}): TrustedSVG => {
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

  const animeStats = data.statistics.anime;
  const mangaStats = data.statistics.manga;
  const daysWatched = daysWatchedFrom(animeStats);
  const yearsActive = activeYearsFrom(data.createdAt);
  const { sentence: yearsActiveText, label: activeLabel } =
    describeActiveYears(yearsActive);

  const variant = data.variant ?? "default";
  const isDefault = variant === "default";
  const isMinimal = variant === "minimal";
  const dims = getCardDimensions("profileOverview", variant);
  const cardRadius = getCardBorderRadius(data.styles.borderRadius);

  const title = `${data.username}'s Profile`;
  const titleFontSize = Number.parseFloat(calculateDynamicFontSize(title));

  const avatarUrl =
    data.avatarDataUrl || data.avatar?.medium || data.avatar?.large;
  const isDataUrl = data.avatarDataUrl?.startsWith("data:");
  const hrefAttr = isDataUrl
    ? `href="${escapeForXml(avatarUrl)}"`
    : `xlink:href="${escapeForXml(avatarUrl)}"`;

  const showAvatar = !isMinimal && !!avatarUrl;
  const avatarSize = isDefault ? PROFILE.AVATAR_SIZE : 44;
  const headerX = titleOffsetX(showAvatar, isDefault);

  const headerInput: ProfileHeaderInput = {
    username: data.username,
    safeUsername: escapeForXml(data.username),
    activeLabel,
    isDefault,
    isMinimal,
    cardWidth: dims.w,
    headerX,
    headerWidth: isMinimal && yearsActive ? 160 : dims.w - headerX - 20,
    titleFontSize,
    showAvatar,
    avatarSize,
    avatarRadius: avatarSize / 2,
    hrefAttr,
    ringColor: resolvedColors.circleColor,
  };

  const bodyInput: ProfileBodyInput = {
    animeCount: animeStats.count,
    mangaCount: mangaStats.count,
    daysWatched,
    chaptersRead: mangaStats.chaptersRead,
    isMinimal,
  };

  const body = isDefault
    ? renderDefaultBody(bodyInput)
    : renderCompactBody(bodyInput);

  return markTrustedSvg(`
<svg
  xmlns="http://www.w3.org/2000/svg"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${dims.w}"
  height="${dims.h}"
  viewBox="0 0 ${dims.w} ${dims.h}"
  fill="none"
  role="img"
  aria-labelledby="title-id desc-id"
>
  ${gradientDefs ? `<defs>${gradientDefs}</defs>` : ""}
  <title id="title-id">${escapeForXml(title)}</title>
  <desc id="desc-id">
    Anime: ${animeStats.count} titles, ${daysWatched} days watched.
    Manga: ${mangaStats.count} titles, ${mangaStats.chaptersRead} chapters read.
    ${yearsActiveText}
  </desc>

  <style>
    ${generateCommonStyles(resolvedColors, titleFontSize)}

    [data-testid="main-card-body"] .stat-value {
      fill: ${isDefault ? resolvedColors.textColor : resolvedColors.circleColor};
    }

    .metric-label {
      font: 600 ${TYPOGRAPHY.SMALL_TEXT_SIZE}px 'Segoe UI', Ubuntu, Sans-Serif;
    }
  </style>

  ${generateCardBackground(dims, cardRadius, resolvedColors)}

  ${renderHeader(headerInput)}
  ${body}
</svg>
`);
};
