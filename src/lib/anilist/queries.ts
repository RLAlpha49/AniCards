/** GraphQL query to resolve a username to an AniList user id. @source */
export const USER_ID_QUERY = `
  query GetUserId($userName: String) {
    User(name: $userName) {
      id
    }
  }
`;

const USER_STATS_USER_FIELDS = `
  User(id: $userId) {
    statistics {
      anime {
        count
        episodesWatched
        minutesWatched
        meanScore
        standardDeviation
        statuses(limit: 10, sort: COUNT_DESC) {
          status
          count
        }
        formats(limit: 10, sort: COUNT_DESC) {
          format
          count
        }
        scores(limit: 10, sort: COUNT_DESC) {
          score
          count
        }
        releaseYears(limit: 25, sort: COUNT_DESC) {
          releaseYear
          count
        }
        countries(limit: 25, sort: COUNT_DESC) {
          country
          count
        }
        genres(limit: 25, sort: COUNT_DESC) {
          genre
          count
        }
        tags(limit: 25, sort: COUNT_DESC) {
          tag {
            name
            category
          }
          count
        }
        startYears(limit: 50, sort: ID_DESC) {
          startYear
          count
        }
        lengths(limit: 25, sort: ID_DESC) {
          length
          count
        }
        voiceActors(limit: 5, sort: COUNT_DESC) {
          voiceActor {
            name {
              full
            }
          }
          count
        }
        studios(limit: 5, sort: COUNT_DESC) {
          studio {
            name
          }
          count
        }
        staff(limit: 5, sort: COUNT_DESC) {
          staff {
            name {
              full
            }
          }
          count
        }
      }
      manga {
        count
        chaptersRead
        volumesRead
        meanScore
        standardDeviation
        statuses(limit: 10, sort: COUNT_DESC) {
          status
          count
        }
        formats(limit: 10, sort: COUNT_DESC) {
          format
          count
        }
        scores(limit: 10, sort: COUNT_DESC) {
          score
          count
        }
        releaseYears(limit: 25, sort: COUNT_DESC) {
          releaseYear
          count
        }
        countries(limit: 25, sort: COUNT_DESC) {
          country
          count
        }
        genres(limit: 25, sort: COUNT_DESC) {
          genre
          count
        }
        tags(limit: 25, sort: COUNT_DESC) {
          tag {
            name
            category
          }
          count
        }
        startYears(limit: 50, sort: ID_DESC) {
          startYear
          count
        }
        lengths(limit: 25, sort: ID_DESC) {
          length
          count
        }
        staff(limit: 5, sort: COUNT_DESC) {
          staff {
            name {
              full
            }
          }
          count
        }
      }
    }
    stats {
      activityHistory {
        date
        amount
      }
    }
    name
    avatar {
      large
      medium
    }
    bannerImage
    createdAt
    favourites {
      anime (page: 1, perPage: 25) {
        nodes {
          id
          title {
            english
            romaji
            native
          }
          coverImage {
            large
            medium
            color
          }
        }
      }
      manga (page: 1, perPage: 25) {
        nodes {
          id
          title {
            english
            romaji
            native
          }
          coverImage {
            large
            medium
            color
          }
        }
      }
      characters (page: 1, perPage: 25) {
        nodes {
          id
          name {
            full
            native
          }
          image {
            large
            medium
          }
        }
      }
      staff (page: 1, perPage: 25) {
        nodes {
          id
          name {
            full
            native
          }
          image {
            large
            medium
          }
        }
      }
      studios (page: 1, perPage: 25) {
        nodes {
          id
          name
        }
      }
    }
  }
`;

const USER_STATS_PAGES = `
  followersPage: Page(perPage: 1) {
    pageInfo {
      total
    }
    followers(userId: $userId) {
      id
    }
  }
  followingPage: Page(perPage: 1) {
    pageInfo {
      total
    }
    following(userId: $userId) {
      id
    }
  }
  threadsPage: Page {
    pageInfo {
      total
    }
    threads(userId: $userId) {
      id
    }
  }
  threadCommentsPage: Page(perPage: 1) {
    pageInfo {
      total
    }
    threadComments(userId: $userId) {
      id
    }
  }
  reviewsPage: Page(perPage: 1) {
    pageInfo {
      total
    }
    reviews(userId: $userId) {
      id
    }
  }
  userReviews: Page(page: 1, perPage: 50) {
    reviews(userId: $userId, sort: CREATED_AT_DESC) {
      id
      score
      rating
      ratingAmount
      summary
      createdAt
      media {
        id
        title {
          romaji
        }
        type
        genres
      }
    }
  }
  userRecommendations: Page(page: 1, perPage: 25) {
    recommendations(userId: $userId, sort: RATING_DESC) {
      id
      rating
      media {
        id
        title {
          romaji
        }
      }
      mediaRecommendation {
        id
        title {
          romaji
        }
      }
    }
  }
`;

/**
 * Entry fields for the score-sorted anime collection.
 *
 * The two keys that read this collection are planning and completed, so this
 * is the union of what their old fields asked for. `studios` carries no
 * `isMain` argument: AniList ignores it on this connection and returns every
 * studio, which is what the old completed field received.
 * @source
 */
const ANIME_SCORE_ENTRY_FIELDS = `
        id
        score
        progress
        media {
          id
          title {
            english
            romaji
            native
          }
          episodes
          averageScore
          format
          source
          season
          seasonYear
          genres
          studios {
            nodes {
              id
              name
            }
          }
        }
`;

/**
 * Entry fields for the update-time-sorted anime collection.
 *
 * The current and dropped keys read it, so the cover art the currently
 * watching card draws is here and nowhere else.
 * @source
 */
const ANIME_UPDATED_ENTRY_FIELDS = `
        id
        score
        progress
        media {
          id
          title {
            english
            romaji
            native
          }
          episodes
          coverImage {
            large
            medium
            color
          }
          format
          source
          season
          seasonYear
          genres
        }
`;

/**
 * Entry fields for the repeat-sorted anime collection.
 * @source
 */
const ANIME_REPEAT_ENTRY_FIELDS = `
        id
        score
        progress
        repeat
        media {
          id
          title {
            english
            romaji
            native
          }
          episodes
          format
        }
`;

/**
 * Entry fields for the score-sorted manga collection.
 * @source
 */
const MANGA_SCORE_ENTRY_FIELDS = `
        id
        score
        progress
        media {
          id
          title {
            english
            romaji
            native
          }
          chapters
          volumes
          averageScore
          format
          genres
        }
`;

/**
 * Entry fields for the update-time-sorted manga collection.
 * @source
 */
const MANGA_UPDATED_ENTRY_FIELDS = `
        id
        score
        progress
        media {
          id
          title {
            english
            romaji
            native
          }
          chapters
          volumes
          coverImage {
            large
            medium
            color
          }
          format
          genres
        }
`;

/**
 * Entry fields for the repeat-sorted manga collection.
 * @source
 */
const MANGA_REPEAT_ENTRY_FIELDS = `
        id
        score
        progress
        repeat
        media {
          id
          title {
            english
            romaji
            native
          }
          chapters
          volumes
          format
        }
`;

/**
 * Builds one media list field.
 *
 * @param alias - Response key the collection is read from.
 * @param type - Media type the collection holds.
 * @param sort - Server order, which decides the order of equal entries.
 * @param entryFields - Selection set for one entry.
 * @returns The GraphQL field.
 * @source
 */
const mediaListCollection = (
  alias: string,
  type: "ANIME" | "MANGA",
  sort: "SCORE_DESC" | "UPDATED_TIME_DESC" | "REPEAT_DESC",
  entryFields: string,
) => `
  ${alias}: MediaListCollection(userId: $userId, type: ${type}, sort: ${sort}) {
    lists {
      status
      entries {
${entryFields}      }
    }
  }
`;

/**
 * Every media list the cards read, as one collection per type and order.
 * @source
 */
const USER_STATS_MEDIA_LISTS = `
${mediaListCollection("animeListsByScore", "ANIME", "SCORE_DESC", ANIME_SCORE_ENTRY_FIELDS)}
${mediaListCollection("animeListsByUpdatedTime", "ANIME", "UPDATED_TIME_DESC", ANIME_UPDATED_ENTRY_FIELDS)}
${mediaListCollection("animeListsByRepeat", "ANIME", "REPEAT_DESC", ANIME_REPEAT_ENTRY_FIELDS)}
${mediaListCollection("mangaListsByScore", "MANGA", "SCORE_DESC", MANGA_SCORE_ENTRY_FIELDS)}
${mediaListCollection("mangaListsByUpdatedTime", "MANGA", "UPDATED_TIME_DESC", MANGA_UPDATED_ENTRY_FIELDS)}
${mediaListCollection("mangaListsByRepeat", "MANGA", "REPEAT_DESC", MANGA_REPEAT_ENTRY_FIELDS)}
`;

/**
 * GraphQL query used to fetch a user's anime and manga statistics, social
 * metrics and related aggregation data required by the card generator.
 * @source
 */
export const USER_STATS_QUERY = `
  query GetUserStats($userId: Int!) {
    ${USER_STATS_USER_FIELDS}
    ${USER_STATS_PAGES}
    ${USER_STATS_MEDIA_LISTS}
  }
`;
