/**
 * Orval Configuration for API Clients Generation
 * 
 * This configuration generates TypeScript API clients from Master_OpenAPI.yaml
 * for all services in the BThwani Platform.
 * 
 * Each service gets its own client file that uses the unified httpClient
 * from @bthwani/http-core.
 */

const services = [
  'dsh',
  'wlt',
  'arb',
  'esf',
  'mrf',
  'knz',
  'amn',
  'kwd',
  'snd',
  'partner',
  'assets',
  'fin',
  'hr',
];

/**
 * Generate orval config for a service
 */
function createServiceConfig(serviceCode) {
  const serviceName = serviceCode.toUpperCase();
  
  return {
    input: './oas/Master_OpenAPI.yaml',
    output: {
      target: `./libs/shared/api-clients/src/${serviceCode}.client.ts`,
      client: 'axios',
      httpClient: 'axios',
      override: {
        mutator: {
          path: '../../libs/shared/http-core/src/httpClient.ts',
          name: 'httpClient',
        },
        operations: {
          // Filter operations by service tag/prefix
          // orval will generate only operations that match the service prefix
          [`${serviceCode}_*`]: {
            // Custom operation configuration if needed
          },
        },
        // Use service-specific naming
        query: {
          useQuery: true,
          useInfinite: false,
          useInfiniteQueryParam: 'cursor',
        },
      },
      // Generate types inline
      mode: 'tags-split',
      // Filter by tags - this is important to separate services
      // We'll use operationId prefix matching instead
    },
  };
}

// Generate config for each service
const config = {};

services.forEach((serviceCode) => {
  config[serviceCode] = createServiceConfig(serviceCode);
});

module.exports = config;

