import { parsePriceInput } from '@domain/map/RegisterForm/amount';
import type { RegisterFormValues } from '@domain/map/RegisterForm/values';

import type { PostSoptMap } from './type';

export const serializeSoptMapData = (values: RegisterFormValues): PostSoptMap['request'] => ({
  placeName: values.name.trim(),
  tags: [values.category],
  roadAddress: values.roadAddress,
  detailAddress: values.detailAddress.trim() || undefined,
  kakaoPlaceName: values.kakaoPlaceName || undefined,
  kakaoLink: values.kakaoLink || undefined,
  naverLink: values.naverLink || undefined,
  ...(values.category === 'ACCOMMODATION'
    ? {
        goodPoint: values.goodPoint.trim(),
        badPoint: values.badPoint.trim(),
        capacity: values.capacity ? Number(values.capacity) : undefined,
        nights: values.nights ? Number(values.nights) : undefined,
        totalPrice: parsePriceInput(values.totalPriceInManwon),
        reservationLink: values.reservationLink.trim(),
      }
    : { description: values.description.trim() }),
});
