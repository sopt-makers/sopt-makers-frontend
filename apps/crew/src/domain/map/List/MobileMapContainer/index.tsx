import { useMapListInfiniteQueryOption, useMapMarkersQueryOption } from '@api/map/query';
import Filter from '@domain/map/Filter';
import KakaoMap from '@domain/map/KakaoMap';
import { useInfiniteScroll } from '@hook/useInfiniteScroll';
import { spacing } from '@sopt-mds/design-tokens';
import { usePrefetchQuery, useQuery, useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { styled } from 'stitches.config';

import MapList from '../MapList';

const MobileMapContainer = () => {
  const markersQueryOption = useMapMarkersQueryOption();
  usePrefetchQuery(markersQueryOption);
  const { data, fetchNextPage, hasNextPage, isFetchNextPageError } = useSuspenseInfiniteQuery(
    useMapListInfiniteQueryOption(),
  );
  const markers = useQuery(markersQueryOption).data?.markers;
  const [selectedPlace, setSelectedPlace] = useState<{ id: number; source: 'pin' | 'card' | 'mapOnly' }>();
  const pendingCard = useRef<number>();
  const listRef = useRef<HTMLDivElement>(null);
  const ref = useInfiniteScroll({ hasNextPage, fetchNextPage });

  useEffect(
    function scrollListToSelectedPin() {
      const id = pendingCard.current;
      const list = listRef.current;
      if (id === undefined || !list) return;

      const card = document.getElementById(`map-place-${id}`);
      if (card) {
        list.scrollTop = card.offsetTop;
        document.getElementById(`select-map-place-${id}`)?.focus({ preventScroll: true });
        pendingCard.current = undefined;
      } else if (hasNextPage && markers?.some((marker) => marker.id === id) && !isFetchNextPageError) {
        void fetchNextPage({ cancelRefetch: false });
      } else {
        pendingCard.current = undefined;
      }
    },
    [selectedPlace, data, markers, hasNextPage, isFetchNextPageError, fetchNextPage],
  );

  function selectPin(id: number) {
    const isRepeatedPin = selectedPlace?.id === id && selectedPlace.source === 'pin';
    pendingCard.current = isRepeatedPin ? undefined : id;
    setSelectedPlace({ id, source: isRepeatedPin ? 'mapOnly' : 'pin' });
  }

  function selectCard(id: number) {
    pendingCard.current = undefined;
    setSelectedPlace({ id, source: 'card' });
  }

  return (
    <>
      <Filter placeCount={data.pages[0]?.meta.itemCount ?? 0} />
      <KakaoMap markers={markers ?? []} selectedPlace={selectedPlace} onSelectPlace={selectPin} />
      <SListViewport ref={listRef}>
        <MapList
          mapList={data.pages.flatMap((page) => page.soptMaps)}
          selectedPlaceId={selectedPlace?.source === 'mapOnly' ? undefined : selectedPlace?.id}
          onSelectPlace={selectCard}
        />
        <div ref={ref} />
      </SListViewport>
    </>
  );
};

const SListViewport = styled('div', {
  'position': 'relative',
  'maxHeight': '50dvh',
  'overflowY': 'auto',
  'marginTop': spacing.s16,
  '& > ul': {
    marginBlock: 0,
  },
  '& > ul:has(article[data-selected=true]) > li:last-child': {
    minHeight: '50dvh',
  },
});

export default MobileMapContainer;
