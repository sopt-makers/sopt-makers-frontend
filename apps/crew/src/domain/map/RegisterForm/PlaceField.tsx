import { spacing } from '@sopt-mds/design-tokens';
import { SearchField, TextField } from '@sopt-mds/ui';
import { useFormContext } from 'react-hook-form';
import { styled } from 'stitches.config';

import { SDescription, SField, SFieldHeader, SLabel, SRequired } from './style';
import type { RegisterFormValues } from './values';

const PlaceField = () => {
  const { register } = useFormContext<RegisterFormValues>();

  return (
    <SField role='group' aria-labelledby='map-place-label'>
      <SFieldHeader>
        <SLabel id='map-place-label'>
          장소 <SRequired aria-hidden>*</SRequired>
        </SLabel>
        <SDescription>지도에 표시될 장소를 선택한 후, 상세 주소를 입력해 주세요.</SDescription>
      </SFieldHeader>
      <SPlaceInputs>
        <SearchField {...register('placeQuery')} placeholder='장소 검색' aria-label='장소 검색' autoComplete='off' />
        <TextField {...register('detailAddress')} placeholder='상세 주소 입력' aria-label='상세 주소 입력' />
      </SPlaceInputs>
    </SField>
  );
};

export default PlaceField;

const SPlaceInputs = styled('div', { display: 'flex', flexDirection: 'column', gap: spacing.s6 });
