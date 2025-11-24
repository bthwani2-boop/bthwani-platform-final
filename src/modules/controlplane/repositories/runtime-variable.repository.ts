import { Injectable } from '@nestjs/common';
import { EntityRepository } from '@mikro-orm/postgresql';
import { RuntimeVariableEntity } from '../entities/runtime-variable.entity';
import { ScopeLevel, VariableStatus } from '../../domain';

@Injectable()
export class RuntimeVariableRepository extends EntityRepository<RuntimeVariableEntity> {
  async findById(id: string): Promise<RuntimeVariableEntity | null> {
    return this.findOne({ id });
  }

  async findByKey(varKey: string): Promise<RuntimeVariableEntity | null> {
    return this.findOne({ var_key: varKey });
  }

  async findAll(filters?: {
    serviceRef?: string;
    scope?: ScopeLevel;
    status?: VariableStatus;
    ownerRole?: string;
  }): Promise<RuntimeVariableEntity[]> {
    const where: any = {};

    if (filters?.serviceRef) {
      where.service_ref = filters.serviceRef;
    }
    if (filters?.scope) {
      where.scope = filters.scope;
    }
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.ownerRole) {
      where.owner_role = filters.ownerRole;
    }

    return this.find(where, {
      orderBy: { created_at: 'DESC' }
    });
  }

  async findByServiceAndScope(serviceRef: string, scope?: ScopeLevel): Promise<RuntimeVariableEntity[]> {
    const where: any = { service_ref: serviceRef };
    if (scope) {
      where.scope = scope;
    }

    return this.find(where, {
      orderBy: { var_key: 'ASC' }
    });
  }

  async findActiveVariables(): Promise<RuntimeVariableEntity[]> {
    const now = new Date();
    return this.find({
      status: VariableStatus.ACTIVE,
      $or: [
        { effective_at: null },
        { effective_at: { $lte: now } }
      ],
      $or: [
        { sunset_at: null },
        { sunset_at: { $gte: now } }
      ]
    });
  }

  async save(entity: RuntimeVariableEntity): Promise<RuntimeVariableEntity> {
    await this.persistAndFlush(entity);
    return entity;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.nativeDelete({ id });
    return result > 0;
  }
}
