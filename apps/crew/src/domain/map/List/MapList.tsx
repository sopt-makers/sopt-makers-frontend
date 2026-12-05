import type { mapData } from '@api/map/type';
import MapCard from '@domain/map/Card/index';
import { spacing } from '@sopt-mds/design-tokens';
import { styled } from 'stitches.config';

interface MapListProps {
  mapList: mapData[];
  selectedPlaceId?: number;
  onSelectPlace: (placeId: number) => void;
}

const MapList = ({ mapList, selectedPlaceId, onSelectPlace }: MapListProps) => {
  return (
    <SCardWrapper>
      {mapList.map((mapData) => (
        <MapCard
          key={mapData.id}
          mapData={mapData}
          selected={mapData.id !== undefined && mapData.id === selectedPlaceId}
          onSelect={() => {
            if (mapData.id !== undefined) onSelectPlace(mapData.id);
          }}
        />
      ))}
    </SCardWrapper>
  );
};

const SCardWrapper = styled('ul', {
  'display': 'flex',
  'flexDirection': 'column',
  'gap': spacing.s16,
  'mt': '$24',

  '@mobile': {
    gap: spacing.s8,
    mt: '$16',
    mb: '$40',
  },
});

export default MapList;
