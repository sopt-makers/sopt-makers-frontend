import { z } from 'zod';

import { createEndpoint } from '@/api/createEndpoint';

const changeSMSTokenResponseSchema = z.union([
  // 기존 서버 응답도 마이그레이션 기간 동안 지원합니다.
  z.object({
    success: z.boolean(),
    message: z.string().nullable(),
    registerToken: z.string(),
  }),
  // 통합 서버 응답은 httpClient에서 unwrap된 뒤 data만 남습니다.
  z.object({
    registerToken: z.string(),
  }),
]);

export const changeSMSToken = createEndpoint({
  request: (data: { code: string }) => ({
    method: 'POST',
    url: '/api/v1/change/sms/token',
    json: {
      sixNumberCode: data.code,
    },
  }),
  serverResponseScheme: changeSMSTokenResponseSchema,
});
