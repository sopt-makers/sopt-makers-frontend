import { getCategoryLabel } from '@api/map/constant';
import { usePostSoptMapMutation } from '@api/map/mutation';
import RegisterForm from '@domain/map/RegisterForm';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';
import { useRouter } from 'next/router';

import { ampli } from '@/ampli';

const MapRegisterPage = () => {
  const router = useRouter();
  const { mutateAsync, isPending } = usePostSoptMapMutation();

  const handleSubmit = (values: RegisterFormValues) =>
    mutateAsync(values).then(
      async ({ id }) => {
        // 서버 api에서 id가 optional로 생성되어 있어서 수정 요청보냄
        if (id !== undefined) {
          ampli.completeSoptmapRegistration({
            place_id: id,
            soptmap_category: getCategoryLabel(values.category),

            // @TODO: /user/v2/profile/me 응답에 최신 활동 기수가 추가되면 연결 (장정훈)
            // generation: user.generation,
          });
        }
        await router.push('/map');
      },
      () => undefined,
    );

  return <RegisterForm mode='create' onSubmit={handleSubmit} isPending={isPending} />;
};

export default MapRegisterPage;
