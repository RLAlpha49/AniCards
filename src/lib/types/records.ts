/** Genre bucket in anime statistics with a count of items. @source */
interface AnimeStatGenre {
  genre: string;
  count: number;
}

/** Tag bucket in anime statistics with a referenced tag name and count. @source */
interface AnimeStatTag {
  tag: { name: string; category?: string };
  count: number;
}

/** Voice actor bucket in anime statistics containing a full name and count. @source */
export interface AnimeStatVoiceActor {
  voiceActor: { name: { full: string } };
  count: number;
}

/** Studio bucket in anime statistics containing a studio name and count. @source */
export interface AnimeStatStudio {
  studio: { name: string };
  count: number;
}

/** Staff bucket in anime statistics containing staff full name and count. @source */
export interface AnimeStatStaff {
  staff: { name: { full: string } };
  count: number;
}

/**
 * Aggregated anime statistics as stored in Redis.
 *
 * This is the stored view: normalized camelCase buckets (`voiceActors`,
 * `statuses[].count`). The template view of the same data is
 * `TemplateAnimeStats` in `lib/types/card.ts`. The two are not
 * interchangeable.
 * @source
 */
export interface StoredAnimeStats {
  count: number;
  episodesWatched: number;
  minutesWatched: number;
  meanScore: number;
  standardDeviation: number;
  genres: AnimeStatGenre[];
  tags: AnimeStatTag[];
  voiceActors: AnimeStatVoiceActor[];
  studios: AnimeStatStudio[];
  staff: AnimeStatStaff[];
  statuses?: { status: string; count: number }[];
  formats?: { format: string; count: number }[];
  scores?: { score: number; count: number }[];
  releaseYears?: { releaseYear: number; count: number }[];
  countries?: { country: string; count: number }[];
  startYears?: { startYear: number; count: number }[];
  lengths?: { length: string; count: number }[];
}

/** Genre bucket in manga statistics with a count of items. @source */
interface MangaStatGenre {
  genre: string;
  count: number;
}

/** Tag bucket in manga statistics with a referenced tag name and count. @source */
interface MangaStatTag {
  tag: { name: string; category?: string };
  count: number;
}

/** Staff bucket in manga statistics containing staff full name and count. @source */
export interface MangaStatStaff {
  staff: { name: { full: string } };
  count: number;
}

/**
 * Aggregated manga statistics as stored in Redis.
 *
 * This is the stored view: normalized camelCase buckets. The template view of
 * the same data is `TemplateMangaStats` in `lib/types/card.ts`. The two are
 * not interchangeable.
 * @source
 */
export interface StoredMangaStats {
  count: number;
  chaptersRead: number;
  volumesRead: number;
  meanScore: number;
  standardDeviation: number;
  genres: MangaStatGenre[];
  tags: MangaStatTag[];
  staff: MangaStatStaff[];
  statuses?: { status: string; count: number }[];
  formats?: { format: string; count: number }[];
  scores?: { score: number; count: number }[];
  releaseYears?: { releaseYear: number; count: number }[];
  countries?: { country: string; count: number }[];
  startYears?: { startYear: number; count: number }[];
  lengths?: { length: string; count: number }[];
}

/** Container that groups anime and manga statistics for a user. @source */
export interface UserStatistics {
  anime: StoredAnimeStats;
  manga: StoredMangaStats;
}

/** Title structure for anime/manga with multiple language options. @source */
interface MediaTitle {
  english?: string;
  romaji?: string;
  native?: string;
}

/** Cover image structure for anime/manga with size variants and color. @source */
interface MediaCoverImage {
  large?: string;
  medium?: string;
  color?: string;
}

/** A favorite anime node with title and cover. @source */
interface FavoriteAnimeNode {
  id: number;
  title: MediaTitle;
  coverImage: MediaCoverImage;
}

/** A favorite manga node with title and cover. @source */
interface FavoriteMangaNode {
  id: number;
  title: MediaTitle;
  coverImage: MediaCoverImage;
}

/** Character image structure with size variants. @source */
interface CharacterImage {
  large?: string;
  medium?: string;
}

/** A favorite character node with name and image. @source */
interface FavoriteCharacterNode {
  id: number;
  name: {
    full: string;
    native?: string;
  };
  image: CharacterImage;
}

/** Staff image structure with size variants. @source */
interface StaffImage {
  large?: string;
  medium?: string;
}

/** A favorite staff node with name and image. @source */
interface FavoriteStaffNode {
  id: number;
  name: {
    full: string;
    native?: string;
  };
  image: StaffImage;
}

/** A favorite studio node with name. @source */
interface FavoriteStudioNode {
  id: number;
  name: string;
}

/** Favourites container with anime, manga, characters, staff, and studios. @source */
export interface UserFavourites {
  anime?: {
    nodes: FavoriteAnimeNode[];
    pageInfo?: PageInfo;
  };
  manga?: {
    nodes: FavoriteMangaNode[];
    pageInfo?: PageInfo;
  };
  characters?: {
    nodes: FavoriteCharacterNode[];
    pageInfo?: PageInfo;
  };
  staff: {
    nodes: FavoriteStaffNode[];
    pageInfo?: PageInfo;
  };
  studios: {
    nodes: FavoriteStudioNode[];
    pageInfo?: PageInfo;
  };
}

/** User avatar structure with size variants. @source */
export interface UserAvatar {
  large?: string;
  medium?: string;
}

/** User section returned by AniList GraphQL for a User entry. @source */
export interface UserSection {
  stats: ActivityStats | Record<string, unknown>;
  favourites: UserFavourites;
  statistics: UserStatistics;
  name?: string;
  avatar?: UserAvatar;
  bannerImage?: string;
  createdAt?: number;
}

/** A single activity history item with a date (epoch seconds) and numeric amount. @source */
export interface ActivityHistoryItem {
  date: number;
  amount: number;
}

/** Activity statistics container used for charting and summaries. @source */
interface ActivityStats {
  activityHistory: ActivityHistoryItem[];
  [key: string]: unknown;
}

/** Pagination information used in AniList Page objects. @source */
interface PageInfo {
  total: number;
}

/** Structure representing follower page counts and follower IDs. @source */
export interface FollowersPage {
  pageInfo: PageInfo;
  followers: { id: number }[];
}

/** Structure representing following page counts and following IDs. @source */
export interface FollowingPage {
  pageInfo: PageInfo;
  following: { id: number }[];
}

/** Structure representing threads page counts and thread IDs. @source */
export interface ThreadsPage {
  pageInfo: PageInfo;
  threads: { id: number }[];
}

/** Structure representing thread comment page counts and IDs. @source */
export interface ThreadCommentsPage {
  pageInfo: PageInfo;
  threadComments: { id: number }[];
}

/** Structure representing reviews page counts and IDs. @source */
export interface ReviewsPage {
  pageInfo: PageInfo;
  reviews: { id: number }[];
}

/** A detailed review entry with score, ratings, and media info. @source */
export interface ReviewEntry {
  id: number;
  score: number;
  rating: number;
  ratingAmount: number;
  summary?: string;
  createdAt?: number;
  media: {
    id: number;
    title: {
      romaji?: string;
    };
    type?: string;
    genres?: string[];
  };
}

/** Page container for detailed user reviews. @source */
export interface UserReviewsPage {
  reviews: ReviewEntry[];
}

/** A recommendation entry with ratings and media pairs. @source */
export interface RecommendationEntry {
  id: number;
  rating: number;
  media: {
    id: number;
    title: {
      romaji?: string;
    };
  };
  mediaRecommendation: {
    id: number;
    title: {
      romaji?: string;
    };
  };
}

/** Page container for user recommendations. @source */
export interface UserRecommendationsPage {
  recommendations: RecommendationEntry[];
}

/** A media list entry for anime or manga with progress, score, and repeat data. @source */
export interface MediaListEntry {
  id: number;
  score?: number;
  progress?: number;
  repeat?: number;
  media: {
    id: number;
    title: MediaTitle;
    coverImage?: MediaCoverImage;
    episodes?: number;
    chapters?: number;
    volumes?: number;
    averageScore?: number;
    format?: string;
    source?: string;
    season?: string;
    seasonYear?: number;
    genres?: string[];
    studios?: {
      nodes: { id: number; name: string }[];
    };
  };
}

/** A list within MediaListCollection containing entries grouped by status. @source */
interface MediaListGroup {
  name?: string;
  status?: string | null;
  entries: MediaListEntry[];
}

/** MediaListCollection response containing grouped lists of media entries. @source */
export interface MediaListCollection {
  lists: MediaListGroup[];
  count?: number;
  totalRepeat?: number;
}

/** Combined user stats and page containers returned by AniList endpoints. @source */
export interface UserStatsData {
  User: UserSection;
  followersPage: FollowersPage;
  followingPage: FollowingPage;
  threadsPage: ThreadsPage;
  threadCommentsPage: ThreadCommentsPage;
  reviewsPage: ReviewsPage;
  userReviews?: UserReviewsPage;
  userRecommendations?: UserRecommendationsPage;
  animeListsByScore?: MediaListCollection;
  animeListsByUpdatedTime?: MediaListCollection;
  animeListsByRepeat?: MediaListCollection;
  mangaListsByScore?: MediaListCollection;
  mangaListsByUpdatedTime?: MediaListCollection;
  mangaListsByRepeat?: MediaListCollection;
  animePlanning?: MediaListCollection;
  mangaPlanning?: MediaListCollection;
  animeCurrent?: MediaListCollection;
  mangaCurrent?: MediaListCollection;
  animeRewatched?: MediaListCollection;
  mangaReread?: MediaListCollection;
  animeCompleted?: MediaListCollection;
  mangaCompleted?: MediaListCollection;
  animeDropped?: MediaListCollection;
  mangaDropped?: MediaListCollection;
}

/** Stored bucket counts for the Source Material Distribution card. @source */
export interface SourceMaterialDistributionTotalsEntry {
  source: string;
  count: number;
}

/** Stored bucket counts for the Anime Seasonal Preference card. @source */
export interface SeasonalPreferenceTotalsEntry {
  season: string;
  count: number;
}

/**
 * Stored co-occurrence totals for the Anime Genre Synergy card.
 * Each entry represents an unordered pair of genres and the number of titles
 * in which they co-occur.
 * @source
 */
export interface AnimeGenreSynergyTotalsEntry {
  a: string;
  b: string;
  count: number;
}

/**
 * Stored co-occurrence totals for the Studio Collaboration card.
 * Each entry represents an unordered pair of studios and the number of titles
 * in which they co-occur (co-productions).
 * @source
 */
export interface StudioCollaborationTotalsEntry {
  a: string;
  b: string;
  count: number;
}

/**
 * Aggregates / precomputed totals stored separately from main `meta`.
 */
export interface UserAggregates {
  animeSourceMaterialDistributionTotals?: SourceMaterialDistributionTotalsEntry[];
  animeSeasonalPreferenceTotals?: SeasonalPreferenceTotalsEntry[];
  animeGenreSynergyTotals?: AnimeGenreSynergyTotalsEntry[];
  studioCollaborationTotals?: StudioCollaborationTotalsEntry[];
}

/** Redis user record shape used for persisting user data and stats. @source */
export interface UserRecord {
  userId: string;
  username?: string;
  stats: UserStatsData;
  animeSourceMaterialDistributionTotals?: SourceMaterialDistributionTotalsEntry[];
  animeSeasonalPreferenceTotals?: SeasonalPreferenceTotalsEntry[];
  animeGenreSynergyTotals?: AnimeGenreSynergyTotalsEntry[];
  studioCollaborationTotals?: StudioCollaborationTotalsEntry[];
  aggregates?: UserAggregates;
  statistics?: UserSection["statistics"];
  favourites?: UserSection["favourites"];
  pages?: {
    followersPage?: FollowersPage;
    followingPage?: FollowingPage;
    threadsPage?: ThreadsPage;
    threadCommentsPage?: ThreadCommentsPage;
    reviewsPage?: ReviewsPage;
  };
  /** Legacy input field. User storage and API responses omit it. */
  ip?: string;
  createdAt: string;
  /**
   * When this record was last written.
   *
   * This is the refresh queue's score, not a content version: it advances on
   * every scheduled refresh so a user that never changes still rotates to the
   * back of the queue. Do not use it to decide whether a rendered card is out
   * of date; use {@link dataUpdatedAt}.
   */
  updatedAt: string;
  /**
   * When the stats that cards render from last changed.
   *
   * A scheduled refresh that finds identical stats leaves this alone, so a
   * card URL stays valid and the CDN and browser copies keep serving. A
   * refresh that changes anything a card draws moves it.
   */
  dataUpdatedAt?: string;
}

/**
 * A more specific shape returned by `reconstructUserRecord` which guarantees
 * that convenience fields like `statistics`, `favourites` and page containers
 * are present.
 */
export type ReconstructedUserRecord = UserRecord & {
  statistics: UserSection["statistics"];
  favourites: UserSection["favourites"];
  pages: {
    followersPage: FollowersPage;
    followingPage: FollowingPage;
    threadsPage: ThreadsPage;
    threadCommentsPage: ThreadCommentsPage;
    reviewsPage: ReviewsPage;
  };
};

/** Stored card configuration shape persisted in user-card records. @source */
export interface StoredCardConfig {
  cardName: string;
  variation: string;
  colorPreset?: string;
  titleColor?: string;
  backgroundColor?: string;
  textColor?: string;
  circleColor?: string;
  borderColor?: string;
  borderRadius?: number;
  showFavorites?: boolean;
  useStatusColors?: boolean;
  showPiePercentages?: boolean;
  gridCols?: number;
  gridRows?: number;
}

/** Cards record in storage containing a userId, a list of stored card configs and update timestamp. @source */
export interface CardsRecord {
  userId: number;
  cards: StoredCardConfig[];
  updatedAt: string;
}

/**
 * The parts a stored user record is split into in Redis.
 *
 * Lives here rather than in `lib/server/user-data` so the card registry can
 * describe which parts a card needs without importing a server module.
 * @source
 */
export type UserDataPart =
  | "meta"
  | "activity"
  | "favourites"
  | "statistics"
  | "pages"
  | "planning"
  | "current"
  | "rewatched"
  | "completed"
  | "aggregates";
