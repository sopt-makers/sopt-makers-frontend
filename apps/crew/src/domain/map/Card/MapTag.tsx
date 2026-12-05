import { getCategoryLabel } from '@api/map/constant';
import type { mapData } from '@api/map/type';
import { colors } from '@sopt-mds/design-tokens';
import { Tag } from '@sopt-mds/ui';
import { styled } from 'stitches.config';

type MapTagType = NonNullable<mapData['mapTags']>[number];

interface MapTagProps {
  tag: MapTagType;
  size: 'small' | 'medium';
}

function MapTag({ tag, size }: MapTagProps) {
  return (
    <SMapTag mapTag={tag} size={size}>
      {getCategoryLabel(tag)}
    </SMapTag>
  );
}

export default MapTag;

const SMapTag = styled(Tag, {
  variants: {
    mapTag: {
      CAFE: {
        '&&': {
          color: colors.base.orange400,
          backgroundColor: colors.base.orange950,
        },
      },
      FOOD: {
        '&&': {
          color: colors.base.green400,
          backgroundColor: colors.base.green950,
        },
      },
      ETC: {
        '&&': {
          color: colors.base.blue400,
          backgroundColor: colors.base.blue900,
        },
      },
      ACCOMMODATION: {
        '&&': {
          color: colors.base.red400,
          backgroundColor: colors.base.red950,
        },
      },
    },
  },
});
