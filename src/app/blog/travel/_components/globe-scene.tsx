"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Globe, { type GlobeMethods } from "react-globe.gl";
import * as THREE from "three";
import {
  travelCityHref,
  travelCountryHref,
  type GlobeCity,
  type GlobeCountry,
  type GlobeData,
} from "../../_lib/travel-shared";

const GEO_URL = "/geo/countries-50m.geojson";

interface CountryGeometry {
  type: string;
  coordinates: number[];
}

interface CountryFeature {
  type: "Feature";
  properties?: { name?: string; iso?: string };
  geometry: CountryGeometry;
}

interface CountryFeatureCollection {
  features?: CountryFeature[];
}

function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function computeFocus(data: GlobeData): {
  lat: number;
  lng: number;
  altitude: number;
} {
  const points: Array<{ lat: number; lng: number }> = [];

  for (const country of data.countries) {
    if (country.centroid) points.push(country.centroid);
  }
  if (points.length === 0) {
    for (const city of data.cities) {
      points.push({ lat: city.lat, lng: city.lng });
    }
  }
  if (points.length === 0) return { lat: 20, lng: 0, altitude: 2.4 };

  let x = 0;
  let y = 0;
  let z = 0;
  for (const { lat, lng } of points) {
    const phi = (lat * Math.PI) / 180;
    const lambda = (lng * Math.PI) / 180;
    x += Math.cos(phi) * Math.cos(lambda);
    y += Math.cos(phi) * Math.sin(lambda);
    z += Math.sin(phi);
  }

  const norm = Math.hypot(x, y, z);
  if (norm < 1e-6) return { lat: 20, lng: 0, altitude: 2.4 };

  const lat = (Math.asin(z / norm) * 180) / Math.PI;
  const lng = (Math.atan2(y, x) * 180) / Math.PI;
  const spread = Math.min(Math.max(points.length - 1, 0) / 6, 1);
  return { lat, lng, altitude: 2.4 - spread * 0.7 };
}

function describeVisited(data: GlobeData): string {
  if (data.countries.length === 0) return "Interactive 3D globe";
  const names = data.countries.map((country) => country.name).join(", ");
  return `Interactive 3D globe showing visited countries: ${names}`;
}

export default function GlobeScene({ data }: { data: GlobeData }) {
  const router = useRouter();
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch(GEO_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`status ${response.status}`);
        return response.json() as Promise<CountryFeatureCollection>;
      })
      .then((collection) => {
        if (cancelled) return;
        setFeatures(
          Array.isArray(collection.features) ? collection.features : [],
        );
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () =>
      setSize({ width: node.clientWidth, height: node.clientHeight });
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const globeMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: "#ffd9ef",
        emissive: "#3a2464",
        emissiveIntensity: 0.1,
        specular: "#ffffff",
        shininess: 14,
      }),
    [],
  );

  useEffect(() => () => globeMaterial.dispose(), [globeMaterial]);

  const visitedByExactName = useMemo(() => {
    const map = new Map<string, GlobeCountry>();
    for (const country of data.countries) map.set(country.name, country);
    return map;
  }, [data.countries]);

  const visitedByNormalizedName = useMemo(() => {
    const map = new Map<string, GlobeCountry>();
    for (const country of data.countries) {
      map.set(normalizeName(country.name), country);
    }
    return map;
  }, [data.countries]);

  const visitedByIso = useMemo(() => {
    const map = new Map<string, GlobeCountry>();
    for (const country of data.countries) {
      if (country.iso) map.set(country.iso.toUpperCase(), country);
    }
    return map;
  }, [data.countries]);

  const lookupCountry = useCallback(
    (polygon: object): GlobeCountry | undefined => {
      const properties = (polygon as CountryFeature | undefined)?.properties;
      if (!properties) return undefined;

      if (properties.name) {
        const match =
          visitedByExactName.get(properties.name) ??
          visitedByNormalizedName.get(normalizeName(properties.name));
        if (match) return match;
      }

      return properties.iso
        ? visitedByIso.get(properties.iso.toUpperCase())
        : undefined;
    },
    [visitedByExactName, visitedByNormalizedName, visitedByIso],
  );

  const setAutoRotate = useCallback((enabled: boolean) => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    if (controls) controls.autoRotate = enabled;
  }, []);

  useEffect(() => {
    if (!ready) return;
    const globe = globeRef.current;
    if (!globe) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const controls = globe.controls();
    if (controls) {
      controls.enablePan = false;
      controls.minDistance = 160;
      controls.maxDistance = 700;
      controls.autoRotateSpeed = 0.35;
      controls.autoRotate = !prefersReduced;
    }

    globe.pointOfView(computeFocus(data), 0);
  }, [ready, data]);

  const handlePolygonHover = useCallback(
    (polygon: object | null) => {
      const visited = polygon ? Boolean(lookupCountry(polygon)) : false;
      setHovered(visited);
      setAutoRotate(polygon === null && !reducedMotion);
    },
    [lookupCountry, reducedMotion, setAutoRotate],
  );

  const handlePointHover = useCallback(
    (point: object | null) => {
      setHovered(Boolean(point));
      setAutoRotate(point === null && !reducedMotion);
    },
    [reducedMotion, setAutoRotate],
  );

  const handlePolygonClick = useCallback(
    (polygon: object) => {
      const country = lookupCountry(polygon);
      if (country) router.push(travelCountryHref(country.slug));
    },
    [lookupCountry, router],
  );

  const handlePointClick = useCallback(
    (point: object) => {
      const city = point as GlobeCity;
      router.push(travelCityHref(city.countrySlug, city.slug));
    },
    [router],
  );

  const polygonLabel = useCallback(
    (polygon: object) => {
      const name =
        (polygon as CountryFeature).properties?.name ?? "Unknown country";
      const country = lookupCountry(polygon);
      if (!country) return name;

      const cities = `${country.cityCount} ${
        country.cityCount === 1 ? "city" : "cities"
      }`;
      const stories = `${country.postCount} ${
        country.postCount === 1 ? "story" : "stories"
      }`;
      return `${name} · ${cities} · ${stories} — click to open`;
    },
    [lookupCountry],
  );

  const pointLabel = useCallback((point: object) => {
    const city = point as GlobeCity;
    const stories = `${city.postCount} ${
      city.postCount === 1 ? "story" : "stories"
    }`;
    return `${city.name}, ${city.countryName} · ${stories} — click to open`;
  }, []);

  const readyToRender = size.width > 0 && size.height > 0;

  return (
    <div
      ref={containerRef}
      role={data.countries.length > 0 ? "img" : undefined}
      aria-label={data.countries.length > 0 ? describeVisited(data) : undefined}
      className="relative h-full w-full"
      style={{ cursor: hovered ? "pointer" : "grab" }}
    >
      {readyToRender && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0, 0, 0, 0)"
          globeMaterial={globeMaterial}
          showAtmosphere
          atmosphereColor="#ff9ad8"
          atmosphereAltitude={0.22}
          onGlobeReady={() => setReady(true)}
          polygonsData={features}
          polygonGeoJsonGeometry={(polygon) =>
            (polygon as CountryFeature).geometry as unknown as {
              type: string;
              coordinates: number[];
            }
          }
          polygonCapColor={(polygon) =>
            lookupCountry(polygon)
              ? "rgba(255, 146, 208, 0.88)"
              : "rgba(185, 156, 255, 0.24)"
          }
          polygonSideColor={(polygon) =>
            lookupCountry(polygon)
              ? "rgba(184, 31, 146, 0.5)"
              : "rgba(185, 156, 255, 0.1)"
          }
          polygonStrokeColor={(polygon) =>
            lookupCountry(polygon) ? "#3a2464" : "rgba(58, 36, 100, 0.22)"
          }
          polygonAltitude={(polygon) =>
            lookupCountry(polygon) ? 0.035 : 0.008
          }
          polygonLabel={polygonLabel}
          onPolygonClick={handlePolygonClick}
          onPolygonHover={handlePolygonHover}
          pointsData={data.cities}
          pointLat={(point) => (point as GlobeCity).lat}
          pointLng={(point) => (point as GlobeCity).lng}
          pointColor={() => "#b81f92"}
          pointAltitude={() => 0.06}
          pointRadius={(point) =>
            0.2 +
            Math.min(0.45, Math.sqrt((point as GlobeCity).postCount) * 0.14)
          }
          pointLabel={pointLabel}
          onPointClick={handlePointClick}
          onPointHover={handlePointHover}
          ringsData={reducedMotion ? [] : data.cities}
          ringLat={(point) => (point as GlobeCity).lat}
          ringLng={(point) => (point as GlobeCity).lng}
          ringColor={() => (t: number) =>
            `rgba(255, 146, 208, ${Math.max(0, 0.65 * (1 - t))})`}
          ringMaxRadius={() => 2.6}
          ringPropagationSpeed={() => 1.4}
          ringRepeatPeriod={() => 1600}
        />
      )}

      {!ready && !loadError && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="sticker-chip" data-tone="white">
            Spinning up the globe…
          </span>
        </div>
      )}

      {loadError && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2">
          <span className="sticker-chip" data-tone="butter">
            Map layer unavailable — city pins still work
          </span>
        </div>
      )}
    </div>
  );
}
