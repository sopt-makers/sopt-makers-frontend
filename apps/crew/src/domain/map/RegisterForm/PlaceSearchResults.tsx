import { colors, radius, spacing, typography } from '@sopt-mds/design-tokens';
import { useEffect, useRef } from 'react';
import { styled } from 'stitches.config';

import type { PlaceSearchOption } from './searchPlaces';

interface PlaceSearchResultsProps {
  id: string;
  options: PlaceSearchOption[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  onSelect: (option: PlaceSearchOption) => void;
}

const PlaceSearchResults = ({ id, options, activeIndex, onActiveChange, onSelect }: PlaceSearchResultsProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const option = list?.children.item(activeIndex);
    if (!list || !(option instanceof HTMLElement)) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [activeIndex]);

  return (
    <SResults ref={listRef} id={id} role='listbox' aria-label='장소 및 주소 검색 결과'>
      {options.map((option, index) => (
        <SOption
          key={option.id}
          id={`${id}-${index}`}
          type='button'
          role='option'
          tabIndex={-1}
          aria-selected={activeIndex === index}
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => onActiveChange(index)}
          onClick={() => onSelect(option)}
        >
          <SName>{option.name}</SName>
          <SAddress>{option.roadAddress}</SAddress>
        </SOption>
      ))}
    </SResults>
  );
};

export default PlaceSearchResults;

const SResults = styled('div', {
  'position': 'relative',
  'height': '170px',
  'overflowY': 'auto',
  'overscrollBehavior': 'contain',
  'padding': spacing.s8,
  'border': `1px solid ${colors.stroke.neutral.subtle}`,
  'borderRadius': '13px',
  'background': colors.bg.layer.basement,
  'colorScheme': 'dark',
  'scrollbarWidth': 'thin',
  'scrollbarColor': `${colors.fg.neutral.subtle} ${colors.bg.layer.default}`,
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: colors.bg.layer.default,
    borderRadius: radius.r8,
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: colors.fg.neutral.subtle,
    borderRadius: radius.r8,
  },
});

const SOption = styled('button', {
  'display': 'flex',
  'flexDirection': 'column',
  'width': '100%',
  'padding': '8px 12px',
  'borderRadius': radius.r8,
  'textAlign': 'left',
  '&:hover, &[aria-selected=true]': { background: colors.bg.layer.default },
});

const SName = styled('span', { ...typography.body1, color: colors.fg.neutral.bold, overflowWrap: 'anywhere' });
const SAddress = styled('span', { ...typography.body3, color: colors.fg.neutral.subtle, overflowWrap: 'anywhere' });
