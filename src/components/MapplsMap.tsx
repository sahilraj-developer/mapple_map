'use client';

import { useEffect, useRef, useState } from 'react';
import { mappls, mappls_plugin } from 'mappls-web-maps';

const mapplsClassObject: any = new mappls();
const mapplsPluginObject: any = new mappls_plugin();

function parseLatLng(value: string): [number, number] | null {
  const parts = value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length !== 2) return null;

  const lat = Number(parts[0]);
  const lng = Number(parts[1]);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

  return [lat, lng];
}

export default function MapplsMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const routeMarkersRef = useRef<any[]>([]);
  const routePolylineRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const startMarkerRef = useRef<any>(null);
  const startCircleRef = useRef<any>(null);
  const [originInput, setOriginInput] = useState('Delhi, India');
  const [destinationInput, setDestinationInput] = useState('Noida, India');
  const [routeInfo, setRouteInfo] = useState<string>('Enter origin and destination to show the best traffic-aware route with ETA.');
  const [routeError, setRouteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const apiKey = process.env.NEXT_PUBLIC_MAPPLS_API_KEY;

  useEffect(() => {
    if (!apiKey) return;
    if (!mapContainerRef.current) {
      setError('Map container did not render');
      setIsLoading(false);
      return;
    }

    const loadObject = {
      map: true,
      version: '3.0',
      libraries: [''],
      plugins: ['search', 'direction'],
    };

    try {
      mapplsClassObject.initialize(apiKey, loadObject, () => {
        const newMap = mapplsClassObject.Map({
          id: mapContainerRef.current?.id ?? 'mappls-map',
          properties: {
            center: [28.633, 77.2194],
            zoom: 4,
            zoomControl: true,
            location: true,
            traffic: true,
          },
        });

        if (newMap?.on) {
          newMap.on('load', () => {
            setIsLoading(false);
            setError(null);
          });
        } else {
          setIsLoading(false);
        }

        mapInstanceRef.current = newMap;
      });
    } catch (loadError) {
      setError('Mappls initialization failed. Check your API key.');
      setIsLoading(false);
    }

    return () => {
      clearRoute();
      clearOriginTrafficFocus();
      if (mapInstanceRef.current?.remove) {
        mapInstanceRef.current.remove();
      }
    };
  }, [apiKey]);

  const clearRoute = () => {
    routeMarkersRef.current.forEach((marker) => {
      if (marker?.remove) marker.remove();
      if (marker?.setMap) marker.setMap(null);
    });
    routeMarkersRef.current = [];

    if (routePolylineRef.current) {
      if (routePolylineRef.current.remove) routePolylineRef.current.remove();
      if (routePolylineRef.current.setMap) routePolylineRef.current.setMap(null);
      routePolylineRef.current = null;
    }

    if (routeLayerRef.current) {
      if (mapInstanceRef.current && mapplsClassObject.removeLayer) {
        mapplsClassObject.removeLayer({ map: mapInstanceRef.current, layer: routeLayerRef.current });
      } else if (routeLayerRef.current.remove) {
        routeLayerRef.current.remove();
      }
      routeLayerRef.current = null;
    }
  };

  const clearOriginTrafficFocus = () => {
    if (startMarkerRef.current) {
      if (startMarkerRef.current.remove) startMarkerRef.current.remove();
      if (startMarkerRef.current.setMap) startMarkerRef.current.setMap(null);
      startMarkerRef.current = null;
    }

    if (startCircleRef.current) {
      if (startCircleRef.current.remove) startCircleRef.current.remove();
      if (startCircleRef.current.setMap) startCircleRef.current.setMap(null);
      startCircleRef.current = null;
    }
  };

  const focusOriginTraffic = (position: [number, number]) => {
    if (!mapInstanceRef.current) return;

    clearOriginTrafficFocus();

    if (mapplsClassObject.Circle) {
      try {
        startCircleRef.current = mapplsClassObject.Circle({
          map: mapInstanceRef.current,
          center: position,
          radius: 500,
          strokeColor: '#2563eb',
          strokeOpacity: 0.45,
          strokeWeight: 3,
          fillColor: '#2563eb',
          fillOpacity: 0.12,
          clickable: false,
        });
      } catch {
        startCircleRef.current = null;
      }
    }

    if (mapplsClassObject.Marker) {
      try {
        startMarkerRef.current = mapplsClassObject.Marker({
          map: mapInstanceRef.current,
          position,
          title: 'Start location',
        });
      } catch {
        startMarkerRef.current = null;
      }
    }

    if (typeof mapInstanceRef.current.setCenter === 'function') {
      mapInstanceRef.current.setCenter(position);
    }

    if (typeof mapInstanceRef.current.setZoom === 'function') {
      mapInstanceRef.current.setZoom(15);
    }

    if (typeof mapInstanceRef.current.traffic === 'function') {
      try {
        mapInstanceRef.current.traffic(true);
      } catch {
        // ignore if traffic is already enabled or not available
      }
    }
  };

  function getCoordsFromSearchResponse(response: any): [number, number] | null {
    if (!response) return null;

    const candidates = [
      response,
      response?.data,
      response?.results?.[0],
      response?.data?.results?.[0],
      response?.suggestions?.[0],
      response?.response?.data?.results?.[0],
      response?.data?.results?.[0]?.geometry?.location,
      response?.data?.results?.[0]?.position,
      response?.position,
      response?.location,
    ];

    const visited = new WeakSet<object>();

    const findLatLng = (value: any): [number, number] | null => {
      if (value == null || typeof value !== 'object') return null;
      if (visited.has(value)) return null;
      visited.add(value);

      const lat =
        value.latitude ??
        value.lat ??
        value.y ??
        value.Latitude ??
        value.latitudeValue ??
        value.location?.lat ??
        value.position?.lat ??
        value.geometry?.location?.lat;
      const lng =
        value.longitude ??
        value.lng ??
        value.x ??
        value.Longitude ??
        value.longitudeValue ??
        value.location?.lng ??
        value.position?.lng ??
        value.geometry?.location?.lng;

      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return [Number(lat), Number(lng)];
      }

      if (Array.isArray(value.coordinates) && value.coordinates.length === 2) {
        const [first, second] = value.coordinates.map(Number);
        if (Number.isFinite(first) && Number.isFinite(second)) {
          if (Math.abs(first) <= 90 && Math.abs(second) <= 180) {
            return [first, second];
          }
          if (Math.abs(second) <= 90 && Math.abs(first) <= 180) {
            return [second, first];
          }
        }
      }

      for (const key of ['point', 'coord', 'position', 'location', 'geometry']) {
        const nested = value[key];
        const nestedResult = findLatLng(nested);
        if (nestedResult) return nestedResult;
      }

      for (const item of Object.values(value)) {
        const nestedResult = findLatLng(item);
        if (nestedResult) return nestedResult;
      }

      return null;
    };

    for (const candidate of candidates) {
      const result = findLatLng(candidate);
      if (result) return result;
    }

    return null;
  }

  function formatSecondsToLabel(value: any): string {
    const seconds = Number(value);
    if (!Number.isFinite(seconds) || seconds < 0) return 'unknown time';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  function formatMetersToLabel(value: any): string {
    const meters = Number(value);
    if (!Number.isFinite(meters) || meters < 0) return 'unknown distance';
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  }

  function getDirectionSummary(result: any): string | null {
    if (!result || typeof result !== 'object') return null;

    const route =
      result?.routes?.[0] ??
      result?.data?.routes?.[0] ??
      result?.route ??
      result?.result?.routes?.[0] ??
      result;

    const duration =
      route?.duration ??
      route?.durationInTraffic ??
      route?.travel_time ??
      route?.time ??
      route?.routeDuration ??
      route?.summary?.duration;

    const distance =
      route?.distance ??
      route?.length ??
      route?.totalDistance ??
      route?.routeDistance ??
      route?.summary?.distance;

    if (duration == null && distance == null) {
      return null;
    }

    const durationLabel = duration != null ? formatSecondsToLabel(duration) : 'unknown time';
    const distanceLabel = distance != null ? formatMetersToLabel(distance) : 'unknown distance';
    return `Best traffic route: ${distanceLabel}, ETA ${durationLabel}.`;
  }

  async function resolveLocation(query: string): Promise<[number, number]> {
    const latLng = parseLatLng(query);
    if (latLng) return latLng;

    if (!mapInstanceRef.current) {
      throw new Error('Map is not ready for search.');
    }

    return new Promise((resolve, reject) => {
      const callback = (response: any) => {
        const result = getCoordsFromSearchResponse(response);
        if (result) {
          resolve(result);
          return;
        }

        console.debug('Mappls search response did not resolve to coordinates:', response);
        reject(new Error('Could not resolve location from the search results.'));
      };

      try {
        mapplsPluginObject.search(query, { map: mapInstanceRef.current }, callback);
      } catch (firstError) {
        try {
          mapplsPluginObject.search({ inputQuery: query }, { map: mapInstanceRef.current }, callback);
        } catch (secondError) {
          try {
            mapplsPluginObject.search(query, callback);
          } catch (thirdError) {
            try {
              mapplsPluginObject.search({ inputQuery: query }, callback);
            } catch (finalError) {
              reject(
                finalError instanceof Error
                  ? finalError
                  : new Error('Search failed. Please verify the Mappls search plugin is available.')
              );
            }
          }
        }
      }
    });
  }

  const handleShowRoute = async () => {
    setRouteError(null);

    if (!mapInstanceRef.current) {
      setRouteError('Map is not ready yet. Please wait for it to finish loading.');
      return;
    }

    const start = originInput.trim();
    const end = destinationInput.trim();

    if (!start || !end) {
      setRouteError('Please provide both an origin and a destination.');
      return;
    }

    clearRoute();
    clearOriginTrafficFocus();

    setRouteInfo('Finding the best traffic-aware route…');

    try {
      const startPosition = await resolveLocation(start);
      focusOriginTraffic(startPosition);
    } catch (resolveError) {
      setRouteError(
        resolveError instanceof Error
          ? resolveError.message
          : 'Unable to resolve the origin location. Please verify the start point and try again.'
      );
      return;
    }

    try {
      routeLayerRef.current = mapplsPluginObject.direction(
        {
          Resource: 'route_eta',
          annotations: 'nodes,congestion',
          map: mapInstanceRef.current,
          start,
          end,
          profile: 'driving',
          rtype: 0,
          fitbounds: true,
          search: true,
          routeColor: ['#ff4d4f'],
          strokeWidth: [7],
          activeColor: '#2563eb',
          activeStrokeWidth: 8,
        },
        (directionResponse: any) => {
          const summary = getDirectionSummary(directionResponse);
          if (summary) {
            setRouteInfo(`${summary} Traffic around the first 500m from the start is highlighted.`);
          } else if (directionResponse?.message) {
            setRouteInfo(`Route loaded. ${directionResponse.message}`);
          } else {
            setRouteInfo(`Route displayed between “${originInput}” and “${destinationInput}”. Traffic around the start point is shown.`);
          }
        }
      );
    } catch (routeError) {
      setRouteError(
        routeError instanceof Error
          ? routeError.message
          : 'Unable to show the best route. Please verify the origin/destination and try again.'
      );
    }
  };

  if (!apiKey) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-700">
        Missing Mappls API key. Add `NEXT_PUBLIC_MAPPLS_API_KEY` to your environment.
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-950">Mappls Map</h2>
          <p className="text-sm text-slate-600">
            Add an origin and destination to show a route line while traffic is displayed on the map.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          API key: {apiKey ? 'configured' : 'missing'}
        </span>
      </div>

      <div className="mb-6 rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
          <label className="grid gap-2 text-sm text-slate-700">
            Origin
            <input
              type="text"
              value={originInput}
              onChange={(event) => setOriginInput(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              placeholder="e.g. 28.6139,77.2090"
            />
          </label>

          <label className="grid gap-2 text-sm text-slate-700">
            Destination
            <input
              type="text"
              value={destinationInput}
              onChange={(event) => setDestinationInput(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              placeholder="e.g. 28.7041,77.1025"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleShowRoute}
            disabled={isLoading || !!error}
            className="inline-flex items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Show best traffic route and ETA
          </button>
          <p className="text-sm leading-6 text-slate-600">
            Traffic is enabled on the map automatically. The first 500m from the start point is highlighted around your origin.
          </p>
        </div>

        {routeError ? (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {routeError}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">{routeInfo}</p>
        )}
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div
        id="mappls-map"
        ref={mapContainerRef}
        className="h-[520px] rounded-3xl border border-slate-200 bg-slate-100"
      >
        {isLoading && !error ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Loading Mappls map...
          </div>
        ) : null}
      </div>
    </div>
  );
}
