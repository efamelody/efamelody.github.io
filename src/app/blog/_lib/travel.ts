import fs from "node:fs";
import path from "node:path";
import { geoCentroid } from "d3-geo";
import { getAllPosts, isBloggerConfigured, type BloggerPost } from "./blogger";
import {
  decodeHtmlEntities,
  formatPostDate,
  getExcerpt,
  getReadingMinutes,
  normalizeImageUrl,
  toPlainText,
  upgradeImageUrl,
} from "./post-utils";
import type {
  CityCoordSource,
  CityGroup,
  CountryGroup,
  GalleryPhoto,
  GlobeCity,
  GlobeCountry,
  TravelCityRef,
  TravelData,
  TravelImage,
  TravelStory,
} from "./travel-shared";

const COUNTRY_LABEL_PREFIX = "country:";
const CITY_LABEL_PREFIX = "city:";
const VISITED_LABEL_PREFIX = "visited:";

const VISIT_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface VisitDateParts {
  iso: string;
  time: number;
  label: string;
}

interface FigureCaptionRange {
  start: number;
  end: number;
  caption: string;
}

const GEO_FILE = path.join(
  process.cwd(),
  "public",
  "geo",
  "countries-50m.geojson",
);
const CITIES_FILE = path.join(
  process.cwd(),
  "src",
  "app",
  "blog",
  "_lib",
  "cities.json",
);

interface CountryFeature {
  type: "Feature";
  properties: { name: string; iso?: string };
  geometry: { type: string; coordinates: unknown };
}

interface CountryIndex {
  features: CountryFeature[];
  byName: Map<string, CountryFeature>;
  byIso: Map<string, CountryFeature>;
}

type CityRow = [string, number, number, number, ...string[]];

interface ParsedTravelPlace {
  country: string;
  countrySlug: string;
  iso: string | null;
  centroid: { lat: number; lng: number } | null;
  cities: string[];
}

interface CityBucket {
  name: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  priority: number;
  posts: TravelStory[];
}

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "united states of america",
  "u s a": "united states of america",
  us: "united states of america",
  "u s": "united states of america",
  "united states": "united states of america",
  america: "united states of america",
  uk: "united kingdom",
  "u k": "united kingdom",
  britain: "united kingdom",
  "great britain": "united kingdom",
  england: "united kingdom",
  scotland: "united kingdom",
  wales: "united kingdom",
  "northern ireland": "united kingdom",
  korea: "south korea",
  "republic of korea": "south korea",
  "korea south": "south korea",
  dprk: "north korea",
  "korea north": "north korea",
  "russian federation": "russia",
  "czech republic": "czechia",
  czech: "czechia",
  turkiye: "turkey",
  uae: "united arab emirates",
  "u a e": "united arab emirates",
  emirates: "united arab emirates",
  "cote divoire": "ivory coast",
  "cote d ivoire": "ivory coast",
  holland: "netherlands",
  "the netherlands": "netherlands",
  tanzania: "united republic of tanzania",
  macedonia: "north macedonia",
  serbia: "republic of serbia",
  "dr congo": "democratic republic of the congo",
  drc: "democratic republic of the congo",
  "congo kinshasa": "democratic republic of the congo",
  "congo dr": "democratic republic of the congo",
  "democratic republic of congo": "democratic republic of the congo",
  "congo brazzaville": "republic of the congo",
  "republic of congo": "republic of the congo",
  swaziland: "eswatini",
  "timor leste": "east timor",
  burma: "myanmar",
  bahamas: "the bahamas",
  bosnia: "bosnia and herzegovina",
  "hong kong": "hong kong s a r",
  "hong kong sar": "hong kong s a r",
  macau: "macao s a r",
  macao: "macao s a r",
  "macao sar": "macao s a r",
  "vatican city": "vatican",
  "holy see": "vatican",
  "cape verde": "cabo verde",
  micronesia: "federated states of micronesia",
  "st vincent and the grenadines": "saint vincent and the grenadines",
  "st kitts and nevis": "saint kitts and nevis",
  "st lucia": "saint lucia",
  "st helena": "saint helena",
  "st barthelemy": "saint barthelemy",
  "st martin": "saint martin",
  "st pierre and miquelon": "saint pierre and miquelon",
};

const COORD_PRIORITY: Record<CityCoordSource, number> = {
  dataset: 3,
  location: 2,
  centroid: 1,
  none: 0,
};

const SKIPPED_IMAGE_PATTERN =
  /(?:\/tracker\/|feedburner|resources\.blogblog\.com\/img|~r\/)/i;

let countryIndexCache: CountryIndex | null = null;
let cityIndexCache: Map<string, Map<string, CityRow>> | null = null;

export function normalizePlaceName(value: string): string {
  return decodeHtmlEntities(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function slugifyPlace(value: string): string {
  const slug = normalizePlaceName(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "place";
}

function geometryPointCount(geometry: { coordinates: unknown }): number {
  let count = 0;
  const walk = (value: unknown) => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number") {
      count += 1;
      return;
    }
    for (const item of value) walk(item);
  };
  walk(geometry.coordinates);
  return count;
}

function loadCountryIndex(): CountryIndex {
  if (countryIndexCache) return countryIndexCache;

  const empty: CountryIndex = {
    features: [],
    byName: new Map(),
    byIso: new Map(),
  };

  let parsed: { features?: unknown } | null = null;
  try {
    parsed = JSON.parse(fs.readFileSync(GEO_FILE, "utf8")) as {
      features?: unknown;
    };
  } catch {
    console.warn("Travel globe data missing at", GEO_FILE);
    countryIndexCache = empty;
    return empty;
  }

  const features: CountryFeature[] = [];
  if (Array.isArray(parsed?.features)) {
    for (const raw of parsed.features) {
      const feature = raw as Partial<CountryFeature>;
      const name = feature?.properties?.name;
      if (!name || !feature.geometry) continue;
      const iso = feature.properties?.iso?.toUpperCase();
      features.push({
        type: "Feature",
        properties: { name, ...(iso ? { iso } : {}) },
        geometry: feature.geometry,
      });
    }
  }

  const byName = new Map<string, CountryFeature>();
  const byIso = new Map<string, { feature: CountryFeature; weight: number }>();
  for (const feature of features) {
    const key = normalizePlaceName(feature.properties.name);
    if (key && !byName.has(key)) byName.set(key, feature);

    const iso = feature.properties.iso?.toLowerCase();
    if (iso) {
      const weight = geometryPointCount(feature.geometry);
      const current = byIso.get(iso);
      if (!current || weight > current.weight) byIso.set(iso, { feature, weight });
    }
  }

  const index: CountryIndex = {
    features,
    byName,
    byIso: new Map(
      Array.from(byIso.entries()).map(([iso, entry]) => [iso, entry.feature]),
    ),
  };
  countryIndexCache = index;
  return index;
}

function loadCityIndex(): Map<string, Map<string, CityRow>> {
  if (cityIndexCache) return cityIndexCache;

  const index = new Map<string, Map<string, CityRow>>();
  try {
    const parsed = JSON.parse(fs.readFileSync(CITIES_FILE, "utf8")) as Record<
      string,
      CityRow[]
    >;
    for (const [iso, rows] of Object.entries(parsed)) {
      const map = new Map<string, CityRow>();
      const aliases: Array<{ key: string; row: CityRow }> = [];

      for (const row of rows) {
        if (!Array.isArray(row) || row.length < 4) continue;
        const key = normalizePlaceName(row[0]);
        if (key && !map.has(key)) map.set(key, row);

        for (const alias of row.slice(4)) {
          if (typeof alias !== "string") continue;
          const altKey = normalizePlaceName(alias);
          if (altKey && altKey !== key) aliases.push({ key: altKey, row });
        }
      }

      for (const alias of aliases) {
        if (!map.has(alias.key)) map.set(alias.key, alias.row);
      }

      index.set(iso.toUpperCase(), map);
    }
  } catch {
    console.warn("Travel city data missing at", CITIES_FILE);
  }

  cityIndexCache = index;
  return index;
}

function findCountryFeature(label: string): CountryFeature | null {
  const index = loadCountryIndex();
  const key = normalizePlaceName(label);
  if (!key) return null;

  const canonicalKey = COUNTRY_ALIASES[key] ?? key;
  return (
    index.byName.get(canonicalKey) ??
    index.byName.get(key) ??
    index.byIso.get(key) ??
    null
  );
}

function getFeatureByIso(iso: string): CountryFeature | null {
  return loadCountryIndex().byIso.get(iso.toLowerCase()) ?? null;
}

function getCountryCentroid(
  feature: CountryFeature,
): { lat: number; lng: number } | null {
  try {
    const [lng, lat] = geoCentroid(
      feature as unknown as Parameters<typeof geoCentroid>[0],
    );
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  } catch {
    return null;
  }
}

function findCityRow(cityName: string, iso: string | null): CityRow | null {
  if (!iso) return null;
  const key = normalizePlaceName(cityName);
  if (!key) return null;
  return loadCityIndex().get(iso.toUpperCase())?.get(key) ?? null;
}

function findCityGlobally(
  cityName: string,
): { iso: string; row: CityRow } | null {
  const key = normalizePlaceName(cityName);
  if (!key) return null;

  let best: { iso: string; row: CityRow } | null = null;
  let tied = false;

  const cityIndex = loadCityIndex();
  for (const iso of Array.from(cityIndex.keys())) {
    const row = cityIndex.get(iso)?.get(key);
    if (!row) continue;

    if (!best || row[3] > best.row[3]) {
      best = { iso, row };
      tied = false;
    } else if (row[3] === best.row[3]) {
      tied = true;
    }
  }

  return best && !tied ? best : null;
}

function getLabelValues(
  labels: string[] | undefined,
  prefix: string,
): string[] {
  const values: string[] = [];
  for (const label of labels ?? []) {
    const trimmed = label.trim();
    if (!trimmed.toLowerCase().startsWith(prefix)) continue;

    const value = decodeHtmlEntities(trimmed.slice(prefix.length))
      .replace(/\s+/g, " ")
      .trim();
    if (value) values.push(value);
  }
  return values;
}

function parseVisitDateValue(value: string): VisitDateParts | null {
  const match = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;
  const day = match[3] ? Number(match[3]) : null;
  if (month !== null && (month < 1 || month > 12)) return null;
  if (day !== null && (day < 1 || day > 31)) return null;

  const date = new Date(0);
  date.setUTCFullYear(year, (month ?? 1) - 1, day ?? 1);
  date.setUTCHours(0, 0, 0, 0);

  if (
    date.getUTCFullYear() !== year ||
    (month !== null && date.getUTCMonth() !== month - 1) ||
    (day !== null && date.getUTCDate() !== day)
  ) {
    return null;
  }

  const monthPart = month !== null ? String(month).padStart(2, "0") : "";
  const dayPart = day !== null ? String(day).padStart(2, "0") : "";
  const iso =
    month === null
      ? String(year)
      : day === null
        ? `${year}-${monthPart}`
        : `${year}-${monthPart}-${dayPart}`;

  const monthLabel = month !== null ? VISIT_MONTH_NAMES[month - 1] : null;
  const label =
    monthLabel === null
      ? String(year)
      : day === null
        ? `${monthLabel} ${year}`
        : `${monthLabel} ${day}, ${year}`;

  return { iso, time: date.getTime(), label };
}

function parseVisitedLabel(
  labels: string[] | undefined,
): VisitDateParts | null {
  for (const value of getLabelValues(labels, VISITED_LABEL_PREFIX)) {
    const parsed = parseVisitDateValue(value);
    if (parsed) return parsed;
  }
  return null;
}

export function formatVisitDate(value: string): string {
  return parseVisitDateValue(value)?.label ?? "";
}

function visitDateTimestamp(story: TravelStory): number | null {
  if (!story.visitedAt) return null;
  const parsed = parseVisitDateValue(story.visitedAt);
  return parsed ? parsed.time : null;
}

function effectiveTimestamp(story: TravelStory): number {
  return (
    visitDateTimestamp(story) ?? (new Date(story.publishedAt).getTime() || 0)
  );
}

function dedupePlaceNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const name of names) {
    const key = normalizePlaceName(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }

  return result;
}

function parseTravelPlace(post: BloggerPost): ParsedTravelPlace | null {
  const countryLabels = getLabelValues(post.labels, COUNTRY_LABEL_PREFIX);
  const cityNames = dedupePlaceNames(
    getLabelValues(post.labels, CITY_LABEL_PREFIX),
  );

  if (countryLabels.length === 0 && cityNames.length === 0) return null;

  let feature: CountryFeature | null = null;

  if (countryLabels.length > 0) {
    feature = findCountryFeature(countryLabels[0]);
  } else {
    for (const cityName of cityNames) {
      const match = findCityGlobally(cityName);
      if (!match) continue;
      feature = getFeatureByIso(match.iso);
      if (feature) break;
    }
    if (!feature) return null;
  }

  const country = feature ? feature.properties.name : countryLabels[0];

  return {
    country,
    countrySlug: slugifyPlace(country),
    iso: feature?.properties.iso ?? null,
    centroid: feature ? getCountryCentroid(feature) : null,
    cities: cityNames,
  };
}

function getPostCoords(post: BloggerPost): [number, number] | null {
  const lat = post.location?.lat;
  const lng = post.location?.lng;
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

function readAttribute(tag: string, name: string): string | null {
  const pattern = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  );
  const match = tag.match(pattern);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
}

function cleanCaptionText(value: string | null): string {
  if (!value) return "";
  return decodeHtmlEntities(value).replace(/\s+/g, " ").trim();
}

function collectFigureCaptionRanges(html: string): FigureCaptionRange[] {
  const ranges: FigureCaptionRange[] = [];
  const figurePattern = /<figure\b[^>]*>([\s\S]*?)<\/figure\s*>/gi;
  let match: RegExpExecArray | null;

  while ((match = figurePattern.exec(html)) !== null) {
    const captionMatch = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption\s*>/i.exec(
      match[1],
    );
    if (!captionMatch) continue;

    const caption = toPlainText(captionMatch[1]);
    if (!caption) continue;

    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      caption,
    });
  }

  return ranges;
}

function readEnclosingAnchorTitle(html: string, imgIndex: number): string {
  const before = html.slice(0, imgIndex);
  const anchorPattern = /<a\b[^>]*>/gi;
  let lastAnchorTag: string | null = null;
  let lastAnchorStart = -1;
  let match: RegExpExecArray | null;

  while ((match = anchorPattern.exec(before)) !== null) {
    lastAnchorTag = match[0];
    lastAnchorStart = match.index;
  }
  if (!lastAnchorTag || lastAnchorStart === -1) return "";

  const closePattern = /<\/a\s*>/gi;
  let lastClose = -1;
  while ((match = closePattern.exec(before)) !== null) {
    lastClose = match.index;
  }
  if (lastClose > lastAnchorStart) return "";

  return cleanCaptionText(readAttribute(lastAnchorTag, "title"));
}

function resolveImageCaption(
  html: string,
  imgIndex: number,
  tag: string,
  figureRanges: FigureCaptionRange[],
): string {
  const figureCaption = figureRanges.find(
    (range) => imgIndex >= range.start && imgIndex < range.end,
  )?.caption;
  if (figureCaption) return figureCaption;

  const title = cleanCaptionText(readAttribute(tag, "title"));
  if (title) return title;

  const anchorTitle = readEnclosingAnchorTitle(html, imgIndex);
  if (anchorTitle) return anchorTitle;

  return cleanCaptionText(readAttribute(tag, "alt"));
}

export function extractPostImages(post: BloggerPost): TravelImage[] {
  const images: TravelImage[] = [];
  const seen = new Set<string>();

  const add = (rawUrl: string | null, alt: string, caption: string) => {
    if (!rawUrl) return;
    const normalized = normalizeImageUrl(rawUrl);
    if (!normalized || SKIPPED_IMAGE_PATTERN.test(normalized)) return;

    const url = upgradeImageUrl(normalized);
    if (seen.has(url)) return;
    seen.add(url);
    images.push({
      url,
      alt: cleanCaptionText(alt),
      caption: cleanCaptionText(caption),
    });
  };

  const html = post.content ?? "";
  const figureRanges = collectFigureCaptionRanges(html);
  const imgTagPattern = /<img\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = imgTagPattern.exec(html)) !== null) {
    const tag = match[0];
    const src = readAttribute(tag, "src");
    const dataSrc = readAttribute(tag, "data-src");
    const chosenSrc =
      src && !src.trim().toLowerCase().startsWith("data:") ? src : dataSrc;
    add(
      chosenSrc,
      readAttribute(tag, "alt") ?? "",
      resolveImageCaption(html, match.index, tag, figureRanges),
    );
  }

  if (images.length === 0) {
    for (const image of post.images ?? []) {
      add(image?.url ?? null, "", "");
    }
  }

  return images;
}

function resolveCities(
  post: BloggerPost,
  place: ParsedTravelPlace,
): TravelCityRef[] {
  if (place.cities.length === 0) return [];

  const location = getPostCoords(post);
  const singleCity = place.cities.length === 1;

  return place.cities.map((name) => {
    const slug = slugifyPlace(name);

    if (singleCity && location) {
      return {
        name,
        slug,
        lat: location[0],
        lng: location[1],
        source: "location" as const,
      };
    }

    const row = findCityRow(name, place.iso);
    if (row) {
      return {
        name,
        slug,
        lat: row[1],
        lng: row[2],
        source: "dataset" as const,
      };
    }

    if (place.centroid) {
      return {
        name,
        slug,
        lat: place.centroid.lat,
        lng: place.centroid.lng,
        source: "centroid" as const,
      };
    }

    return { name, slug, lat: null, lng: null, source: "none" as const };
  });
}

function buildScrapbookContentHtml(html: string): string {
  const source = (html ?? "").trim();
  if (!source) return "";

  let cleaned = source
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<figure\b[^>]*>[\s\S]*?<\/figure\s*>/gi, " ")
    .replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption\s*>/gi, " ")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<\/?div\b[^>]*>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ");

  for (let pass = 0; pass < 3; pass += 1) {
    const next = cleaned
      .replace(
        /<(span|strong|em|b|i|u|a)\b[^>]*>(?:\s|&nbsp;|&#160;)*<\/\1\s*>/gi,
        " ",
      )
      .replace(/<p\b[^>]*>(?:\s|&nbsp;|&#160;)*<\/p\s*>/gi, " ");
    if (next === cleaned) break;
    cleaned = next;
  }

  if (!toPlainText(cleaned)) return "";
  return cleaned.trim();
}

function toTravelStory(
  post: BloggerPost,
  place: ParsedTravelPlace,
): TravelStory {
  const content = post.content ?? "";
  const images = extractPostImages(post);
  const title = decodeHtmlEntities(post.title?.trim() ?? "") || "Untitled";
  const visit = parseVisitedLabel(post.labels);
  const publishedLabel = formatPostDate(post.published);

  return {
    id: post.id,
    title,
    summary: getExcerpt(content, 220),
    publishedAt: post.published,
    dateLabel: publishedLabel,
    visitedAt: visit?.iso ?? null,
    visitDateLabel: visit?.label ?? publishedLabel,
    readingMinutes: getReadingMinutes(content),
    url: post.url ?? "",
    contentHtml: buildScrapbookContentHtml(content),
    images,
    coverImageUrl: images[0]?.url ?? null,
    cities: resolveCities(post, place),
    locationName: post.location?.name?.trim() || null,
  };
}

function collectPhotos(posts: TravelStory[]): GalleryPhoto[] {
  const seen = new Set<string>();
  const photos: GalleryPhoto[] = [];

  for (const post of posts) {
    for (const image of post.images) {
      if (seen.has(image.url)) continue;
      seen.add(image.url);
      photos.push({
        url: image.url,
        alt: image.alt || image.caption,
        caption: image.caption || image.alt || post.title,
        dateLabel: post.visitDateLabel || post.dateLabel,
        storyId: post.id,
        storyTitle: post.title,
      });
    }
  }

  return photos;
}

function byPublishedDesc(a: BloggerPost, b: BloggerPost): number {
  return (
    (new Date(b.published).getTime() || 0) -
    (new Date(a.published).getTime() || 0)
  );
}

function latestTimestamp(posts: TravelStory[]): number {
  return posts.reduce(
    (latest, post) => Math.max(latest, effectiveTimestamp(post)),
    0,
  );
}

export function buildTravelData(posts: BloggerPost[]): TravelData {
  const sortedPosts = [...posts].sort(byPublishedDesc);
  const countryBuckets = new Map<
    string,
    {
      name: string;
      slug: string;
      iso: string | null;
      centroid: { lat: number; lng: number } | null;
      stories: TravelStory[];
    }
  >();

  for (const post of sortedPosts) {
    const place = parseTravelPlace(post);
    if (!place) continue;

    const story = toTravelStory(post, place);
    const existing = countryBuckets.get(place.countrySlug);

    if (existing) {
      existing.stories.push(story);
      existing.iso ??= place.iso;
      existing.centroid ??= place.centroid;
    } else {
      countryBuckets.set(place.countrySlug, {
        name: place.country,
        slug: place.countrySlug,
        iso: place.iso,
        centroid: place.centroid,
        stories: [story],
      });
    }
  }

  const countries: CountryGroup[] = [];

  for (const bucket of Array.from(countryBuckets.values())) {
    const stories = bucket.stories;
    const countryOnlyPosts: TravelStory[] = [];
    const cityBuckets = new Map<string, CityBucket>();

    for (const story of stories) {
      if (story.cities.length === 0) {
        countryOnlyPosts.push(story);
        continue;
      }

      for (const city of story.cities) {
        let cityBucket = cityBuckets.get(city.slug);
        if (!cityBucket) {
          cityBucket = {
            name: city.name,
            slug: city.slug,
            lat: null,
            lng: null,
            priority: -1,
            posts: [],
          };
          cityBuckets.set(city.slug, cityBucket);
        }

        cityBucket.posts.push(story);
        const priority = COORD_PRIORITY[city.source];
        if (
          city.lat !== null &&
          city.lng !== null &&
          priority > cityBucket.priority
        ) {
          cityBucket.lat = city.lat;
          cityBucket.lng = city.lng;
          cityBucket.priority = priority;
        }
      }
    }

    const cities: CityGroup[] = Array.from(cityBuckets.values())
      .map((cityBucket) => {
        const photos = collectPhotos(cityBucket.posts);
        return {
          name: cityBucket.name,
          slug: cityBucket.slug,
          lat: cityBucket.lat,
          lng: cityBucket.lng,
          posts: cityBucket.posts,
          photos,
          coverImageUrl: photos[0]?.url ?? null,
          photoCount: photos.length,
        };
      })
      .sort(
        (a, b) =>
          latestTimestamp(b.posts) - latestTimestamp(a.posts) ||
          a.name.localeCompare(b.name),
      );

    const photos = collectPhotos(stories);
    const countryOnlyPhotos = collectPhotos(countryOnlyPosts);

    const timestamps = stories
      .map((story) => {
        const visitedTime = visitDateTimestamp(story);
        if (visitedTime !== null && story.visitedAt) {
          return {
            iso: story.visitedAt,
            time: visitedTime,
            label: story.visitDateLabel,
          };
        }
        const time = new Date(story.publishedAt).getTime();
        if (!Number.isFinite(time) || time <= 0) return null;
        return { iso: story.publishedAt, time, label: story.dateLabel };
      })
      .filter(
        (entry): entry is { iso: string; time: number; label: string } =>
          entry !== null,
      )
      .sort((a, b) => a.time - b.time);

    const firstVisit = timestamps[0]?.iso ?? stories[0]?.publishedAt ?? "";
    const lastVisit = timestamps[timestamps.length - 1]?.iso ?? firstVisit;
    const firstVisitLabel = timestamps[0]?.label ?? formatPostDate(firstVisit);
    const lastVisitLabel =
      timestamps[timestamps.length - 1]?.label ?? formatPostDate(lastVisit);
    const dateRangeLabel =
      firstVisitLabel && lastVisitLabel && firstVisitLabel !== lastVisitLabel
        ? `${firstVisitLabel} – ${lastVisitLabel}`
        : firstVisitLabel || lastVisitLabel;

    countries.push({
      name: bucket.name,
      slug: bucket.slug,
      iso: bucket.iso,
      centroid: bucket.centroid,
      posts: stories,
      cities,
      countryOnlyPosts,
      countryOnlyPhotos,
      photos,
      coverImageUrl: photos[0]?.url ?? null,
      photoCount: photos.length,
      postCount: stories.length,
      cityCount: cities.length,
      firstVisit,
      lastVisit,
      firstVisitLabel,
      lastVisitLabel,
      dateRangeLabel,
    });
  }

  countries.sort(
    (a, b) =>
      latestTimestamp(b.posts) - latestTimestamp(a.posts) ||
      a.name.localeCompare(b.name),
  );

  const globeCities: GlobeCity[] = countries.flatMap((country) =>
    country.cities.flatMap((city) =>
      city.lat !== null && city.lng !== null
        ? [
            {
              name: city.name,
              slug: city.slug,
              lat: city.lat,
              lng: city.lng,
              postCount: city.posts.length,
              countryName: country.name,
              countrySlug: country.slug,
            },
          ]
        : [],
    ),
  );

  const globeCountries: GlobeCountry[] = countries.map((country) => ({
    name: country.name,
    slug: country.slug,
    iso: country.iso,
    centroid: country.centroid,
    postCount: country.postCount,
    cityCount: country.cityCount,
  }));

  return {
    countries,
    stories: countries.flatMap((country) => country.posts),
    globe: { countries: globeCountries, cities: globeCities },
  };
}

let travelDataPromise: Promise<TravelData> | null = null;

async function loadTravelData(): Promise<TravelData> {
  if (!isBloggerConfigured()) {
    return { countries: [], stories: [], globe: { countries: [], cities: [] } };
  }

  const { items } = await getAllPosts();
  return buildTravelData(items);
}

export function getTravelData(): Promise<TravelData> {
  if (process.env.NODE_ENV !== "production") {
    return loadTravelData();
  }

  if (!travelDataPromise) {
    travelDataPromise = loadTravelData().catch((error: unknown) => {
      travelDataPromise = null;
      throw error;
    });
  }
  return travelDataPromise;
}

export async function getRegularPosts(): Promise<BloggerPost[]> {
  if (!isBloggerConfigured()) return [];

  const { items } = await getAllPosts();
  return items.filter((post) => parseTravelPlace(post) === null);
}
