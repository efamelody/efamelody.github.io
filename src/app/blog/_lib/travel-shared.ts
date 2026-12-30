export type CityCoordSource = "dataset" | "location" | "centroid" | "none";

export interface TravelImage {
  url: string;
  alt: string;
  caption: string;
}

export interface GalleryPhoto {
  url: string;
  alt: string;
  caption: string;
  dateLabel: string;
  storyId: string;
  storyTitle: string;
}

export interface TravelCityRef {
  name: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  source: CityCoordSource;
}

export interface TravelStory {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  dateLabel: string;
  visitedAt: string | null;
  visitDateLabel: string;
  readingMinutes: number;
  url: string;
  contentHtml: string;
  images: TravelImage[];
  coverImageUrl: string | null;
  cities: TravelCityRef[];
  locationName: string | null;
}

export interface CityGroup {
  name: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  posts: TravelStory[];
  photos: GalleryPhoto[];
  coverImageUrl: string | null;
  photoCount: number;
}

export interface CountryGroup {
  name: string;
  slug: string;
  iso: string | null;
  centroid: { lat: number; lng: number } | null;
  posts: TravelStory[];
  cities: CityGroup[];
  countryOnlyPosts: TravelStory[];
  countryOnlyPhotos: GalleryPhoto[];
  photos: GalleryPhoto[];
  coverImageUrl: string | null;
  photoCount: number;
  postCount: number;
  cityCount: number;
  firstVisit: string;
  lastVisit: string;
  firstVisitLabel: string;
  lastVisitLabel: string;
  dateRangeLabel: string;
}

export interface GlobeCity {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  postCount: number;
  countryName: string;
  countrySlug: string;
}

export interface GlobeCountry {
  name: string;
  slug: string;
  iso: string | null;
  centroid: { lat: number; lng: number } | null;
  postCount: number;
  cityCount: number;
}

export interface GlobeData {
  countries: GlobeCountry[];
  cities: GlobeCity[];
}

export interface TravelData {
  countries: CountryGroup[];
  stories: TravelStory[];
  globe: GlobeData;
}

export const CITY_ANCHOR_PREFIX = "city-";

export function cityAnchorId(citySlug: string): string {
  return `${CITY_ANCHOR_PREFIX}${citySlug}`;
}

export function travelCountryHref(countrySlug: string): string {
  return `/blog/travel/${countrySlug}`;
}

export function travelCityHref(countrySlug: string, citySlug: string): string {
  return `${travelCountryHref(countrySlug)}#${cityAnchorId(citySlug)}`;
}
