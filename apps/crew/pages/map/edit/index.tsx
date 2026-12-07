import { usePutSoptMapMutation } from '@api/map/mutation';
import { useMapDetailQueryOption } from '@api/map/query';
import Loader from '@common/loader/Loader';
import RegisterForm from '@domain/map/RegisterForm';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/router';

const MapEditPage = () => {
  const router = useRouter();
  const id = typeof router.query.id === 'string' ? Number(router.query.id) : 0;
  const isValidId = Number.isSafeInteger(id) && id > 0;
  const {
    data,
    isPending: isLoading,
    error,
  } = useQuery({
    ...useMapDetailQueryOption(isValidId ? id : 0),
    enabled: router.isReady && isValidId,
    retry: false,
  });
  const { mutateAsync, isPending } = usePutSoptMapMutation(id);

  const handleSubmit = (values: RegisterFormValues) =>
    mutateAsync(values).then(
      async () => {
        await router.push('/map');
      },
      () => undefined,
    );

  if (!router.isReady) return <Loader />;
  if (!isValidId || error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    const message =
      !isValidId || status === 404
        ? '장소를 찾을 수 없습니다.'
        : status === 403
          ? '장소를 조회할 권한이 없습니다.'
          : '장소 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.';

    return (
      <section>
        <p role='alert'>{message}</p>
        <Link href='/map'>솝맵으로 돌아가기</Link>
      </section>
    );
  }
  if (isLoading || !data) return <Loader />;

  return <RegisterForm key={id} mode='edit' initialValues={data} onSubmit={handleSubmit} isPending={isPending} />;
};

export default MapEditPage;
