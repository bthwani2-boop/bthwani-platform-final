/**
 * Orval Configuration for API Clients Generation
 *
 * This configuration generates TypeScript API clients from Master_OpenAPI.yaml
 * for all services in the BThwani Platform.
 *
 * Each service gets its own client file that uses the unified httpClient
 * from @bthwani/http-core.
 */

const path = require('path');

// this config file lives in /config
// Master spec is at: /contracts/master/Master_OpenAPI.yaml
const MASTER_SPEC = path.join(__dirname, '..', 'contracts', 'master', 'Master_OpenAPI.yaml');

// project root is one level up from /config
const ROOT_DIR = path.join(__dirname, '..');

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
  return {
    // full path to Master_OpenAPI.yaml
    input: MASTER_SPEC,

    output: {
      // ../libs/shared/api-clients/src/<service>.client.ts (from /config)
      target: path.join(
        ROOT_DIR,
        'libs',
        'shared',
        'api-clients',
        'src',
        `${serviceCode}.client.ts`,
      ),
      client: 'axios',
      httpClient: 'axios',
      override: {
        mutator: {
          // ../libs/shared/http-core/src/httpClient.ts (from /config)
          path: path.join(
            ROOT_DIR,
            'libs',
            'shared',
            'http-core',
            'src',
            'httpClient.ts',
          ),
          name: 'httpClientMutator',
        },
        operations: {
          // Filter operations by service prefix in operationId: dsh_*, wlt_*, ...
          [`${serviceCode}_*`]: {
            // Custom per-operation config can go here if needed
          },
        },
        query: {
          useQuery: true,
          useInfinite: false,
          useInfiniteQueryParam: 'cursor',
        },
      },
      // split by tags, but we rely mainly on operationId prefix
      mode: 'tags-split',
    },
  };
}

// Generate config for each service
const config = {};

services.forEach((serviceCode) => {
  config[serviceCode] = createServiceConfig(serviceCode);
});

module.exports = config;

