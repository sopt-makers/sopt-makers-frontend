import { useDisplay } from '@hook/useDisplay';
import { spacing, typography } from '@sopt-mds/design-tokens';
import { ActionButton, TextArea, TextField } from '@sopt-mds/ui';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { styled } from 'stitches.config';

import AccommodationFields from './AccommodationFields';
import CategoryField from './CategoryField';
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
  const description = useWatch({ control: methods.control, name: 'description' });
  const name = useWatch({ control: methods.control, name: 'name' });

  return (
    <FormProvider {...methods}>
      <SContainer>
        <STitle>솝맵 {mode === 'edit' ? '수정' : '등록'}</STitle>
        <SForm noValidate onSubmit={(event) => event.preventDefault()}>
          <SFields>
            <CategoryField />
            <TextField
              {...methods.register('name')}
              value={name}
              label='장소 이름'
              required
              description='체인점의 경우, 정확한 지점명을 입력해 주세요.'
              placeholder='장소 이름'
              maxLength={30}
            />
            {category === 'ACCOMMODATION' ? (
              <AccommodationFields />
            ) : (
              <TextArea
                {...methods.register('description')}
                value={description}
                label='한줄 소개'
                required
                placeholder={
                  isMobile
                    ? 'ex.\n모든 자리에 콘센트가 있어요.\n화장실이 깨끗해요.'
                    : 'ex.\n• 모든 자리에 콘센트가 있어요.\n• 화장실이 깨끗해요.'
                }
                maxLength={80}
                showCount
                rows={3}
              />
            )}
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
