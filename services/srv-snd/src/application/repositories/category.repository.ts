// Application layer repository - delegates to infrastructure layer
import { Injectable } from '@nestjs/common';
import { SndCategoryRepository as InfrastructureCategoryRepository } from '../../infrastructure/repositories/category.repository';

@Injectable()
export class SndCategoryRepository extends InfrastructureCategoryRepository {
  // Application-specific methods can be added here if needed
  // For now, just inherit from infrastructure repository
}
