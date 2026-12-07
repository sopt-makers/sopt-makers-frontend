import { TextField } from '@sopt-mds/ui';
import { useController } from 'react-hook-form';

import type { RegisterFormValues } from './values';

const NameField = () => {
  const { field } = useController<RegisterFormValues, 'name'>({ name: 'name' });

  return (
    <TextField
      {...field}
      label='장소 이름'
      required
      description='체인점의 경우, 정확한 지점명을 입력해 주세요.'
      placeholder='장소 이름'
      maxLength={30}
    />
  );
};

export default NameField;
