/**
 * ASSETS Service Domain Types
 */

export enum AssetStatus {
  ACTIVE = 'active',
  DISPOSED = 'disposed',
  UNDER_REPAIR = 'under_repair',
  RETIRED = 'retired',
}

export enum AssetCategory {
  LAPTOP = 'laptop',
  PHONE = 'phone',
  VEHICLE = 'vehicle',
  FURNITURE = 'furniture',
  EQUIPMENT = 'equipment',
  OTHER = 'other',
}

export enum AssignmentStatus {
  ACTIVE = 'active',
  RETURNED = 'returned',
}

