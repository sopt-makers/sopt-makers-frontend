import { usePostSoptMapMutation } from '@api/map/mutation';
import RegisterForm from '@domain/map/RegisterForm';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';
import { useRouter } from 'next/router';

const MapRegisterPage = () => {
  const router = useRouter();
  const { mutateAsync, isPending } = usePostSoptMapMutation();

  const handleSubmit = (values: RegisterFormValues) =>
    mutateAsync(values).then(
      async () => {
        await router.push('/map');
      },
      () => undefined,
    );

  return <RegisterForm mode='create' onSubmit={handleSubmit} isPending={isPending} />;
};

export default MapRegisterPage;
