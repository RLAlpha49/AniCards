/**
 * Card style resolution: the default palette, border radius, and the stored to
 * template config conversion.
 * @source
 */
import type { ColorValue, TemplateCardConfig } from "@/lib/types/card";
import type { StoredCardConfig } from "@/lib/types/records";
import { isColorLiteral } from "@/lib/color/gradients";
import { createLogger } from "@/lib/log";

const log = createLogger("Card Style");

export const DEFAULT_CARD_BORDER_RADIUS = 8;

const BORDER_RADIUS_MIN = 0;

const BORDER_RADIUS_MAX = 100;

const DEFAULT_TITLE_COLOR = "#fe428e";

const DEFAULT_BACKGROUND_COLOR = "#141321";

const DEFAULT_TEXT_COLOR = "#a9fef7";

const DEFAULT_CIRCLE_COLOR = "#fe428e";

const _borderRadiusPromiseCache = new Map<string, Promise<number | null>>();

type GlobalWithCache = typeof globalThis & {
  __ANICARDS__borderRadiusCache?: Map<string, Promise<number | null>>;
};

/**
 * Clamp a numeric border radius value to the allowed range and normalize precision.
 * @param value - The radius value to clamp.
 * @returns A number between the min and max border radius bounds, rounded to one decimal place.
 */
export function clampBorderRadius(value: number) {
  const safeValue = Number.isFinite(value) ? value : DEFAULT_CARD_BORDER_RADIUS;
  const clamped = Math.max(
    BORDER_RADIUS_MIN,
    Math.min(BORDER_RADIUS_MAX, safeValue),
  );
  return Math.round(clamped * 10) / 10;
}

/**
 * Validates that the provided value is a finite number within the allowed border radius range.
 * @param value - The value to validate.
 * @returns True when the value is numeric and between the configured bounds.
 */
export function validateBorderRadius(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= BORDER_RADIUS_MIN &&
    value <= BORDER_RADIUS_MAX
  );
}

/**
 * Determines the corner radius for the card background rectangle.
 * Custom radius is honored only when a border color is defined.
 * @param borderColor - Configured border color (falsy when a border is not rendered).
 * @param borderRadius - Configured border radius value.
 * @param defaultRadius - Radius to use when no custom radius is provided (defaults to DEFAULT_CARD_BORDER_RADIUS).
 * @returns A number between the min and max border radius bounds.
 * @source
 */
export function getCardBorderRadius(
  borderRadius: number | undefined,
  defaultRadius = DEFAULT_CARD_BORDER_RADIUS,
) {
  if (typeof borderRadius === "number") {
    return clampBorderRadius(borderRadius);
  }
  return defaultRadius;
}

/**
 * Returns a colour value when it is a colour, otherwise undefined.
 *
 * Stored records are not trusted: a value can reach the store by a path that
 * skips the write-time validation, or predate it. Since every colour is
 * written into an SVG style block or attribute, a value that is not a colour
 * is dropped here rather than rendered as markup.
 *
 * @param value - Colour value read from a stored or template config.
 * @param field - Field name used in the warning.
 * @returns The value when it is a colour, otherwise undefined.
 * @source
 */
function readColor(
  value: ColorValue | undefined,
  field: string,
): ColorValue | undefined {
  if (value === undefined || value === null) return undefined;
  if (isColorLiteral(value)) return value;
  log.warn(`Ignoring ${field}: not a hex colour or gradient`);
  return undefined;
}

/**
 * Extracts the style subset from a stored or template card config so templates
 * receive only the style values they need. Provides default colors when undefined.
 * @source
 */
export function extractStyles(
  cardConfig: StoredCardConfig | TemplateCardConfig,
) {
  return {
    titleColor:
      readColor(cardConfig.titleColor, "titleColor") ?? DEFAULT_TITLE_COLOR,
    backgroundColor:
      readColor(cardConfig.backgroundColor, "backgroundColor") ??
      DEFAULT_BACKGROUND_COLOR,
    textColor:
      readColor(cardConfig.textColor, "textColor") ?? DEFAULT_TEXT_COLOR,
    circleColor:
      readColor(cardConfig.circleColor, "circleColor") ?? DEFAULT_CIRCLE_COLOR,
    borderColor: readColor(cardConfig.borderColor, "borderColor"),
    borderRadius: cardConfig.borderRadius,
  };
}
