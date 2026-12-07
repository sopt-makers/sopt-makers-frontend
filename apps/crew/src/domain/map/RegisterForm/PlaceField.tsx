import { colors, spacing, typography } from '@sopt-mds/design-tokens';
import { SearchField, TextField } from '@sopt-mds/ui';
import type { FocusEvent, KeyboardEvent } from 'react';
import { useId, useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { styled } from 'stitches.config';

import PlaceSearchResults from './PlaceSearchResults';
import type { PlaceSearchOption } from './searchPlaces';
import { SDescription, SField, SFieldHeader, SLabel, SRequired } from './style';
import { usePlaceSearch } from './usePlaceSearch';
import type { RegisterFormValues } from './values';

const PlaceField = () => {
  const {
    setValue,
    trigger,
    clearErrors,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();
  const { field } = useController<RegisterFormValues, 'placeQuery'>({ name: 'placeQuery' });
  const { field: addressField, fieldState } = useController<RegisterFormValues, 'roadAddress'>({
    name: 'roadAddress',
  });
  const { field: detailField, fieldState: detailState } = useController<RegisterFormValues, 'detailAddress'>({
    name: 'detailAddress',
  });
  const placeError = fieldState.error ?? errors.kakaoPlaceName ?? errors.kakaoLink;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();
  const errorId = useId();
  const { options, status, retry } = usePlaceSearch(field.value, open && !addressField.value);
  const showPanel = open && Boolean(field.value.trim()) && !addressField.value;
  const showResults = showPanel && status === 'success' && options.length > 0;

  const closeSearchPanel = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleFocus = () => {
    setOpen(true);
    setActiveIndex(-1);
  };

  const handleQueryChange = (value: string) => {
    setValue('kakaoPlaceName', '', { shouldDirty: true });
    setValue('kakaoLink', '', { shouldDirty: true });
    setValue('naverLink', '', { shouldDirty: true });
    setValue('roadAddress', '', { shouldDirty: true });
    clearErrors(['roadAddress', 'kakaoPlaceName', 'kakaoLink']);
    field.onChange(value);
    setOpen(Boolean(value.trim()));
    setActiveIndex(-1);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    closeSearchPanel();
    field.onBlur();
    addressField.onBlur();
    void trigger('roadAddress');
  };

  const handleSelectResult = (option: PlaceSearchOption) => {
    field.onChange(option.roadAddress);
    setValue('kakaoPlaceName', option.kakaoLink ? option.name : '', { shouldDirty: true });
    setValue('kakaoLink', option.kakaoLink, { shouldDirty: true });
    setValue('naverLink', '', { shouldDirty: true });
    setValue('roadAddress', option.roadAddress, { shouldDirty: true });
    void trigger(['roadAddress', 'kakaoPlaceName', 'kakaoLink']);
    closeSearchPanel();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSearchPanel();
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && showResults) {
      event.preventDefault();
      setActiveIndex((index) => {
        if (index < 0) return event.key === 'ArrowDown' ? 0 : options.length - 1;
        return (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      });
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const option = options[activeIndex];
      if (showResults && option) handleSelectResult(option);
      else if (!addressField.value) {
        setOpen(true);
        if (status === 'error') retry();
      }
    }
  };

  return (
    <SField role='group' aria-labelledby='map-place-label'>
      <SFieldHeader>
        <SLabel id='map-place-label'>
          장소 <SRequired aria-hidden>*</SRequired>
        </SLabel>
        <SDescription>지도에 표시될 장소를 선택한 후, 상세 주소를 입력해 주세요.</SDescription>
      </SFieldHeader>
      <SPlaceInputs>
        <SSearchContainer onBlur={handleBlur}>
          <SearchField
            ref={field.ref}
            name={field.name}
            value={field.value}
            placeholder='장소 검색'
            aria-label='장소 검색'
            role='combobox'
            aria-autocomplete='list'
            aria-required
            aria-expanded={showPanel}
            aria-controls={showResults ? listId : undefined}
            aria-activedescendant={showResults && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            aria-invalid={Boolean(placeError)}
            aria-describedby={placeError ? errorId : undefined}
            autoComplete='off'
            onValueChange={handleQueryChange}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
          />
          {showPanel && (
            <SDropdown>
              {showResults ? (
                <PlaceSearchResults
                  id={listId}
                  options={options}
                  activeIndex={activeIndex}
                  onActiveChange={setActiveIndex}
                  onSelect={handleSelectResult}
                />
              ) : (
                <SStatus role='status'>
                  {status === 'error'
                    ? '검색에 실패했어요. Enter 또는 검색 키로 다시 시도해 주세요.'
                    : status === 'success'
                      ? '도로명 주소가 있는 검색 결과가 없어요.'
                      : '검색 중이에요.'}
                </SStatus>
              )}
            </SDropdown>
          )}
        </SSearchContainer>
        {placeError && (
          <SError id={errorId} role='alert'>
            {placeError.message}
          </SError>
        )}
        <TextField
          {...detailField}
          errorMessage={detailState.error?.message}
          maxLength={100}
          placeholder='상세 주소 입력'
          aria-label='상세 주소 입력'
        />
      </SPlaceInputs>
    </SField>
  );
};

export default PlaceField;

const SPlaceInputs = styled('div', { display: 'flex', flexDirection: 'column', gap: spacing.s6 });

const SSearchContainer = styled('div', { position: 'relative', minWidth: 0 });
const SDropdown = styled('div', { position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 2 });

const SStatus = styled('div', {
  ...typography.body2,
  padding: spacing.s16,
  borderRadius: '13px',
  border: `1px solid ${colors.stroke.neutral.subtle}`,
  background: colors.bg.layer.basement,
  color: colors.fg.neutral.default,
});
const SError = styled('p', { ...typography.body3, color: colors.fg.danger.default });
