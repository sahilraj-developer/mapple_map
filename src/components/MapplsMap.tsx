'use client';

import { useEffect, useRef, useState } from 'react';
import { mappls } from 'mappls-web-maps';

const mapplsClassObject: any = new mappls();

export default function MapplsMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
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
      plugins: [''],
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
    } catch (error) {
      setError('Mappls initialization failed. Check your API key.');
      setIsLoading(false);
    }

    return () => {
      if (mapInstanceRef.current?.remove) {
        mapInstanceRef.current.remove();
      }
    };
  }, [apiKey]);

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
            This map uses the Mappls web SDK via the `mappls-web-maps` npm package.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          API key: {apiKey ? 'configured' : 'missing'}
        </span>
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
