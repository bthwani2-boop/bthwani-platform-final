import 'reflect-metadata';
import { EncryptionService } from '../services/encryption.service';

export const ENCRYPT_FIELDS_METADATA = 'encrypt_fields';
export const DECRYPT_FIELDS_METADATA = 'decrypt_fields';

export interface EncryptOptions {
  serviceCode?: string;
  tableName?: string;
}

/**
 * Decorator to mark fields that should be automatically encrypted
 */
export function Encrypt(options: EncryptOptions = {}): PropertyDecorator {
  return function (target: Object, propertyKey: string | symbol) {
    const fields = Reflect.getMetadata(ENCRYPT_FIELDS_METADATA, target.constructor) || [];
    fields.push({
      propertyKey: propertyKey.toString(),
      options
    });
    Reflect.defineMetadata(ENCRYPT_FIELDS_METADATA, fields, target.constructor);
  };
}

/**
 * Decorator to mark fields that should be automatically decrypted
 */
export function Decrypt(options: EncryptOptions = {}): PropertyDecorator {
  return function (target: Object, propertyKey: string | symbol) {
    const fields = Reflect.getMetadata(DECRYPT_FIELDS_METADATA, target.constructor) || [];
    fields.push({
      propertyKey: propertyKey.toString(),
      options
    });
    Reflect.defineMetadata(DECRYPT_FIELDS_METADATA, fields, target.constructor);
  };
}

/**
 * Apply encryption to fields marked with @Encrypt decorator
 */
export async function encryptEntityFields<T extends Object>(
  entity: T,
  encryptionService: EncryptionService,
  defaultServiceCode: string = 'unknown'
): Promise<T> {
  const encryptedEntity = { ...entity };
  const fields = Reflect.getMetadata(ENCRYPT_FIELDS_METADATA, entity.constructor) || [];

  for (const field of fields) {
    const { propertyKey, options } = field;
    const serviceCode = options.serviceCode || defaultServiceCode;
    const tableName = options.tableName || entity.constructor.name.toLowerCase();

    if (propertyKey in encryptedEntity) {
      const value = encryptedEntity[propertyKey];
      encryptedEntity[propertyKey] = await encryptionService.encryptField(
        serviceCode,
        tableName,
        propertyKey,
        value
      );
    }
  }

  return encryptedEntity;
}

/**
 * Apply decryption to fields marked with @Decrypt decorator
 */
export async function decryptEntityFields<T extends Object>(
  entity: T,
  encryptionService: EncryptionService,
  defaultServiceCode: string = 'unknown'
): Promise<T> {
  const decryptedEntity = { ...entity };
  const fields = Reflect.getMetadata(DECRYPT_FIELDS_METADATA, entity.constructor) || [];

  for (const field of fields) {
    const { propertyKey, options } = field;
    const serviceCode = options.serviceCode || defaultServiceCode;
    const tableName = options.tableName || entity.constructor.name.toLowerCase();

    if (propertyKey in decryptedEntity) {
      const value = decryptedEntity[propertyKey];
      decryptedEntity[propertyKey] = await encryptionService.decryptField(
        serviceCode,
        tableName,
        propertyKey,
        value
      );
    }
  }

  return decryptedEntity;
}
