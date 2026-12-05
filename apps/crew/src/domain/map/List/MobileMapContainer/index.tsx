import {
  getMapListPage,
  mapListQueryOption,
  TAKES_PER_PAGE,
  useMapFilterParams,
  useMapListInfiniteQueryOption,
  useMapMarkersQueryOption,
} from '@api/map/query';
import Filter from '@domain/map/Filter';
import KakaoMap from '@domain/map/KakaoMap';
import { toPinPlaces } from '@domain/map/KakaoMap/toPinPlaces';
import { useInfiniteScroll } from '@hook/useInfiniteScroll';
import {
  usePrefetchQuery,
  useQuery,
  useQueryClient,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import MapList from '../MapList';

const MobileMapContainer = () => {
  const queryClient = useQueryClient();
  const filterParams = useMapFilterParams();
  const markersQueryOption = useMapMarkersQueryOption();
  usePrefetchQuery(markersQueryOption);
  const { data, fetchNextPage, hasNextPage } = useSuspenseInfiniteQuery(useMapListInfiniteQueryOption());
  const {
    data: { markers },
  } = useSuspenseQuery(markersQueryOption);
  const [selection, setSelection] = useState<{ placeId: number; highlightCard: boolean }>();
  const [pinnedPlaceId, setPinnedPlaceId] = useState<number>();
  const latestPinRequestId = useRef<number>();

  const ref = useInfiniteScroll({ hasNextPage, fetchNextPage });

  const allMaps = data.pages.flatMap((page) => page.soptMaps);
  const totalCount = data.pages[0]?.meta.itemCount ?? 0;

  const pageQueryOfMarker = (order = 0) =>
    mapListQueryOption({ ...filterParams, take: TAKES_PER_PAGE, page: getMapListPage(order) });

  const pinnedMarker = markers.find((marker) => marker.id === pinnedPlaceId);
  const { data: pinnedPage } = useQuery({
    ...pageQueryOfMarker(pinnedMarker?.order),
    enabled: pinnedMarker !== undefined,
  });
  const pinnedPlace = pinnedMarker && pinnedPage?.soptMaps.find((place) => place.id === pinnedPlaceId);
  const places = pinnedPlace ? [pinnedPlace, ...allMaps.filter((place) => place.id !== pinnedPlaceId)] : allMaps;

  async function selectPin(placeId: number) {
    latestPinRequestId.current = placeId;

    if (selection?.placeId === placeId && selection.highlightCard && pinnedPlaceId === placeId) {
      setSelection({ placeId, highlightCard: false });
      return;
    }

    const marker = markers.find((marker) => marker.id === placeId);
    const page = await queryClient.ensureQueryData(pageQueryOfMarker(marker?.order)).catch(() => undefined);

    if (!page || latestPinRequestId.current !== placeId) return;

    flushSync(() => {
      setSelection({ placeId, highlightCard: true });
      setPinnedPlaceId(placeId);
    });

    document.getElementById(`select-map-place-${placeId}`)?.focus({ preventScroll: true });
  }

  return (
    <>
      <Filter placeCount={totalCount} />
      <KakaoMap places={toPinPlaces(markers, places)} selectedPlaceId={selection?.placeId} onSelectPlace={selectPin} />
      <MapList
        mapList={places}
        selectedPlaceId={selection?.highlightCard ? selection.placeId : undefined}
        onSelectPlace={(placeId) => setSelection({ placeId, highlightCard: true })}
      />

      <div ref={ref} style={{ height: 20 }} />
    </>
  );
};

export default MobileMapContainer;
