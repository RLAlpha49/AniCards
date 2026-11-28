import { clampBorderRadius } from "@/lib/cards/style";
import { colorPresets } from "@/lib/cards/colour-presets";
import { isValidHexColor } from "@/lib/color/convert";
import { validateColorValue } from "@/lib/color/gradients";
import { StoredCardConfig, CardsRecord, UserRecord } from "@/lib/types/records";
import { ColorValue } from "@/lib/types/card";
import { CardDataError, getFavoritesForCardType } from "./validation";
import { createLogger } from "@/lib/log";

const log = createLogger("Card Data");

/**
 * Parameters that decide whether a card URL carries enough configuration to
 * render without reading the stored card record.
 * @source
 */
export interface CardConfigSourceParams {
  colorPresetParam: string | null;
  titleColorParam?: string | null;
  backgroundColorParam?: string | null;
  textColorParam?: string | null;
  circleColorParam?: string | null;
  borderColorParam?: string | null;
  borderRadiusParam?: string | null;
  showFavoritesParam?: string | null;
  statusColorsParam?: string | null;
  piePercentagesParam?: string | null;
  baseCardType?: string;
  variationParam?: string | null;
  gridColsParam?: string | null;
  gridRowsParam?: string | null;
}

/** Where a card request gets its rendering configuration. @source */
export type CardConfigSource = "url" | "db";

/** Why a card request cannot be rendered from URL parameters alone. @source */
export type CardConfigReason =
  | "custom_preset"
  | "missing_colors"
  | "missing_show_favorites"
  | "missing_status_colors"
  | "missing_pie_percentages"
  | "missing_grid_dims";

/** Configuration source for a card request, with the first missing group. @source */
export interface CardConfigClassification {
  source: CardConfigSource;
  reason?: CardConfigReason;
}

/**
 * Classifies whether a card request can be rendered from URL parameters or
 * needs the stored card configuration, and reports the first missing group.
 *
 * Color resolution is satisfied when either a named preset (non-custom) is
 * present in the URL, or every individual color param is provided. For
 * presentation flags stored in the DB, the URL must specify the override
 * explicitly; an absent param means the stored value applies.
 *
 * @source
 */
export function classifyCardConfigSource(
  params: CardConfigSourceParams,
): CardConfigClassification {
  if (params.colorPresetParam === "custom") {
    return { source: "db", reason: "custom_preset" };
  }

  const hasIndividualColors =
    !!params.titleColorParam &&
    !!params.backgroundColorParam &&
    !!params.textColorParam &&
    !!params.circleColorParam;

  const hasNamedPreset = !!params.colorPresetParam;

  if (!hasNamedPreset && !hasIndividualColors) {
    return { source: "db", reason: "missing_colors" };
  }

  // Only check flags relevant to the base card type / variation.
  const baseType = params.baseCardType ?? "";
  const variation = params.variationParam ?? undefined;

  // Favorites flag is relevant only for certain card types
  const favoritesRelevant = [
    "animeVoiceActors",
    "animeStudios",
    "animeStaff",
    "mangaStaff",
  ].includes(baseType);
  if (favoritesRelevant && params.showFavoritesParam == null) {
    return { source: "db", reason: "missing_show_favorites" };
  }

  // Status color preference is only meaningful for status distribution cards
  const statusRelevant = [
    "animeStatusDistribution",
    "mangaStatusDistribution",
  ].includes(baseType);
  if (statusRelevant && params.statusColorsParam == null) {
    return { source: "db", reason: "missing_status_colors" };
  }

  // Pie-like chart percentages only matter in pie/donut variations
  const pieRelevant = variation === "pie" || variation === "donut";
  if (pieRelevant && params.piePercentagesParam == null) {
    return { source: "db", reason: "missing_pie_percentages" };
  }

  // Favorites grid layout is only meaningful for the favoritesGrid card.
  if (
    baseType === "favoritesGrid" &&
    (params.gridColsParam == null || params.gridRowsParam == null)
  ) {
    return { source: "db", reason: "missing_grid_dims" };
  }

  // The URL includes enough params to build a complete card configuration
  // without needing the database.
  return { source: "url" };
}

/**
 * Determines if we need to fetch card config from DB or can build from URL params.
 * Custom presets and missing settings require the stored config.
 * @source
 */
export function needsCardConfigFromDb(params: CardConfigSourceParams): boolean {
  return classifyCardConfigSource(params).source === "db";
}

/**
 * Converts a color value to string format for config storage.
 * @source
 */
function colorToString(color: ColorValue): string {
  return typeof color === "string" ? color : JSON.stringify(color);
}

/**
 * Applies preset colors to a card config.
 * @source
 */
function applyPresetColorsToConfig(
  config: StoredCardConfig,
  presetColors: ColorValue[],
): void {
  config.titleColor = colorToString(presetColors[0]);
  config.backgroundColor = colorToString(presetColors[1]);
  config.textColor = colorToString(presetColors[2]);
  config.circleColor = colorToString(presetColors[3]);
}

/**
 * True when a query value is a colour the renderer can write into SVG safely.
 *
 * A colour ends up in a `<style>` block or an attribute, so only the two forms
 * this API produces are accepted: a hex colour, or a gradient stored as JSON.
 *
 * @param value - Raw query string value.
 * @returns True for a hex colour or a JSON gradient.
 * @source
 */
function isColorParamValue(value: string): boolean {
  if (isValidHexColor(value)) return true;
  if (!value.startsWith("{")) return false;
  try {
    return validateColorValue(JSON.parse(value));
  } catch {
    return false;
  }
}

/**
 * Reads a colour query parameter, dropping a value that is not a colour.
 *
 * The README promises that a value which is not a colour is ignored, and
 * ignoring it keeps the card renderable with the preset or default palette.
 * The rejected value is left out of the warning because the caller controls
 * it and it can carry newlines.
 *
 * @param value - Raw query string value.
 * @param field - Parameter name used in the warning.
 * @returns The value when it is a colour, otherwise null.
 * @source
 */
function readColorParam(
  value: string | null | undefined,
  field: string,
): string | null {
  if (!value) return null;
  if (isColorParamValue(value)) return value;
  log.warn(`Ignoring ${field}: not a hex colour or gradient`);
  return null;
}

/**
 * Applies individual URL color params to config.
 * @source
 */
function applyUrlColorParams(
  config: StoredCardConfig,
  params: {
    titleColorParam?: string | null;
    backgroundColorParam?: string | null;
    textColorParam?: string | null;
    circleColorParam?: string | null;
  },
): void {
  const titleColor = readColorParam(params.titleColorParam, "titleColor");
  if (titleColor) config.titleColor = titleColor;

  const backgroundColor = readColorParam(
    params.backgroundColorParam,
    "backgroundColor",
  );
  if (backgroundColor) config.backgroundColor = backgroundColor;

  const textColor = readColorParam(params.textColorParam, "textColor");
  if (textColor) config.textColor = textColor;

  const circleColor = readColorParam(params.circleColorParam, "circleColor");
  if (circleColor) config.circleColor = circleColor;
}

/**
 * Type used by applyColorOverrides to represent URL color overrides.
 * Exported so other modules can adopt the same contract when building
 * card URLs or interpreting query parameters.
 */
export type ColorOverrideParams = {
  colorPresetParam?: string | null;
  titleColorParam?: string | null;
  backgroundColorParam?: string | null;
  textColorParam?: string | null;
  circleColorParam?: string | null;
};

/**
 * Compute the effective preset name given an optional URL param and a stored
 * config. URL param has precedence over stored preset.
 */
export function resolveEffectiveColorPreset(
  colorPresetParam?: string | null,
  storedColorPreset?: string | undefined,
): string | undefined {
  return colorPresetParam ?? storedColorPreset ?? undefined;
}

/**
 * Returns true when an effective preset indicates that the server should not
 * apply any URL color overrides - this is used for "custom" preset behavior.
 */
export function isCustomPreset(effectivePreset?: string | undefined): boolean {
  return effectivePreset === "custom";
}

/**
 * Applies color parameters from URL to the card config.
 *
 * Color resolution priority (server-side):
 *  1. If the URL `colorPreset` equals "custom", the server uses database
 *     stored colors (this supports gradients and explicitly ignores any
 *     individual URL color params).
 *  2. Otherwise, if a named `colorPreset` is present in the URL, apply the
 *     named preset colors.
 *  3. If there's no URL preset but the stored config includes a `colorPreset`,
 *     apply that stored preset.
 *  4. After applying a preset (URL or DB), any individual URL color params
 *     (titleColor, backgroundColor, textColor, circleColor) override the
 *     corresponding preset colors.
 *  5. If none of the above apply, colors persist from the stored DB values.
 *
 * @source
 */
function applyColorOverrides(
  config: StoredCardConfig,
  params: ColorOverrideParams,
): void {
  // Determine which preset to use (URL takes precedence over stored)
  const effectivePreset = resolveEffectiveColorPreset(
    params.colorPresetParam,
    config.colorPreset,
  );

  // If colorPreset is "custom", keep database colors (supports gradients)
  if (isCustomPreset(effectivePreset)) {
    return;
  }

  // If a named preset is provided (from URL or database), look up and apply preset colors
  if (effectivePreset) {
    const presetColors = getPresetColors(effectivePreset);
    if (presetColors) {
      applyPresetColorsToConfig(config, presetColors);
      // After applying preset, check if any individual color params override
      applyUrlColorParams(config, params);
      return;
    }
    log.warn(`Unknown color preset: ${effectivePreset}`);
  }

  // Apply URL color params if provided (these override database values)
  applyUrlColorParams(config, params);
}

/**
 * Look up preset colors by name.
 * @returns Array of [titleColor, backgroundColor, textColor, circleColor] or null if not found.
 * @source
 */
function getPresetColors(presetName: string): ColorValue[] | null {
  const preset = colorPresets[presetName];
  if (!preset || !Array.isArray(preset.colors) || preset.colors.length < 4) {
    return null;
  }
  // Return all 4 colors (may include gradient objects)
  return preset.colors.slice(0, 4);
}

/**
 * Applies border parameters from URL to the card config.
 * @source
 */
function applyBorderOverrides(
  config: StoredCardConfig,
  params: {
    borderColorParam?: string | null;
    borderRadiusParam?: string | null;
  },
): void {
  if (
    params.borderColorParam !== null &&
    params.borderColorParam !== undefined
  ) {
    config.borderColor =
      readColorParam(params.borderColorParam, "borderColor") ?? undefined;
  }
  if (
    params.borderRadiusParam !== null &&
    params.borderRadiusParam !== undefined
  ) {
    const parsedRadius = Number.parseInt(params.borderRadiusParam);
    if (!Number.isNaN(parsedRadius)) {
      config.borderRadius = clampBorderRadius(parsedRadius);
    }
  }
}

/**
 * Clamp a favorites grid dimension extracted from URL params to a value between 1 and 5.
 * Returns the provided fallback when parsing fails or the value is absent.
 */
function clampGridDim(
  raw: string | null | undefined,
  fallback: number,
): number {
  if (raw === null || raw === undefined) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(1, Math.min(5, parsed));
}

/**
 * Applies boolean-style overrides (true/false flags) present in URL params
 * to the StoredCardConfig instance during build-from-params flow.
 */
function applyBooleanOverridesForBuild(
  config: StoredCardConfig,
  params: {
    baseCardType: string;
    variationParam: string | null;
    showFavoritesParam: string | null;
    statusColorsParam: string | null;
    piePercentagesParam: string | null;
  },
): void {
  if (params.showFavoritesParam === "true") config.showFavorites = true;
  if (params.showFavoritesParam === "false") config.showFavorites = false;

  const statusRelevant = [
    "animeStatusDistribution",
    "mangaStatusDistribution",
  ].includes(params.baseCardType);
  if (statusRelevant) {
    if (params.statusColorsParam === "true") {
      config.useStatusColors = true;
    } else if (params.statusColorsParam === "false") {
      config.useStatusColors = false;
    } else {
      config.useStatusColors ??= false;
    }
  }

  if (
    params.piePercentagesParam === "true" &&
    (config.variation === "pie" || config.variation === "donut")
  ) {
    config.showPiePercentages = true;
  }
  if (
    params.piePercentagesParam === "false" &&
    (config.variation === "pie" || config.variation === "donut")
  ) {
    config.showPiePercentages = false;
  }
}

/**
 * Builds a card config directly from URL params without needing DB lookup.
 * Used when all required params are in the URL.
 * @source
 */
export function buildCardConfigFromParams(params: {
  cardType: string;
  baseCardType: string;
  variationParam: string | null;
  showFavoritesParam: string | null;
  statusColorsParam: string | null;
  piePercentagesParam: string | null;
  gridColsParam?: string | null;
  gridRowsParam?: string | null;
  colorPresetParam?: string | null;
  titleColorParam?: string | null;
  backgroundColorParam?: string | null;
  textColorParam?: string | null;
  circleColorParam?: string | null;
  borderColorParam?: string | null;
  borderRadiusParam?: string | null;
}): StoredCardConfig {
  const config: StoredCardConfig = {
    cardName: params.cardType,
    variation: params.variationParam || "default",
    colorPreset: params.colorPresetParam || undefined,
  };

  // Apply preset colors if a named preset is provided
  if (params.colorPresetParam && params.colorPresetParam !== "custom") {
    const presetColors = getPresetColors(params.colorPresetParam);
    if (presetColors) {
      applyPresetColorsToConfig(config, presetColors);
    }
  }

  // Apply individual color params (these override preset colors)
  applyUrlColorParams(config, params);

  // Apply border params
  applyBorderOverrides(config, params);

  // Favorites grid layout params (only meaningful for favoritesGrid)
  if (params.baseCardType === "favoritesGrid") {
    config.gridCols = clampGridDim(params.gridColsParam, 3);
    config.gridRows = clampGridDim(params.gridRowsParam, 3);
  }

  // Apply boolean flags using a utility function to reduce cognitive
  applyBooleanOverridesForBuild(config, params);

  return config;
}

/**
 * Resolves and applies runtime overrides to a stored card configuration for rendering.
 * Purpose: select the correct card configuration, apply variation param, and optionally include favourites and status/pie display options.
 *
 * Color handling priority:
 * 1. If colorPreset is "custom", always load colors from database
 * 2. If individual color params are provided in URL, use those
 * 3. Otherwise, fall back to stored card configuration in database
 *
 * @param cardDoc - The CardsRecord containing saved card configurations for the user.
 * @param params - Request parameters controlling cardType, variation and boolean-like UI overrides.
 * @param userDoc - The normalized user record used to resolve favourites when requested.
 * @returns The processed StoredCardConfig, the effective variation name, and the favourites list used by the template.
 * @throws {CardDataError} When no configuration for the requested cardType exists.
 * @source
 */
export function processCardConfig(
  cardDoc: CardsRecord,
  params: {
    cardType: string;
    numericUserId: number;
    baseCardType: string;
    variationParam: string | null;
    showFavoritesParam: string | null;
    statusColorsParam: string | null;
    piePercentagesParam: string | null;
    gridColsParam?: string | null;
    gridRowsParam?: string | null;
    colorPresetParam?: string | null;
    titleColorParam?: string | null;
    backgroundColorParam?: string | null;
    textColorParam?: string | null;
    circleColorParam?: string | null;
    borderColorParam?: string | null;
    borderRadiusParam?: string | null;
  },
  userDoc: UserRecord,
): {
  cardConfig: StoredCardConfig;
  effectiveVariation: string;
  favorites: string[];
} {
  const { cardType, baseCardType } = params;

  const cardConfig = cardDoc.cards.find(
    (c: StoredCardConfig) => c.cardName === cardType,
  );
  if (!cardConfig) {
    throw new CardDataError(
      "Not Found: Card config not found. Try to regenerate the card.",
      404,
    );
  }

  const effectiveCardConfig: StoredCardConfig = {
    ...cardConfig,
  } as StoredCardConfig;
  const effectiveVariation =
    params.variationParam || effectiveCardConfig.variation || "default";

  applyColorOverrides(effectiveCardConfig, params);
  applyBorderOverrides(effectiveCardConfig, params);

  // Favorites grid layout params (only meaningful for favoritesGrid)
  if (params.baseCardType === "favoritesGrid") {
    effectiveCardConfig.gridCols = clampGridDim(params.gridColsParam, 3);
    effectiveCardConfig.gridRows = clampGridDim(params.gridRowsParam, 3);
  }

  // Apply boolean-like overrides and compute favorites list
  const favorites = applyBooleanOverridesForProcess(
    effectiveCardConfig,
    params,
    baseCardType,
    effectiveVariation,
    userDoc,
  );

  return { cardConfig: effectiveCardConfig, effectiveVariation, favorites };
}

/**
 * Applies boolean-style overrides and computes the favorites list for
 * the processing of an existing card config fetched from DB.
 *
 * Returns the computed favorites array.
 */
function applyBooleanOverridesForProcess(
  effectiveCardConfig: StoredCardConfig,
  params: {
    showFavoritesParam: string | null;
    statusColorsParam: string | null;
    piePercentagesParam: string | null;
  },
  baseCardType: string,
  effectiveVariation: string,
  userDoc: UserRecord,
): string[] {
  if (params.showFavoritesParam === "false") {
    effectiveCardConfig.showFavorites = false;
  }

  let favorites: string[] = [];
  const useFavorites =
    params.showFavoritesParam === null
      ? !!effectiveCardConfig.showFavorites
      : params.showFavoritesParam === "true";

  const favoritesRelevant = [
    "animeVoiceActors",
    "animeStudios",
    "animeStaff",
    "mangaStaff",
  ].includes(baseCardType);
  if (useFavorites && favoritesRelevant) {
    favorites = computeFavoritesList(userDoc, baseCardType);
  }

  const statusRelevant = [
    "animeStatusDistribution",
    "mangaStatusDistribution",
  ].includes(baseCardType);
  if (statusRelevant) {
    if (params.statusColorsParam === "true") {
      effectiveCardConfig.useStatusColors = true;
    } else if (params.statusColorsParam === "false") {
      effectiveCardConfig.useStatusColors = false;
    }
    effectiveCardConfig.useStatusColors ??= false;
  }

  applyPiePercentFlag(effectiveCardConfig, params, effectiveVariation);

  applyDefaultShowFavoritesFlag(effectiveCardConfig, favoritesRelevant);

  return favorites;
}

function computeFavoritesList(userDoc: UserRecord, baseCardType: string) {
  const favourites = userDoc?.stats?.User?.favourites ?? {};
  return getFavoritesForCardType(favourites, baseCardType);
}

function applyPiePercentFlag(
  effectiveCardConfig: StoredCardConfig,
  params: { piePercentagesParam: string | null },
  effectiveVariation: string,
): void {
  if (effectiveVariation !== "pie" && effectiveVariation !== "donut") return;
  if (params.piePercentagesParam === "true") {
    effectiveCardConfig.showPiePercentages = true;
  } else if (params.piePercentagesParam === "false") {
    effectiveCardConfig.showPiePercentages = false;
  }
  effectiveCardConfig.showPiePercentages ??= false;
}

function applyDefaultShowFavoritesFlag(
  effectiveCardConfig: StoredCardConfig,
  favoritesRelevant: boolean,
): void {
  if (!favoritesRelevant) return;
  effectiveCardConfig.showFavorites ??= false;
}
