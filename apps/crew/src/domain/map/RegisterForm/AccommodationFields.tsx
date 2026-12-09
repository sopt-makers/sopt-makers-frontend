import { colors, spacing, typography } from '@sopt-mds/design-tokens';
import { IconInfoCircleOutlined } from '@sopt-mds/icons';
import { TextArea, TextField } from '@sopt-mds/ui';
import type { FocusEvent } from 'react';
import { useState } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { styled } from 'stitches.config';

import { STAY_PAIR_ERROR } from './schema';
import { SDescription, SField, SFieldHeader, SLabel } from './style';
import type { RegisterFormValues } from './values';

const AccommodationFields = () => {
  const {
    register,
    trigger,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();
  const [goodPoint, badPoint, reservationLink] = useWatch<
    RegisterFormValues,
    ['goodPoint', 'badPoint', 'reservationLink']
  >({ name: ['goodPoint', 'badPoint', 'reservationLink'] });
  const [isStayFocused, setIsStayFocused] = useState(false);
  const hasStayError =
    !isStayFocused &&
    (errors.nights?.message === STAY_PAIR_ERROR || errors.totalPriceInManwon?.message === STAY_PAIR_ERROR);

  const handleStayBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsStayFocused(false);
    void trigger(['nights', 'totalPriceInManwon']);
  };

  return (
    <>
      <SField role='group' aria-labelledby='map-guests-label'>
        <SFieldHeader>
          <SLabel id='map-guests-label'>숙박 인원</SLabel>
          <SDescription>본인을 포함해 실제로 함께 숙박한 인원을 입력해 주세요.</SDescription>
        </SFieldHeader>
        <SGuestInput>
          <NumberField name='capacity' label='숙박 인원' placeholder='인원' unit='명' />
        </SGuestInput>
      </SField>
      <SField
        role='group'
        aria-labelledby='map-stay-label'
        aria-describedby={hasStayError ? 'map-stay-error' : undefined}
      >
        <SFieldHeader>
          <SLabel id='map-stay-label'>숙박 정보</SLabel>
          <SDescription>숙박 일수와 당시 결제한 숙박비 총액을 입력해 주세요.</SDescription>
        </SFieldHeader>
        <SNumberRow onFocus={() => setIsStayFocused(true)} onBlur={handleStayBlur}>
          <NumberField name='nights' label='숙박 일수' placeholder='숙박 일수' unit='박' error={hasStayError} />
          <NumberField
            name='totalPriceInManwon'
            label='결제 금액'
            placeholder='결제 금액'
            unit='만 원'
            allowDecimal
            decimalScale={4}
            thousandSeparator
            error={hasStayError}
          />
        </SNumberRow>
        {hasStayError && (
          <SStayError id='map-stay-error' role='alert'>
            <IconInfoCircleOutlined width={14} height={14} aria-hidden />
            {STAY_PAIR_ERROR}
          </SStayError>
        )}
      </SField>
      <TextArea
        {...register('goodPoint')}
        value={goodPoint}
        error={Boolean(errors.goodPoint)}
        helperText={errors.goodPoint?.message}
        label='좋아요'
        required
        placeholder='ex. 가격이 저렴하고 인프라가 좋아요'
        maxLength={80}
        showCount
        rows={3}
      />
      <TextArea
        {...register('badPoint')}
        value={badPoint}
        error={Boolean(errors.badPoint)}
        helperText={errors.badPoint?.message}
        label='아쉬워요'
        required
        placeholder='ex. 2층 층고가 낮고 엘레베이터가 없어요.'
        maxLength={80}
        showCount
        rows={3}
      />
      <TextField
        {...register('reservationLink')}
        value={reservationLink}
        errorMessage={errors.reservationLink?.message}
        maxLength={1000}
        label='예약 링크'
        required
        description='에어비앤비, 아고다 등 숙소 예약을 진행한 링크를 입력해 주세요.'
        placeholder='예약 링크'
        inputMode='url'
        autoCapitalize='none'
        autoCorrect='off'
        spellCheck={false}
      />
    </>
  );
};

export default AccommodationFields;

interface NumberFieldProps {
  name: 'capacity' | 'nights' | 'totalPriceInManwon';
  label: string;
  placeholder: string;
  unit: string;
  error?: boolean;
  allowDecimal?: boolean;
  decimalScale?: number;
  thousandSeparator?: boolean;
}

const NumberField = ({
  name,
  label,
  placeholder,
  unit,
  error = false,
  allowDecimal = false,
  decimalScale,
  thousandSeparator = false,
}: NumberFieldProps) => {
  const { field, fieldState } = useController<RegisterFormValues, NumberFieldProps['name']>({ name });
  const inputError = fieldState.error?.message === STAY_PAIR_ERROR ? undefined : fieldState.error;
  const [integer = '', decimal] = field.value.split('.');
  const displayInteger = thousandSeparator ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integer;
  const displayValue = displayInteger + (allowDecimal && decimal !== undefined ? `.${decimal}` : '');

  return (
    <TextArea
      style={{ flex: 1, minWidth: 0 }}
      ref={field.ref}
      name={field.name}
      value={displayValue}
      onBlur={field.onBlur}
      onValueChange={(value) => {
        if (!allowDecimal) {
          field.onChange(value.replace(/\D/g, ''));
          return;
        }
        const [whole = '', ...fraction] = value.replace(/[^\d.]/g, '').split('.');
        const decimalDigits = fraction.join('');
        field.onChange(
          fraction.length && decimalScale !== 0
            ? `${whole}.${decimalScale === undefined ? decimalDigits : decimalDigits.slice(0, decimalScale)}`
            : whole,
        );
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.preventDefault();
      }}
      aria-label={`${label} (${unit})`}
      error={error || Boolean(inputError)}
      helperText={inputError?.message}
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      placeholder={placeholder}
      autoComplete='off'
      rows={1}
      rightAddon={<SUnit aria-hidden>{unit}</SUnit>}
    />
  );
};

const SGuestInput = styled('div', {
  'display': 'grid',
  'gridTemplateColumns': 'repeat(2, minmax(0, 1fr))',
  'gap': spacing.s10,
  'width': '367px',
  'maxWidth': '100%',
  'paddingBottom': '22px',
  '@mobile': { width: '320px' },
});
const SNumberRow = styled('div', {
  'display': 'flex',
  'gap': spacing.s10,
  'width': '367px',
  'maxWidth': '100%',
  'minWidth': 0,
  '@mobile': { width: '320px' },
});
const SUnit = styled('span', {
  ...typography.body1,
  color: colors.fg.neutral.default,
  whiteSpace: 'nowrap',
});
const SStayError = styled('p', {
  ...typography.body3,
  display: 'flex',
  alignItems: 'center',
  gap: spacing.s4,
  color: colors.fg.danger.default,
});
