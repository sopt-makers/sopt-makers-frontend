import 'dayjs/locale/ko';

import { useFlashQueryOption } from '@api/flash/query';
import CommonDetail from '@domain/detail';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';

dayjs.locale('ko');

const DetailFlashPage = () => {
  const router = useRouter();
  const id = router.query.id as string;
  const { data: flashData } = useQuery(useFlashQueryOption({ meetingId: +id }));

  return <CommonDetail detailData={flashData} />;
};

export default DetailFlashPage;
