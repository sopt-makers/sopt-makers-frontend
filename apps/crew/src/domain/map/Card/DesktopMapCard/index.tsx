import type { mapData } from '@api/map/type';
import { colors, radius, spacing, typography } from '@sopt-mds/design-tokens';
import { IconChevronRight, IconLink, IconThumbsUpOutlined } from '@sopt-mds/icons';
import { ActionButton, ReactionButton, Tag } from '@sopt-mds/ui';
import { styled } from 'stitches.config';

import MapTag from '../MapTag';
import { formatStaySummary, hasPlaceLink, ReviewItems } from '../placeInfo';

interface DesktopMapCardProps {
  onDelete: () => void;
  onEdit: () => void;
  onLinkClick: () => void;
  onReservationClick: () => void;
  onRecommendClick: (mapId: number) => void;
  onSelect: () => void;
  selected?: boolean;
  mapData: mapData;
}

const DesktopMapCard = ({
  onDelete,
  onEdit,
  onLinkClick,
  onReservationClick,
  onRecommendClick,
  onSelect,
  selected,
  mapData,
}: DesktopMapCardProps) => {
  const staySummary = formatStaySummary(mapData);

  return (
    <>
      <SContainer data-selected={selected}>
        <SSelectButton
          type='button'
          aria-label={`${mapData.placeName} 선택`}
          aria-pressed={selected}
          onClick={onSelect}
        />
        <SSummary>
          <SHeading>
            {mapData.isCreator && <Tag>내가 등록한 장소</Tag>}
            {mapData.mapTags.map((tag) => (
              <MapTag key={tag} tag={tag} size='medium' />
            ))}
            <strong>{mapData.placeName}</strong>
            <SSubwayStation>{mapData.subwayStationNames.join(', ')}</SSubwayStation>
          </SHeading>
          {staySummary && <p>{staySummary}</p>}
        </SSummary>

        <SLinkWrapper>
          {mapData.reservationLink && (
            <ReactionButton
              size='medium'
              leftAddon={<IconLink />}
              rightAddon={<IconChevronRight />}
              onClick={onReservationClick}
            >
              예약 바로가기
            </ReactionButton>
          )}
          {hasPlaceLink(mapData) && (
            <ReactionButton
              size='medium'
              leftAddon={<IconLink />}
              rightAddon={<IconChevronRight />}
              onClick={onLinkClick}
            >
              장소 바로가기
            </ReactionButton>
          )}
        </SLinkWrapper>
        <SReview>
          <ReviewItems mapData={mapData} />
        </SReview>

        <SRecommendButtonWrapper>
          <ReactionButton
            size='medium'
            leftAddon={<IconThumbsUpOutlined />}
            selected={mapData.isRecommended}
            count={mapData.recommendCount || undefined}
            onClick={() => onRecommendClick(mapData.id)}
          >
            나도 추천해요
          </ReactionButton>
        </SRecommendButtonWrapper>
      </SContainer>

      {mapData.isCreator && (
        <SEditButtonWrapper>
          <ActionButton variant='secondary' size='small' onClick={onDelete}>
            삭제
          </ActionButton>
          <ActionButton size='small' onClick={onEdit}>
            수정
          </ActionButton>
        </SEditButtonWrapper>
      )}
    </>
  );
};

const SContainer = styled('article', {
  'position': 'relative',
  'display': 'grid',
  'gridTemplateColumns': 'minmax(0, 1fr) auto',
  'gridTemplateAreas': '"summary links" "divider divider" "review recommend"',
  'alignItems': 'center',
  'rowGap': spacing.s14,
  'columnGap': spacing.s16,
  'padding': `${spacing.s16} ${spacing.s24}`,
  'background': colors.base.gray950,
  'border': `1px solid ${colors.base.gray800}`,
  'borderRadius': radius.r8,
  '&::before': {
    content: '""',
    gridArea: 'divider',
    height: '1px',
    background: colors.base.gray800,
  },
  '@media (hover: hover)': {
    '&:hover:not([data-selected=true]):not(:focus-within)': {
      background: colors.base.gray900,
    },
  },
  '&[data-selected=true], &:focus-within': {
    borderColor: colors.stroke.neutral.defaultFocused,
  },
});

// 링크·추천 버튼은 position: relative로 이 선택 버튼 위에 올라와요.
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
  ...typography.body1,
  color: colors.base.gray100,
});

const SHeading = styled('div', {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: spacing.s8,
  ...typography.title4,
  color: colors.base.gray10,
});

const SSubwayStation = styled('span', {
  ...typography.label2,
  color: colors.base.gray300,
});

const SLinkWrapper = styled('div', {
  gridArea: 'links',
  position: 'relative',
  justifySelf: 'end',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'end',
  gap: spacing.s6,
});

const SReview = styled('dl', {
  'gridArea': 'review',
  'display': 'grid',
  'gridTemplateColumns': '56px minmax(0, 1fr)',
  'columnGap': spacing.s12,
  'rowGap': spacing.s4,
  ...typography.body1,
  'color': colors.base.gray100,
  '& dt': {
    color: colors.base.gray300,
  },
  '& dd': {
    margin: 0,
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
});

const SRecommendButtonWrapper = styled('div', {
  gridArea: 'recommend',
  position: 'relative',
  justifySelf: 'end',
});

const SEditButtonWrapper = styled('div', {
  'display': 'flex',
  'justifyContent': 'flex-end',
  'gap': spacing.s8,
  'marginTop': spacing.s8,
  '& button': {
    width: '108px',
  },
  '& button:first-child': {
    width: '107px',
  },
});

export default DesktopMapCard;
