import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import type { MapInstance, MarkerPlace } from './types';

interface PlacePinProps {
  map: MapInstance;
  place: MarkerPlace;
  isSelected: boolean;
  onSelect: (placeId: number) => void;
}

export default function PlacePin({ map, place, isSelected, onSelect }: PlacePinProps) {
  const [content] = useState(() => document.createElement('div'));
  const { id, placeName, latitude, longitude } = place;

  useEffect(
    function attachPlaceOverlay() {
      const maps = window.kakao?.maps;
      if (!maps) return;

      const overlay = new maps.CustomOverlay({
        map,
        position: new maps.LatLng(latitude, longitude),
        content,
        clickable: true,
      });

      return () => overlay.setMap(null);
    },
    [map, latitude, longitude, content],
  );

  return createPortal(
    <button type='button' aria-pressed={isSelected} onClick={() => onSelect(id)}>
      {placeName}
    </button>,
    content,
  );
}
