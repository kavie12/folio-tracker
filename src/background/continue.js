/** "Up next" in the interface: the next episode to watch for each show and the movies that were started, with a link back to them. */
import { getSession, NotSignedInError } from './auth.js';
import { rest } from './folio.js';

/**
 * Saves (or replaces) the episode to continue from for a show, or a movie. One row per title.
 * `manual` marks an entry the user added themselves, which is allowed for shows not tracked in the history.
 */
export async function saveContinue(ref, meta, url, { manual = false } = {}) {
  const session = await getSession();
  if (!session) throw new NotSignedInError();

  await rest('continue_watching?on_conflict=user_id,media_id,media_type', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: {
      user_id: session.user.id,
      media_id: ref.tmdbId,
      media_type: ref.mediaType,
      title: meta.title,
      poster_path: meta.posterPath,
      release_year: meta.releaseYear,
      season: ref.season ?? null, // movies have neither
      episode: ref.episode ?? null,
      url,
      updated_at: new Date().toISOString(),
      ...(manual ? { manual: true } : {}), // left out otherwise, so automatic saves work before the migration is applied
    },
  });
}

const filter = (ref) => `media_id=eq.${ref.tmdbId}&media_type=eq.${ref.mediaType}`;

/** What is currently saved for a show or movie (with its link), or null. */
export async function getContinue(ref) {
  const rows = await rest(`continue_watching?${filter(ref)}&select=season,episode,url&limit=1`);
  return rows[0] ?? null;
}

/** Points the saved episode or movie at a (better) link, for example the real page once the user opens it. */
export async function updateContinueLink(ref, url) {
  const episode = ref.mediaType === 'tv' ? `&season=eq.${ref.season}&episode=eq.${ref.episode}` : '';
  await rest(`continue_watching?${filter(ref)}${episode}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { url, updated_at: new Date().toISOString() },
  });
}

export async function listContinue() {
  const rows = await rest(
    'continue_watching?select=media_id,media_type,title,poster_path,release_year,season,episode,url,updated_at&order=updated_at.desc&limit=50',
  );
  return rows.map((r) => ({
    mediaId: r.media_id,
    mediaType: r.media_type,
    title: r.title,
    posterPath: r.poster_path,
    releaseYear: r.release_year,
    season: r.season,
    episode: r.episode,
    url: r.url,
    updatedAt: r.updated_at,
  }));
}
