import { getMapListPage, useMapListQueryOption, useMapMarkersQueryOption } from '@api/map/query';
import Filter from '@domain/map/Filter';
import KakaoMap from '@domain/map/KakaoMap';
import { toPinPlaces } from '@domain/map/KakaoMap/toPinPlaces';
import Pagination from '@domain/map/Pagination';
import { usePageParams } from '@hook/queryString/custom';
import { usePrefetchQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { styled } from 'stitches.config';

import MapList from '../MapList';

function scrollToCard(placeId: number) {
  const card = document.getElementById(`map-place-${placeId}`);
  card?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return card !== null;
}

const DesktopMapContainer = () => {
  const markersQueryOption = useMapMarkersQueryOption();
  usePrefetchQuery(markersQueryOption);
  const { data: mapList } = useSuspenseQuery(useMapListQueryOption());
  const {
    data: { markers },
  } = useSuspenseQuery(markersQueryOption);
  const { value: page, setValue: setPage } = usePageParams();
  const [selectedPlaceId, setSelectedPlaceId] = useState<number>();
  const pendingScrollPlaceId = useRef<number>();
  const currentPage = Number(page) || 1;

  useEffect(
    function scrollToSelectedCardOnNewPage() {
      const placeId = pendingScrollPlaceId.current;
      if (placeId !== undefined && scrollToCard(placeId)) pendingScrollPlaceId.current = undefined;
    },
    [mapList],
  );

  function selectPin(placeId: number) {
    if (selectedPlaceId === placeId) {
      pendingScrollPlaceId.current = undefined;
      setSelectedPlaceId(undefined);
      return;
    }

    setSelectedPlaceId(placeId);
    const marker = markers.find((marker) => marker.id === placeId);
    const targetPage = getMapListPage(marker?.order ?? 0);
    if (targetPage === currentPage) {
      scrollToCard(placeId);
      return;
    }
    pendingScrollPlaceId.current = placeId;
    setPage(targetPage);
  }

  return (
    <>
      <Filter placeCount={mapList.meta.itemCount} />
      <KakaoMap
        places={toPinPlaces(markers, mapList.soptMaps)}
        selectedPlaceId={selectedPlaceId}
        onSelectPlace={selectPin}
      />
      <MapList mapList={mapList.soptMaps} selectedPlaceId={selectedPlaceId} onSelectPlace={setSelectedPlaceId} />

      <SPageWrapper>
        <Pagination totalPageLength={mapList.meta.pageCount} currentPage={currentPage} onPageChange={setPage} />
      </SPageWrapper>
    </>
  );
};

export default DesktopMapContainer;

const SPageWrapper = styled('div', {
  'mt': '$120',
  'mb': '$80',

  '@mobile': {
    mb: '$60',
  },
});
