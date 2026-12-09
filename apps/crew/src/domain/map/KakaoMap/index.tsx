import type { GetMapMarkers } from '@api/map/type';
import { useStationKeywordParams } from '@hook/queryString/custom';
import { colors, radius, spacing } from '@sopt-mds/design-tokens';
import { ErrorBoundary, useErrorBoundary } from '@suspensive/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { styled } from 'stitches.config';

import { loadKakaoMapsSdk } from './loadKakaoMapsSdk';
import PlacePin from './PlacePin';
import { searchStationPosition } from './searchStationPosition';
import { toPinPlaces } from './toPinPlaces';
import type { KakaoMaps, MapInstance } from './types';

const SELECTED_PIN_MAP_LEVEL = 3;
const ZOOM_ANIMATION_DURATION_MS = 400;

interface KakaoMapProps {
  markers: GetMapMarkers['response']['markers'];
  selectedPlace?: { id: number };
  onSelectPlace: (placeId: number) => void;
}

const seoulCityHall = { latitude: 37.5665, longitude: 126.978 };

function KakaoMapView({ markers, selectedPlace, onSelectPlace }: KakaoMapProps) {
  const [loadedMap, setLoadedMap] = useState<{ map: MapInstance; maps: KakaoMaps }>();
  const map = loadedMap?.map;
  const containerRef = useRef<HTMLDivElement>(null);
  const { setError } = useErrorBoundary();
  const { value: stationKeyword } = useStationKeywordParams();

  const places = useMemo(() => toPinPlaces(markers), [markers]);
  const selectedPin = places.find((place) => place.id === selectedPlace?.id);

  useEffect(
    function centerMapOnSelectedPin() {
      if (!loadedMap || !selectedPin) return;
      const { map, maps } = loadedMap;
      const position = new maps.LatLng(selectedPin.latitude, selectedPin.longitude);
      if (map.getLevel() === SELECTED_PIN_MAP_LEVEL) {
        map.panTo(position);
        return;
      }

      const panAfterZoom = () => {
        maps.event.removeListener(map, 'idle', panAfterZoom);
        map.panTo(position);
      };
      maps.event.addListener(map, 'idle', panAfterZoom);
      map.setLevel(SELECTED_PIN_MAP_LEVEL, {
        anchor: position,
        animate: { duration: ZOOM_ANIMATION_DURATION_MS },
      });
      return () => maps.event.removeListener(map, 'idle', panAfterZoom);
    },
    [loadedMap, selectedPlace, selectedPin],
  );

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

  useEffect(() => {
    let cancelled = false;
    void loadKakaoMapsSdk()
      .then((maps) => {
        const container = containerRef.current;
        if (cancelled || !container) return;
        setLoadedMap({
          maps,
          map: new maps.Map(container, {
            center: new maps.LatLng(seoulCityHall.latitude, seoulCityHall.longitude),
            level: 6,
          }),
        });
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(new Error('카카오맵을 불러오지 못했어요.', { cause }));
      });
    return () => {
      cancelled = true;
    };
  }, [setError]);

  return (
    <>
      <SMap ref={containerRef} role='region' aria-label='솝맵 지도' />
      {map &&
        places.map((place) => (
          <PlacePin
            key={place.id}
            map={map}
            place={place}
            isSelected={selectedPlace?.id === place.id}
            onSelect={onSelectPlace}
          />
        ))}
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
