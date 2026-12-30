type BaseResponse = { success: boolean; message: string | null; data: unknown };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isBaseResponse = (body: unknown): body is BaseResponse =>
  isRecord(body) && typeof body.success === 'boolean' && 'message' in body && 'data' in body;

/**
 * 통합 백엔드의 `{ success, message, data }`에서 `data`를 꺼냅니다.
 * 감싸지 않은 응답(구 서버, `/dining/v2`, 빈 본문)은 그대로 반환합니다.
 */
export const unwrapBaseResponse = (body: unknown, createError: (message: string) => Error): unknown => {
  if (!isBaseResponse(body)) return body;
  if (!body.success) throw createError(body.message ?? '요청에 실패했습니다.');
  return body.data;
};

const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value !== '';

/**
 * 오류 본문에서 사용자에게 보여줄 문구를 꺼냅니다.
 * `message`는 통합 서버 형식(`success: false`)일 때만 씁니다. 구 서버의 `message`에는 `Forbidden` 같은 기본 문구가 올 수 있습니다.
 */
export const getServerErrorMessage = (body: unknown): string | undefined => {
  if (!isRecord(body)) return undefined;
  if (body.success === false && isNonEmptyString(body.message)) return body.message;
  // 구 크루 서버는 errorCode에 문구를 담습니다. 통합 서버 전환이 안정되면 이 분기를 제거합니다.
  return isNonEmptyString(body.errorCode) ? body.errorCode : undefined;
};
