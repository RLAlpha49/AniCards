import { NextResponse } from "next/server";
import { USER_ID_QUERY, USER_STATS_QUERY } from "@/lib/anilist/queries";
import {
  initializeApiRequest,
  incrementAnalytics,
  buildAnalyticsMetricKey,
  apiJsonHeaders,
  jsonWithCors,
} from "@/lib/api-utils";
import { trackUserActionError } from "@/lib/error-tracking";
import {
  categorizeByStatusCode,
  categorizeError,
  type ErrorCategory,
} from "@/lib/error-messages";
import { createLogger } from "@/lib/log";

const log = createLogger("AniList API");

/**
 * Payload sent to AniList, containing the GraphQL query and optional variables.
 * @source
 */
interface GraphQLRequest {
  query: string;
  variables?: Record<string, unknown>;
}

/**
 * The GraphQL documents this route will forward, compared with whitespace
 * removed because GraphQL treats it as insignificant.
 *
 * The route used to forward any document while attaching `ANILIST_TOKEN`, so
 * a caller could read the token owner's private data with `Viewer` or run a
 * mutation as that account. Both documents the app sends are public reads that
 * need no token, so the route now forwards only these and sends no token at
 * all. A new operation in the app means adding its document here.
 * @source
 */
const ALLOWED_QUERIES = new Set(
  [USER_ID_QUERY, USER_STATS_QUERY].map((query) =>
    query.replaceAll(/\s+/g, ""),
  ),
);

/**
 * Reports whether the request body carries a document the app itself sends.
 * @param query - `query` field from the request body, which may be any JSON value.
 * @returns True when the document matches an allowlisted one.
 * @source
 */
function isAllowedQuery(query: unknown): query is string {
  return (
    typeof query === "string" &&
    ALLOWED_QUERIES.has(query.replaceAll(/\s+/g, ""))
  );
}

/**
 * Details extracted from a GraphQL operation, including an identifying user.
 * @source
 */
interface OperationInfo {
  name: string;
  userIdentifier: string;
}

/**
 * Simulates specific AniList responses when running in development.
 * @param request - Incoming request that can carry the test status header.
 * @returns A crafted NextResponse for the simulated status or null when no simulation applies.
 * @source
 */
function handleTestSimulation(request: Request): NextResponse | null {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  const testHeader = request.headers.get("X-Test-Status");
  if (testHeader === "429") {
    const headers = apiJsonHeaders(request);
    headers["Retry-After"] = "60";
    return NextResponse.json(
      { error: "Rate limited (test simulation)" },
      {
        status: 429,
        headers,
      },
    );
  }

  if (testHeader === "500") {
    return jsonWithCors(
      { error: "Internal server error (test simulation)" },
      request,
      500,
    );
  }

  return null;
}

/**
 * Derives the GraphQL operation name and a related user identifier for analytics.
 * @param requestData - GraphQL payload containing the query and variables.
 * @returns OperationInfo populated with defaults when the query lacks context.
 * @source
 */
function parseOperationInfo(requestData: GraphQLRequest): OperationInfo {
  const { query, variables } = requestData;

  const operationPattern = /(query|mutation)\s+(\w+)/;
  const operationMatch = operationPattern.exec(query);
  const operationName = operationMatch?.[2] || "anonymous_operation";

  let userIdentifier = "not_provided";
  if (operationName === "GetUserId") {
    userIdentifier = variables?.userName
      ? String(variables.userName)
      : "no_username";
  } else if (operationName === "GetUserStats") {
    userIdentifier = variables?.userId ? String(variables.userId) : "no_userid";
  }

  return { name: operationName, userIdentifier };
}

/**
 * Increments the given analytics metric, allowing failures to silently pass.
 * @param metric - Metric name used for analytics tracking.
 * @source
 */
async function trackAnalytics(metric: string): Promise<void> {
  try {
    await incrementAnalytics(metric);
  } catch {
    // Silently fail for analytics
  }
}

/**
 * Partial AniList error payload returned for failed requests.
 * @source
 */
interface ErrorResponse {
  error?: unknown;
  errors?: Array<{ message?: unknown }>;
}

/**
 * Builds an Error that includes HTTP status and retry metadata from AniList.
 * @param response - Fetch response received from AniList.
 * @param errorData - Parsed body containing the error details.
 * @returns An Error describing the failed AniList call.
 * @source
 */
function createApiError(response: Response, errorData: unknown): Error {
  const retryAfter = response.headers.get("retry-after");
  const retryAfterMsg = retryAfter ? ` (Retry-After: ${retryAfter})` : "";

  const errorResponse = errorData as ErrorResponse;
  const graphqlErrorMessages = Array.isArray(errorResponse.errors)
    ? errorResponse.errors
        .map((graphqlError) => graphqlError.message)
        .filter((message): message is string => typeof message === "string")
        .join("; ")
    : "";
  const errorMessage =
    typeof errorResponse.error === "object" && errorResponse.error !== null
      ? JSON.stringify(errorResponse.error)
      : (errorResponse.error as string) ||
        graphqlErrorMessages ||
        `HTTP error! status: ${response.status}`;

  return new Error(
    `HTTP error! status: ${response.status} - ${errorMessage}${retryAfterMsg}`,
  );
}

/**
 * Forwards a GraphQL payload to AniList, including dev-only headers when requested.
 *
 * No authorization header is attached. AniList's rate limit is per address, not
 * per account, so a token bought no extra budget, and forwarding one let any
 * caller act as its owner.
 * @param requestData - The GraphQL query and variables to send.
 * @param request - Original request used to mirror test headers in development.
 * @returns A promise that resolves to AniList's data payload.
 * @throws {Error} When AniList returns an unsuccessful response or errors in payload.
 * @source
 */
async function makeAniListRequest(
  requestData: GraphQLRequest,
  request: Request,
): Promise<unknown> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (process.env.NODE_ENV === "development") {
    headers["X-Test-Status"] = request.headers.get("X-Test-Status") || "";
  }

  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers,
    body: JSON.stringify(requestData),
  });

  const rateLimitLimit = response.headers.get("X-RateLimit-Limit");
  const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
  const rateLimitReset = response.headers.get("X-RateLimit-Reset");
  if (rateLimitLimit || rateLimitRemaining || rateLimitReset) {
    log.log(
      `Rate Limit: ${rateLimitLimit || "?"} Remaining: ${rateLimitRemaining || "?"} Reset: ${rateLimitReset || "?"}`,
    );
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw createApiError(response, errorData);
  }

  const json = await response.json();
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}

/** Status and category an upstream failure is reported with. @source */
type UpstreamFailure = {
  /** Message the response body carries. */
  message: string;
  /** Status the response is sent with. */
  statusCode: number;
  /** Category the failure is tracked under. */
  category: ErrorCategory;
};

/**
 * Reads the status AniList reported and the category it belongs to.
 *
 * A thrown failure carries `status: <code>` when the upstream call failed, and
 * no status when something else broke, which is a server error here.
 *
 * @param error - The value the request threw.
 * @returns The message, status, and category to report.
 * @source
 */
function describeFailure(error: unknown): UpstreamFailure {
  const message = error instanceof Error ? error.message : "Unknown error";
  const statusMatch = /status:\s?(\d+)/.exec(message);
  const statusCode = statusMatch ? Number.parseInt(statusMatch[1], 10) : 500;
  return {
    message,
    statusCode,
    category:
      statusCode === 500
        ? categorizeError(message)
        : categorizeByStatusCode(statusCode),
  };
}

/**
 * Writes the access log line for a completed request.
 *
 * @param operation - Name and caller the AniList operation reports itself as.
 * @param duration - Time the request took, in milliseconds.
 * @source
 */
function logCompletedRequest(operation: OperationInfo, duration: number): void {
  if (duration > 1000) {
    log.warn(`Slow request detected: ${operation.name} took ${duration}ms`);
  }
  log.log(
    `Anilist response: ${operation.name} [200] ${duration}ms | Identifier: ${operation.userIdentifier}`,
  );
  log.log(`Anilist operation ${operation.name} completed successfully.`);
}

/**
 * Proxy endpoint for AniList GraphQL requests that enforces origin guards and analytics.
 * @param request - Incoming POST request from the client.
 * @returns AniList data or an error response mirroring any upstream failure.
 * @source
 */
export async function POST(request: Request) {
  const testResponse = handleTestSimulation(request);
  if (testResponse) {
    return testResponse;
  }
  const init = await initializeApiRequest(
    request,
    "AniList API",
    "anilist_api",
  );
  if (init.errorResponse) return init.errorResponse;

  const { startTime, ip } = init;
  let operationInfo: OperationInfo = {
    name: "unknown",
    userIdentifier: "not_provided",
  };

  try {
    log.log(`Incoming request from IP: ${ip}`);

    const requestData = (await request.json()) as GraphQLRequest;

    if (!isAllowedQuery(requestData?.query)) {
      log.warn("Rejected a GraphQL document that is not in the allowlist.");
      await trackAnalytics(
        buildAnalyticsMetricKey("anilist_api", "failed_requests"),
      );
      return jsonWithCors(
        { error: "Unsupported GraphQL operation" },
        request,
        400,
      );
    }

    operationInfo = parseOperationInfo(requestData);

    log.log(
      `Anilist request: ${operationInfo.name} for ${operationInfo.userIdentifier}`,
    );

    const data = await makeAniListRequest(requestData, request);

    const duration = Date.now() - startTime;
    logCompletedRequest(operationInfo, duration);

    await trackAnalytics(
      buildAnalyticsMetricKey("anilist_api", "successful_requests"),
    );
    return jsonWithCors(data, request);
  } catch (error: unknown) {
    const duration = Date.now() - startTime;
    const {
      message: errorMessage,
      statusCode,
      category,
    } = describeFailure(error);

    log.error(
      `Anilist failed: ${operationInfo.name} [${duration}ms] | Identifier: ${operationInfo.userIdentifier} - ${errorMessage}`,
    );

    if (error instanceof Error && error.stack) {
      log.error(`Stack Trace: ${error.stack}`);
    }

    // Track error with context
    trackUserActionError(
      `anilist_api_${operationInfo.name}`,
      error instanceof Error ? error : new Error(errorMessage),
      category,
      {
        userId: operationInfo.userIdentifier,
        statusCode,
      },
    );

    await trackAnalytics(
      buildAnalyticsMetricKey("anilist_api", "failed_requests"),
    );

    return jsonWithCors(
      { error: errorMessage || "Failed to fetch AniList data" },
      request,
      statusCode,
    );
  }
}

export function OPTIONS(request: Request) {
  const headers = apiJsonHeaders(request);
  return new Response(null, {
    headers: {
      ...headers,
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    },
  });
}
