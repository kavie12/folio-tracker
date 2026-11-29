import test from "node:test";
import assert from "node:assert/strict";
import { extract as catflix } from "../src/sites/catflix.js";
import { extract as cinejoy } from "../src/sites/cinejoy.js";

const page = (url, title = "") => ({ url: new URL(url), title });

test("catflix: TV id from the URL, season and episode from the title", () => {
  assert.deepEqual(
    catflix(
      page(
        "https://catflix.mov/media/tmdb-tv-1622-supernatural/6911/162698",
        "Supernatural - S8 - E4",
      ),
    ),
    { mediaType: "tv", tmdbId: 1622, season: 8, episode: 4 },
  );
});

test("catflix: tolerates other title shapes", () => {
  const url = "https://catflix.mov/media/tmdb-tv-1622-supernatural/1/2";
  assert.deepEqual(catflix(page(url, "Supernatural S12E10 | Catflix")), {
    mediaType: "tv",
    tmdbId: 1622,
    season: 12,
    episode: 10,
  });
});

test("catflix: TV page whose title has not updated yet still identifies the show", () => {
  assert.deepEqual(
    catflix(
      page(
        "https://catflix.mov/media/tmdb-tv-1622-supernatural/1/2",
        "Catflix",
      ),
    ),
    { mediaType: "tv", tmdbId: 1622 },
  );
});

test("catflix: movie needs only the id; other pages are ignored", () => {
  assert.deepEqual(
    catflix(
      page(
        "https://catflix.mov/media/tmdb-movie-603-the-matrix/1/2",
        "The Matrix",
      ),
    ),
    { mediaType: "movie", tmdbId: 603 },
  );
  assert.equal(catflix(page("https://catflix.mov/browse", "Browse")), null);
});

test("cinejoy: TV id, season and episode from the URL", () => {
  assert.deepEqual(cinejoy(page("https://cinejoy.pk/watch/tv/1622/8/3")), {
    mediaType: "tv",
    tmdbId: 1622,
    season: 8,
    episode: 3,
  });
});

test("cinejoy: movie, bare TV page and other pages", () => {
  assert.deepEqual(cinejoy(page("https://cinejoy.pk/watch/movie/603")), {
    mediaType: "movie",
    tmdbId: 603,
  });
  assert.deepEqual(cinejoy(page("https://cinejoy.pk/watch/tv/1622")), {
    mediaType: "tv",
    tmdbId: 1622,
  });
  assert.equal(cinejoy(page("https://cinejoy.pk/")), null);
});
