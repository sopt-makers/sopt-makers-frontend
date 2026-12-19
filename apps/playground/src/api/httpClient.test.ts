/**
 * @jest-environment node
 */
import { getServerErrorMessage } from '@sopt/api';

import { createHttpClient } from '@/api/httpClient';

const BASE_URL = 'https://api.test';

const respond = (body: unknown, status = 200) => {
  const text = body === undefined ? null : JSON.stringify(body);
  global.fetch = jest.fn(async () => new Response(text, { status, headers: { 'Content-Type': 'application/json' } }));
};

const request = (unwrapResponse: boolean) => createHttpClient({ baseUrl: BASE_URL, unwrapResponse }).request('path');

describe('createHttpClient 응답 본문', () => {
  it.each([
    ['객체', { id: 1 }],
    ['배열', [1, 2]],
    ['null', null],
    ['false', false],
  ])('통합 서버 응답에서 data만 반환한다: %s', async (_, data) => {
    respond({ success: true, message: '성공', data });
    await expect(request(true)).resolves.toEqual(data);
  });

  it.each([
    ['감싸지 않은 객체', { id: 1 }],
    ['감싸지 않은 배열', [1, 2]],
    ['구 서버의 success만 있는 응답', { success: true }],
    ['data 필드가 있는 다른 응답', { data: [1], hasNext: false }],
  ])('그대로 반환한다: %s', async (_, body) => {
    respond(body);
    await expect(request(true)).resolves.toEqual(body);
  });

  it('빈 본문은 undefined를 반환한다', async () => {
    respond(undefined, 204);
    await expect(request(true)).resolves.toBeUndefined();
  });

  it('2xx여도 success가 false이면 실패로 처리한다', async () => {
    respond({ success: false, message: '실패 문구', data: null });
    await expect(request(true)).rejects.toMatchObject({ name: 'ApiError', status: 200, message: '실패 문구' });
  });

  it('unwrapResponse를 켜지 않으면 본문 전체를 반환한다', async () => {
    const body = { success: true, message: '성공', data: { accessToken: 'token' } };
    respond(body);
    await expect(request(false)).resolves.toEqual(body);
  });

  it('오류 응답은 상태와 서버 문구를 유지한다', async () => {
    respond({ success: false, message: '권한이 없습니다.', data: null }, 403);
    await expect(request(true)).rejects.toMatchObject({ status: 403, message: '권한이 없습니다.' });
  });
});

describe('getServerErrorMessage', () => {
  it.each([
    [{ errorCode: '구 서버 문구', message: 'Bad Request' }, '구 서버 문구'],
    [{ success: false, message: '통합 서버 문구', data: null }, '통합 서버 문구'],
    [{ errorCode: '', message: null }, undefined],
    [{ statusCode: 429, message: 'ThrottlerException: Too Many Requests' }, undefined],
    [{ status: 403, error: 'Forbidden', message: 'Forbidden' }, undefined],
    ['<html></html>', undefined],
    [undefined, undefined],
  ])('%j', (body, expected) => {
    expect(getServerErrorMessage(body)).toBe(expected);
  });
});
