import AccommodationPin from '@assets/svg/map-pin/accommodation.svg?rect';
import CafePin from '@assets/svg/map-pin/cafe.svg?rect';
import OtherPin from '@assets/svg/map-pin/other.svg?rect';
import RestaurantPin from '@assets/svg/map-pin/restaurant.svg?rect';
import { colors, spacing, typography } from '@sopt-mds/design-tokens';
import { type MouseEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { styled } from 'stitches.config';

import type { MapInstance, PinPlace } from './types';

const PIN_ICONS = {
  FOOD: RestaurantPin,
  CAFE: CafePin,
  ETC: OtherPin,
  ACCOMMODATION: AccommodationPin,
};

// yAnchor는 오버레이에서 장소 좌표에 맞출 높이예요. (0: 맨 위, 0.5: 가운데, 1: 맨 아래)
// 핀의 뾰족한 끝이 좌표를 가리키도록 맨 아래를 맞춰요.
const PIN_TIP_Y_ANCHOR = 1;

const SELECTED_PIN_MAP_LEVEL = 3;
const ZOOM_ANIMATION_DURATION_MS = 400;

interface PlacePinProps {
  map: MapInstance;
  place: PinPlace;
  isSelected: boolean;
  onSelect: (placeId: number) => void;
}

export default function PlacePin({ map, place, isSelected, onSelect }: PlacePinProps) {
  const [content] = useState(() => document.createElement('div'));
  const { id, placeName, latitude, longitude } = place;
  const Icon = PIN_ICONS[place.category];

  useEffect(
    function attachPlaceOverlay() {
      const maps = window.kakao?.maps;
      if (!maps) return;

      const overlay = new maps.CustomOverlay({
        map,
        position: new maps.LatLng(latitude, longitude),
        content,
        clickable: true,
        yAnchor: PIN_TIP_Y_ANCHOR,
      });

      return () => overlay.setMap(null);
    },
    [map, latitude, longitude, content],
  );

  function handlePinClick(event: MouseEvent<HTMLButtonElement>) {
    if (isSelected) {
      event.currentTarget.focus({ preventScroll: true });
      onSelect(id);
      return;
    }

    const maps = window.kakao?.maps;
    if (maps) {
      const position = new maps.LatLng(latitude, longitude);

      if (map.getLevel() === SELECTED_PIN_MAP_LEVEL) {
        map.panTo(position);
      } else {
        const panToPinAfterZoom = () => {
          maps.event.removeListener(map, 'idle', panToPinAfterZoom);
          map.panTo(position);
        };

        maps.event.addListener(map, 'idle', panToPinAfterZoom);
        map.setLevel(SELECTED_PIN_MAP_LEVEL, {
          anchor: position,
          animate: { duration: ZOOM_ANIMATION_DURATION_MS },
        });
      }
    }
    onSelect(id);
  }

  return createPortal(
    <SPin type='button' aria-label={placeName} aria-pressed={isSelected} onClick={handlePinClick}>
      <Icon aria-hidden='true' />
      {isSelected && <SPlaceName>{placeName}</SPlaceName>}
    </SPin>,
    content,
  );
}

const SPin = styled('button', {
  'display': 'block',
  'position': 'relative',
  'width': '32px',
  'height': '38px',
  'padding': 0,
  'border': 0,
  'background': 'transparent',
  'cursor': 'pointer',
  '&[aria-pressed="true"] svg': {
    transform: 'scale(1.2)',
    transformOrigin: 'bottom center',
  },
  '&:focus-visible': {
    outline: '2px solid currentColor',
  },
});

const SPlaceName = styled('span', {
  ...typography.label3,
  position: 'absolute',
  top: '100%',
  left: '50%',
  transform: 'translateX(-50%)',
  marginTop: spacing.s2,
  color: colors.base.gray900,
  whiteSpace: 'nowrap',
});
