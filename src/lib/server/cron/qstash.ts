import "server-only";

import { Client, type FlowControl } from "@upstash/qstash";

/**
 * Flow control for the per-user refresh messages.
 *
 * AniList charges its rate limit per top-level field of the operation, not
 * per request: one refresh costs fourteen of the thirty credits a minute allows
 * (one `User`, seven `Page` fields, and six media list collections). A
 * message rate is therefore not a credit rate, and a rate near the credit
 * limit puts the cron fourteen times over it.
 *
 * One message every two minutes is seven credits a minute, which leaves the
 * generator its own submit (fifteen credits) room to run. The dispatcher asks
 * for at most five messages every half hour, so this ceiling only binds when
 * retries stack up.
 *
 * `parallelism: 10` is the free plan ceiling. A pay-as-you-go account raises
 * the ceiling, so the value only needs to stay at or below it.
 * @source
 */
export const REFRESH_FLOW_CONTROL = {
  key: "anilist-refresh",
  rate: 1,
  period: "2m",
  parallelism: 10,
} satisfies FlowControl;

/** Delivery attempts QStash makes for one refresh message. @source */
export const REFRESH_MESSAGE_RETRIES = 3;

let client: Client | undefined;

/**
 * Returns the shared QStash client.
 *
 * The client is created on first use so importing a route does not read the
 * environment or open a connection. A missing token fails here rather than
 * producing an unauthorized publish later.
 *
 * @returns The QStash client configured from the environment.
 * @source
 */
export function getQstashClient(): Client {
  if (!client) {
    const token = process.env.QSTASH_TOKEN;
    if (!token) {
      throw new Error("QSTASH_TOKEN is not configured");
    }
    client = new Client({ token });
  }
  return client;
}
