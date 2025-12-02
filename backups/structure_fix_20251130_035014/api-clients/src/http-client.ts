// libs/shared/api-clients/src/http-client.ts

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
} from 'axios';

export interface CreateHttpClientOptions extends AxiosRequestConfig {
  appName?: string;
}

export const createHttpClient = (
  options: CreateHttpClientOptions = {},
): AxiosInstance => {
  const { appName, ...axiosConfig } = options;

  const instance = axios.create({
    timeout: 15000,
    ...axiosConfig,
  });

  // TODO: لاحقًا:
  // - إضافة Authorization header
  // - إضافة Idempotency-Key
  // - إضافة TraceId
  // إلخ، حسب appName أو السياق

  return instance;
};
