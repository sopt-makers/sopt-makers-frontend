import { useDisplay } from '@hook/useDisplay';
import { TextArea } from '@sopt-mds/ui';
import { useController } from 'react-hook-form';

import type { RegisterFormValues } from './values';

const DescriptionField = () => {
  const { isMobile } = useDisplay();
  const { field, fieldState } = useController<RegisterFormValues, 'description'>({ name: 'description' });

  return (
    <TextArea
      {...field}
      error={Boolean(fieldState.error)}
      helperText={fieldState.error?.message}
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
  );
};

export default DescriptionField;
