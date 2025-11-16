import * as incentivesDefinition from '../../../../registry/dsh_incentives.json';
import { DshIncentivesConfig } from '../domain/incentives.types';

export const dshIncentivesConfig = incentivesDefinition as DshIncentivesConfig;

export type { DshIncentivesConfig };
