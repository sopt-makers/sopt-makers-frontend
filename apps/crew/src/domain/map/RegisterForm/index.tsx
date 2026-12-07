import { useDisplay } from '@hook/useDisplay';
import { spacing, typography } from '@sopt-mds/design-tokens';
import { ActionButton } from '@sopt-mds/ui';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { styled } from 'stitches.config';

import AccommodationFields from './AccommodationFields';
import CategoryField from './CategoryField';
import DescriptionField from './DescriptionField';
import NameField from './NameField';
import PlaceField from './PlaceField';
import type { RegisterFormValues } from './values';
import { EMPTY_REGISTER_VALUES } from './values';

interface RegisterFormProps {
  mode: 'create' | 'edit';
  initialValues?: RegisterFormValues;
}

const RegisterForm = ({ mode, initialValues }: RegisterFormProps) => {
  const { isMobile } = useDisplay();
  const methods = useForm<RegisterFormValues>({ defaultValues: initialValues ?? EMPTY_REGISTER_VALUES });
  const category = useWatch({ control: methods.control, name: 'category' });

  return (
    <FormProvider {...methods}>
      <SContainer>
        <STitle>솝맵 {mode === 'edit' ? '수정' : '등록'}</STitle>
        <SForm noValidate onSubmit={(event) => event.preventDefault()}>
          <SFields>
            <CategoryField />
            <NameField />
            {category === 'ACCOMMODATION' ? <AccommodationFields /> : <DescriptionField />}
            <PlaceField />
          </SFields>
          <SButtonArea>
            <SSubmitButton type='submit' size={isMobile ? 'medium' : 'large'} disabled>
              {mode === 'edit' ? '수정하기' : '등록하기'}
            </SSubmitButton>
          </SButtonArea>
        </SForm>
      </SContainer>
    </FormProvider>
  );
};

export default RegisterForm;

const SContainer = styled('section', {
  'width': '100%',
  'padding': '44px 40px 60px',
  '@mobile': { padding: '20px 0 0' },
});

const STitle = styled('h1', {
  ...typography.heading1,
  'marginBottom': spacing.s40,
  '@mobile': { ...typography.heading3 },
});

const SForm = styled('form', { minWidth: 0 });
const SFields = styled('div', {
  'display': 'flex',
  'flexDirection': 'column',
  'gap': '60px',
  '@mobile': { gap: spacing.s40 },
});

const SButtonArea = styled('div', {
  'display': 'flex',
  'justifyContent': 'flex-end',
  'paddingTop': '80px',
  'paddingBottom': spacing.s40,
  '@mobile': { paddingBlock: '60px' },
});

const SSubmitButton = styled(ActionButton, {
  '&&': { width: '220px' },
  '@mobile': { '&&': { width: '126px' } },
});
