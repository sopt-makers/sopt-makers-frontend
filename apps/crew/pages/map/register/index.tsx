import { getCategoryLabel } from '@api/map/constant';
import { usePostSoptMapMutation } from '@api/map/mutation';
import { useUserProfileQueryOption } from '@api/user/query';
import RegisterForm from '@domain/map/RegisterForm';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';

import { ampli } from '@/ampli';

const MapRegisterPage = () => {
  const router = useRouter();
  const { mutateAsync, isPending } = usePostSoptMapMutation();
  const { data: user } = useQuery(useUserProfileQueryOption());

  const handleSubmit = (values: RegisterFormValues) =>
    mutateAsync(values).then(
      async ({ id }) => {
        ampli.completeSoptmapRegistration({
          place_id: id,
          soptmap_category: getCategoryLabel(values.category),
          user_id: user?.id,
          generation: user?.generations[0],
        });
        await router.push('/map');
      },
      () => undefined,
    );

  return <RegisterForm mode='create' onSubmit={handleSubmit} isPending={isPending} />;
};

export default MapRegisterPage;
