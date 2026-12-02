import { useStationKeywordParams } from '@hook/queryString/custom';
import { colors, radius, spacing } from '@sopt-mds/design-tokens';
import { ErrorBoundary, useErrorBoundary } from '@suspensive/react';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { styled } from 'stitches.config';

import PlacePin from './PlacePin';
import { searchStationPosition } from './searchStationPosition';
import type { MapInstance, PinPlace } from './types';

interface KakaoMapProps {
  places?: readonly PinPlace[];
  selectedPlaceId?: number;
  onSelectPlace?: (placeId: number) => void;
}

const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;
const seoulCityHall = { latitude: 37.5665, longitude: 126.978 };

function KakaoMapView({ places, selectedPlaceId, onSelectPlace }: KakaoMapProps) {
  const [map, setMap] = useState<MapInstance | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { setError } = useErrorBoundary();
  const { value: stationKeyword } = useStationKeywordParams();

  useEffect(
    function moveCenterToSearchedStation() {
      if (!map || !stationKeyword) return;

      // 검색 응답은 요청한 순서대로 오지 않을 수 있어서 마지막 검색어의 응답만 지도에 반영해요.
      let isLatestSearch = true;

      void searchStationPosition(stationKeyword).then((position) => {
        if (isLatestSearch && position) map.panTo(position);
      });

      return () => {
        isLatestSearch = false;
      };
    },
    [map, stationKeyword],
  );

  if (!appKey) throw new Error('카카오맵 JavaScript 키가 설정되지 않았어요.');

  async function initializeMap() {
    const maps = window.kakao?.maps;
    if (!maps) throw new Error('카카오맵 SDK를 사용할 수 없어요.');

    await new Promise<void>((resolve) => maps.load(resolve));
    const container = containerRef.current;
    if (!container) return;

    const instance = new maps.Map(container, {
      center: new maps.LatLng(seoulCityHall.latitude, seoulCityHall.longitude),
      level: 6,
    });
    setMap(instance);
  }

  function handleMapError(cause: unknown) {
    setError(new Error('카카오맵을 불러오지 못했어요.', { cause }));
  }

  return (
    <>
      <SMap ref={containerRef} role='region' aria-label='솝맵 지도' />
      {map &&
        onSelectPlace &&
        places?.map((place) => (
          <PlacePin
            key={place.id}
            map={map}
            place={place}
            isSelected={selectedPlaceId === place.id}
            onSelect={onSelectPlace}
          />
        ))}
      <Script
        id='kakao-maps-sdk'
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false&libraries=services`}
        onReady={() => void initializeMap().catch(handleMapError)}
        onError={handleMapError}
      />
    </>
  );
}

export default function KakaoMap(props: KakaoMapProps) {
  return (
    <ErrorBoundary fallback={<p role='status'>지도를 불러올 수 없어요.</p>}>
      <KakaoMapView {...props} />
    </ErrorBoundary>
  );
}

const SMap = styled('div', {
  'height': '480px',
  'marginTop': spacing.s24,
  'border': `2px solid ${colors.stroke.neutral.defaultFocused}`,
  'borderRadius': radius.r8,
  'overflow': 'hidden',

  '@mobile': {
    height: '240px',
    marginTop: spacing.s16,
    borderWidth: '1px',
  },
});
