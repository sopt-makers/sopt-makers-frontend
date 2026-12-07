import { formatPriceInput } from '@domain/map/RegisterForm/amount';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';

import type { GetMapDetail } from './type';

export const deserializeSoptMapData = (data: GetMapDetail['response']): RegisterFormValues => ({
  category: data.tags?.[0] ?? 'ETC',
  name: data.placeName ?? '',
  description: data.description ?? '',
  capacity: data.capacity == null ? '' : String(data.capacity),
  nights: data.nights == null ? '' : String(data.nights),
  totalPriceInManwon: formatPriceInput(data.totalPrice),
  goodPoint: data.goodPoint ?? '',
  badPoint: data.badPoint ?? '',
  reservationLink: data.reservationLink ?? '',
  placeQuery: data.roadAddress ?? '',
  roadAddress: data.roadAddress ?? '',
  detailAddress: data.detailAddress ?? '',
  kakaoPlaceName: data.kakaoPlaceName ?? '',
  kakaoLink: data.kakaoLink ?? '',
  naverLink: data.naverLink ?? '',
});
