import { Suspense } from "react";
import { Metadata } from "next";
import {
  generateMetadata as createMetadata,
  seoConfigs,
  SITE_URL,
} from "@/lib/seo";
import { isValidUsername } from "@/lib/usernames";
import { UserPageClient, UserPageState } from "@/components/user";
import { PaperSurface } from "@/components/primitives";

/**
 * Forces Next.js to render this route on each request so user data stays fresh.
 * @source
 */
export const dynamic = "force-dynamic";

/**
 * Builds metadata for the user page from resolved search parameters.
 * @param searchParams - Promise that yields optional AniList query parameters.
 * @returns Metadata tailored to the requested user profile.
 * @source
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    userId?: string;
    username?: string;
    cards?: string;
    showFavorites?: string;
    animeStatusColors?: string;
    mangaStatusColors?: string;
  }>;
}): Promise<Metadata> {
  const { username } = await searchParams;

  /* The search parameter is whatever the visitor typed. A handle the API would
     reject is not a profile, so it must not reach the title, the description,
     or the canonical URL: an unbounded string there makes the tab unreadable
     and is the one place the page echoed the raw value to a crawler. Anything
     that fails the rule falls back to the page's own metadata. */
  if (username && isValidUsername(username)) {
    return createMetadata({
      title: `${username}'s AniList Stat Cards - AniCards`,
      description: `The AniList stat cards saved for ${username}: download the set, copy a card's link, or embed it on a profile.`,
      keywords: [
        `${username} anilist`,
        `${username} stat cards`,
        `${username} anime stats`,
        `${username} manga stats`,
        "anilist profile",
        "anime statistics",
        "manga statistics",
        "stat cards",
      ],
      canonical: `${SITE_URL}/user?username=${encodeURIComponent(username)}`,
    });
  }

  return createMetadata(seoConfigs.user);
}

/**
 * Wraps the client-side user page in a suspense boundary with a reading state.
 *
 * The fallback paints the same paper surface as the page itself, so the
 * background never flashes to a different colour while the record loads.
 * @source
 */
export default function UserPage() {
  return (
    <Suspense
      fallback={
        <PaperSurface>
          <UserPageState state="loading" />
        </PaperSurface>
      }
    >
      <UserPageClient />
    </Suspense>
  );
}
