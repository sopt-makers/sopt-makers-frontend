import { isProduction } from '@constant/environment';
import { unwrapBaseResponse } from '@sopt/api';
import type { AxiosResponse } from 'axios';
import axios, { AxiosError } from 'axios';
import { computed } from 'nanostores';
import createClient from 'openapi-fetch';

import type { paths } from '@/__generated__/schema';
import { authToken } from '@/store/tokenStore';

import { checkToken, refreshToken } from './interceptor';

export type PromiseResponse<T> = { data: T; statusCode: number };
export type Data<T> = PromiseResponse<T>;

const baseURL = isProduction ? 'https://crew.api.prod.sopt.org' : 'https://crew-dev.sopt.org';

const authBaseURL = isProduction ? 'https://auth.api.sopt.org' : 'https://auth.api.dev.sopt.org';

const playgroundBaseURL = isProduction ? 'https://playground.api.sopt.org/' : 'https://playground.dev.sopt.org/';

const operationBaseURL = process.env.NEXT_PUBLIC_OPERATION_API_URL ?? '';

export const baseApi = axios.create({ baseURL });

export const api = axios.create({
  baseURL,
});

export const authApi = axios.create({
  baseURL: authBaseURL,
  withCredentials: true,
});

authToken.subscribe((newToken) => {
  api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
});

export const playgroundApi = axios.create({
  baseURL: playgroundBaseURL,
});

export const operationApi = axios.create({
  baseURL: operationBaseURL,
  headers: {
    'Accept': '*/*',
    'Content-Type': 'application/json',
    'api-key': process.env.NEXT_PUBLIC_ADMIN_KEY ?? '',
  },
});

authToken.subscribe((newToken) => {
  playgroundApi.defaults.headers.common['Authorization'] = newToken;
});

export const apiV2 = computed(authToken, (currentToken) =>
  createClient<paths>({
    baseUrl: baseURL,
    headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : {},
  }),
);

const unwrapResponse = (response: AxiosResponse<unknown>) => {
  response.data = unwrapBaseResponse(
    response.data,
    (message) => new AxiosError(message, AxiosError.ERR_BAD_RESPONSE, response.config, response.request, response),
  );
  return response;
};

api.interceptors.request.use(checkToken);

api.interceptors.response.use(unwrapResponse, async (err) => refreshToken(err, api));

baseApi.interceptors.response.use(unwrapResponse, async (err) => refreshToken(err, baseApi));
