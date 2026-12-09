import type { mapData } from '@api/map/type';
import MobileBottomSheet from '@domain/map/BottomSheet';
import { colors, radius, spacing, typography } from '@sopt-mds/design-tokens';
import { IconDotsVertical, IconLink, IconThumbsUpOutlined } from '@sopt-mds/icons';
import { ReactionButton, Tag } from '@sopt-mds/ui';
import { useState } from 'react';
import { styled } from 'stitches.config';

import MapTag from '../MapTag';
import { formatStaySummary, hasPlaceLink, ReviewItems } from '../placeInfo';

interface MobileMapCardProps {
  onDelete: () => void;
  onEdit: () => void;
  onLinkClick: () => void;
  onReservationClick: () => void;
  onRecommendClick: (mapId: number) => void;
  onSelect: () => void;
  selected?: boolean;
  mapData: mapData;
}

const MobileMapCard = ({
  onDelete,
  onEdit,
  onLinkClick,
  onReservationClick,
  onRecommendClick,
  onSelect,
  selected,
  mapData,
}: MobileMapCardProps) => {
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const staySummary = formatStaySummary(mapData);

  const handleMoreClick = () => {
    setIsBottomSheetOpen(true);
  };

  const handleCloseBottomSheet = () => {
    setIsBottomSheetOpen(false);
  };

  const handleEdit = () => {
    setIsBottomSheetOpen(false);
    onEdit();
  };

  const handleDelete = () => {
    setIsBottomSheetOpen(false);
    onDelete();
  };

  return (
    <>
      <SContainer data-selected={selected} data-owner={mapData.isCreator}>
        <SSelectButton
          id={`select-map-place-${mapData.id}`}
          type='button'
          aria-label={`${mapData.placeName} 선택`}
          aria-pressed={selected}
          onClick={onSelect}
        />

        <SSummary>
          <SHeading>
            {mapData.isCreator && <Tag size='small'>내가 등록한 장소</Tag>}
            {mapData.mapTags.map((tag) => (
              // TODO: MapTag가 한개만 들어갈텐데 mapTags로 되어있는 이유 확인 해봐야됨. 폼으로는 한개만 보냄.
              <MapTag key={tag} tag={tag} size='small' />
            ))}
            <strong>{mapData.placeName}</strong>
            <SSubwayStation>{mapData.subwayStationNames.join(', ')}</SSubwayStation>
          </SHeading>
          {staySummary && <p>{staySummary}</p>}
        </SSummary>
        <SReview>
          <ReviewItems mapData={mapData} />
        </SReview>

        <SRecommendButtonWrapper>
          <ReactionButton
            size='small'
            leftAddon={<IconThumbsUpOutlined />}
            aria-label='나도 추천해요'
            selected={mapData.isRecommended}
            count={mapData.recommendCount || undefined}
            onClick={() => onRecommendClick(mapData.id)}
          />
        </SRecommendButtonWrapper>

        <SLinkWrapper>
          {mapData.reservationLink && (
            <ReactionButton size='small' leftAddon={<IconLink />} onClick={onReservationClick}>
              예약 바로가기
            </ReactionButton>
          )}
          {hasPlaceLink(mapData) && (
            <ReactionButton size='small' leftAddon={<IconLink />} onClick={onLinkClick}>
              장소 바로가기
            </ReactionButton>
          )}
        </SLinkWrapper>

        {mapData.isCreator && (
          <SMoreButton type='button' aria-label='장소 수정 및 삭제' onClick={handleMoreClick}>
            <IconDotsVertical />
          </SMoreButton>
        )}
      </SContainer>

      <MobileBottomSheet
        isOpen={isBottomSheetOpen}
        onClose={handleCloseBottomSheet}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  );
};

const SContainer = styled('article', {
  'position': 'relative',
  'display': 'grid',
  'gridTemplateColumns': 'auto minmax(0, 1fr)',
  'gridTemplateAreas': '"summary summary" "review review" "recommend links"',
  'alignItems': 'center',
  'gap': spacing.s12,
  'padding': spacing.s16,
  'background': colors.base.gray950,
  'border': `1px solid ${colors.base.gray600}`,
  'borderRadius': radius.r16,
  '@media (hover: hover)': {
    '&:hover:not([data-selected=true]):not(:focus-within)': {
      background: colors.base.gray900,
    },
  },
  '&[data-selected=true], &:focus-within': {
    borderColor: colors.base.gray300,
  },
  '&[data-owner=true] > div:first-of-type': {
    paddingRight: spacing.s32,
  },
});

const SSelectButton = styled('button', {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  borderRadius: 'inherit',
  cursor: 'pointer',
  background: 'transparent',
});

const SSummary = styled('div', {
  gridArea: 'summary',
  display: 'grid',
  gap: spacing.s8,
  ...typography.body2,
  color: colors.base.gray100,
});

const SHeading = styled('div', {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: spacing.s8,
  ...typography.title5,
  color: colors.base.gray10,
});

const SSubwayStation = styled('span', {
  ...typography.body2,
  color: colors.base.gray300,
});

const SReview = styled('dl', {
  'gridArea': 'review',
  'display': 'grid',
  'gridTemplateColumns': 'auto minmax(0, 1fr)',
  'columnGap': spacing.s12,
  'rowGap': spacing.s4,
  'padding': spacing.s16,
  ...typography.body3,
  'color': colors.base.gray100,
  'background': colors.base.gray900,
  'borderRadius': radius.r8,
  '& dt': {
    color: colors.base.gray300,
  },
  '& dd': {
    margin: 0,
    minWidth: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
});

const SRecommendButtonWrapper = styled('div', {
  gridArea: 'recommend',
  position: 'relative',
  justifySelf: 'start',
});

const SLinkWrapper = styled('div', {
  gridArea: 'links',
  position: 'relative',
  justifySelf: 'end',
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: spacing.s4,
});

const SMoreButton = styled('button', {
  position: 'absolute',
  right: spacing.s16,
  top: spacing.s16,
  width: spacing.s24,
  height: spacing.s24,
  color: colors.base.gray100,
});

export default MobileMapCard;
