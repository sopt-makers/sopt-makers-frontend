import { z } from 'zod';

import { parsePriceInput } from './amount';
import type { RegisterFormValues } from './values';

export const STAY_PAIR_ERROR = '숙박비와 숙박 일수를 함께 입력해 주세요.';

const reservationUrlPattern = /^https?:\/\/[^\s/?#:@]+\.[^\s/?#:@]+(?::\d{1,5})?(?:[/?#]\S*)?$/i;

export const registerFormSchema: z.ZodType<RegisterFormValues> = z
  .object({
    category: z.enum(['ACCOMMODATION', 'FOOD', 'CAFE', 'ETC']),
    name: z.string().trim().min(1, '장소 이름을 입력해 주세요.').max(30, '30자 이하로 입력해 주세요.'),
    description: z.string(),
    capacity: z.string(),
    nights: z.string(),
    totalPriceInManwon: z.string(),
    goodPoint: z.string(),
    badPoint: z.string(),
    reservationLink: z.string(),
    placeQuery: z.string(),
    roadAddress: z
      .string()
      .max(255, '주소는 255자 이하로 입력해 주세요.')
      .refine((value) => value.trim().length > 0, '검색 결과에서 장소나 주소를 선택해 주세요.'),
    detailAddress: z.string().max(100, '상세 주소는 100자 이하로 입력해 주세요.'),
    kakaoPlaceName: z.string().max(100, '장소 이름이 너무 길어요. 다른 검색 결과를 선택해 주세요.'),
    naverLink: z.string(),
    kakaoLink: z.string().max(500, '장소 링크가 너무 길어요. 다른 검색 결과를 선택해 주세요.'),
  })
  .superRefine((values, context) => {
    const addError = (name: keyof RegisterFormValues, message: string) => {
      context.addIssue({ code: z.ZodIssueCode.custom, path: [name], message });
    };
    const validateDescription = (name: 'description' | 'goodPoint' | 'badPoint') => {
      if (!values[name].trim()) addError(name, '내용을 입력해 주세요.');
      else if (values[name].trim().length > 80) addError(name, '80자 이하로 입력해 주세요.');
    };

    if (values.category !== 'ACCOMMODATION') {
      validateDescription('description');
      return;
    }

    validateDescription('goodPoint');
    validateDescription('badPoint');
    if (!values.reservationLink.trim()) addError('reservationLink', '예약 링크를 입력해 주세요.');
    else if (values.reservationLink.length > 1000) addError('reservationLink', '1,000자 이하로 입력해 주세요.');
    else if (!reservationUrlPattern.test(values.reservationLink.trim()))
      addError('reservationLink', '올바른 링크를 입력해주세요.');

    for (const name of ['capacity', 'nights'] as const) {
      const value = values[name];
      if (value !== '' && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 2_147_483_647)) {
        if (name === 'capacity') {
          addError(
            name,
            Number(value) > 2_147_483_647 ? '입력한 인원이 너무 많아요.' : '1명 이상의 인원을 입력해주세요.',
          );
        } else {
          addError(
            name,
            Number(value) > 2_147_483_647 ? '입력한 숙박 일수가 너무 많아요.' : '1박 이상의 숙박 일수를 입력해주세요.',
          );
        }
      }
    }
    if (values.totalPriceInManwon !== '' && parsePriceInput(values.totalPriceInManwon) === undefined) {
      addError('totalPriceInManwon', '올바른 금액을 입력해주세요.');
    }
    if (Boolean(values.nights) !== Boolean(values.totalPriceInManwon)) {
      addError(values.nights ? 'totalPriceInManwon' : 'nights', STAY_PAIR_ERROR);
    }
  });
