import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';

interface GymMapProps {
  lat: number;
  lng: number;
  address: string;
  openingHours: string;
}

const GymMarker: React.FC<{ lat: number; lng: number; address: string; openingHours: string }> = ({
  lat,
  lng,
  address,
  openingHours,
}) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        title="DHANBAD GYM – WORLD CLASS"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#E50920" borderColor="#FFFFFF" glyphColor="#FFFFFF" scale={1.15} />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="text-[#080808] p-1">
            <p className="font-bold text-sm">DHANBAD GYM – WORLD CLASS</p>
            <p className="text-xs mt-1">{address}</p>
            <p className="text-xs text-neutral-600 mt-1">{openingHours}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const GymMap: React.FC<GymMapProps> = ({ lat, lng, address, openingHours }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="h-[380px] w-full bg-[#111111] border border-white/10 flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-lg uppercase text-white">Interactive Location Map</p>
        <p className="text-sm text-[#C7C7C7] mt-2 max-w-md">
          Google Maps API key is not configured in this environment. Facility coordinates:{' '}
          <span className="font-mono-tabular text-white">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="h-[380px] w-full border border-white/10 bg-[#111111] overflow-hidden">
      <APIProvider apiKey={apiKey} libraries={['marker']}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={{ lat, lng }}
          defaultZoom={14}
          gestureHandling="cooperative"
          style={{ width: '100%', height: '100%' }}
        >
          <GymMarker lat={lat} lng={lng} address={address} openingHours={openingHours} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
