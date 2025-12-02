/**
 * HTTP Core Library - Unified HTTP client for BThwani Platform
 * 
 * This library provides a single, unified HTTP client that is used
 * by all orval-generated API clients across the platform.
 */

export {
  httpClient,
  fetchClient,
  createHttpClient,
  setTokenProvider,
  type HttpClientConfig,
  type FetchRequestConfig,
  type TokenProvider,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type AxiosError,
} from './httpClient';

export {
  setServiceFlagsProvider,
  loadServiceFlags,
  isServiceEnabled,
  isEndpointEnabled,
  updateServiceFlag,
  getAllServiceFlags,
  getServiceFlag,
  resetServiceFlags,
  type ServiceFlag,
  type ServiceFlagsConfig,
  type ServiceFlagsProvider,
} from './service-flags';

