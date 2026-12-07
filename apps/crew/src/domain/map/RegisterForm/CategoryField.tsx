import { useDisplay } from '@hook/useDisplay';
import { spacing } from '@sopt-mds/design-tokens';
import { Chip } from '@sopt-mds/ui';
import { useController, useFormContext } from 'react-hook-form';
import { styled } from 'stitches.config';

import { SDescription, SField, SFieldHeader, SLabel, SRequired } from './style';
import type { RegisterFormValues } from './values';
import { MAP_CATEGORIES } from './values';

const CategoryField = () => {
  const { clearErrors } = useFormContext<RegisterFormValues>();
  const { isMobile } = useDisplay();
  const { field } = useController<RegisterFormValues, 'category'>({ name: 'category' });

  return (
    <SField role='group' aria-labelledby='map-category-label' css={{ gap: spacing.s12 }}>
      <SFieldHeader>
        <SLabel id='map-category-label'>
          장소 태그 <SRequired aria-hidden>*</SRequired>
        </SLabel>
        <SDescription>장소 카테고리를 선택해 주세요.</SDescription>
      </SFieldHeader>
      <SChips>
        {MAP_CATEGORIES.map(({ value, label }) => (
          <Chip.Toggle
            key={value}
            size={isMobile ? 'small' : 'medium'}
            type='outlined'
            checked={field.value === value}
            onCheckedChange={() => {
              field.onChange(value);
              clearErrors(
                value === 'ACCOMMODATION'
                  ? 'description'
                  : ['capacity', 'nights', 'totalPriceInManwon', 'goodPoint', 'badPoint', 'reservationLink'],
              );
            }}
            onBlur={field.onBlur}
          >
            {label}
          </Chip.Toggle>
        ))}
      </SChips>
    </SField>
  );
};

export default CategoryField;

const SChips = styled('div', { display: 'flex', flexWrap: 'wrap', gap: spacing.s8 });
