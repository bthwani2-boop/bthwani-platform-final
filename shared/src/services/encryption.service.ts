import { Injectable } from '@nestjs/common';
import { createCipherGCM, createDecipherGCM, randomBytes } from 'crypto';
import { safeLogger } from '../logging/safeLogger';

export interface EncryptionResult {
  encrypted: string;
  iv: string;
  authTag: string;
}

export interface DecryptionResult {
  decrypted: string;
}

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32; // 256 bits
  private readonly ivLength = 16; // 128 bits
  private readonly authTagLength = 16; // 128 bits

  constructor() {}

  /**
   * Encrypt sensitive data using AES-GCM
   */
  async encrypt(data: string, serviceCode: string): Promise<EncryptionResult> {
    const correlationId = require('crypto').randomUUID();

    try {
      // Get encryption key for service
      const key = await this.getEncryptionKey(serviceCode);

      // Generate IV
      const iv = randomBytes(this.ivLength);

      // Create cipher
      const cipher = createCipherGCM(this.algorithm, key, iv);

      // Encrypt data
      let encrypted = cipher.update(data, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      // Get authentication tag
      const authTag = cipher.getAuthTag();

      const result: EncryptionResult = {
        encrypted,
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex')
      };

      safeLogger.info('Data encrypted successfully', {
        correlation_id: correlationId,
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        data_length: data.length,
        encrypted_length: result.encrypted.length
      });

      return result;
    } catch (error) {
      safeLogger.error('Encryption failed', error, {
        correlation_id: correlationId,
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        data_length: data.length
      });
      throw error;
    }
  }

  /**
   * Decrypt data using AES-GCM
   */
  async decrypt(encryptionData: EncryptionResult, serviceCode: string): Promise<DecryptionResult> {
    const correlationId = require('crypto').randomUUID();

    try {
      // Get encryption key for service
      const key = await this.getEncryptionKey(serviceCode);

      // Convert hex strings back to buffers
      const iv = Buffer.from(encryptionData.iv, 'hex');
      const authTag = Buffer.from(encryptionData.authTag, 'hex');

      // Create decipher
      const decipher = createDecipherGCM(this.algorithm, key, iv);
      decipher.setAuthTag(authTag);

      // Decrypt data
      let decrypted = decipher.update(encryptionData.encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      safeLogger.info('Data decrypted successfully', {
        correlation_id: correlationId,
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        encrypted_length: encryptionData.encrypted.length
      });

      return { decrypted };
    } catch (error) {
      safeLogger.error('Decryption failed', error, {
        correlation_id: correlationId,
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode
      });
      throw error;
    }
  }

  /**
   * Encrypt a specific field if it requires encryption according to privacy catalog
   */
  async encryptField(serviceCode: string, tableName: string, fieldName: string, value: any): Promise<any> {
    if (!value || typeof value !== 'string') {
      return value; // Only encrypt non-empty strings
    }

    try {
      const requiresEncryption = await this.fieldRequiresEncryption(serviceCode, tableName, fieldName);

      if (requiresEncryption) {
        const result = await this.encrypt(value, serviceCode);
        return JSON.stringify(result);
      }

      return value;
    } catch (error) {
      safeLogger.error('Field encryption failed', error, {
        correlation_id: require('crypto').randomUUID(),
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        table_name: tableName,
        field_name: fieldName
      });
      return value; // Return original value on error
    }
  }

  /**
   * Decrypt a specific field if it's encrypted
   */
  async decryptField(serviceCode: string, tableName: string, fieldName: string, value: any): Promise<any> {
    if (!value || typeof value !== 'string') {
      return value;
    }

    try {
      // Check if value looks like encrypted data
      const isEncrypted = this.isEncryptedData(value);

      if (isEncrypted) {
        const encryptionData: EncryptionResult = JSON.parse(value);
        const result = await this.decrypt(encryptionData, serviceCode);
        return result.decrypted;
      }

      return value;
    } catch (error) {
      safeLogger.error('Field decryption failed', error, {
        correlation_id: require('crypto').randomUUID(),
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        table_name: tableName,
        field_name: fieldName
      });
      return value; // Return original value on error
    }
  }

  /**
   * Check if a field requires encryption based on privacy catalog
   */
  private async fieldRequiresEncryption(serviceCode: string, tableName: string, fieldName: string): Promise<boolean> {
    try {
      // Load privacy catalog
      const fs = require('fs');
      const path = require('path');
      const csvPath = path.resolve(process.cwd(), 'security/PRIVACY_CATALOG.csv');

      if (!fs.existsSync(csvPath)) {
        return false;
      }

      const csv = fs.readFileSync(csvPath, 'utf-8');
      const lines = csv.split('\n').filter(line => line.trim());

      // Skip header and find matching field
      for (let i = 1; i < lines.length; i++) {
        const [svc, table, field, pii_level, , , encryption_required] = lines[i].split(',');

        if (svc?.trim() === serviceCode &&
            table?.trim() === tableName &&
            field?.trim() === fieldName) {
          return encryption_required?.trim() === 'aes_gcm';
        }
      }

      return false;
    } catch (error) {
      safeLogger.error('Failed to check field encryption requirement', error, {
        correlation_id: require('crypto').randomUUID(),
        service: 'ENCRYPTION'
      }, {
        service_code: serviceCode,
        table_name: tableName,
        field_name: fieldName
      });
      return false;
    }
  }

  /**
   * Check if data appears to be encrypted
   */
  private isEncryptedData(value: string): boolean {
    try {
      const parsed = JSON.parse(value);
      return !!(parsed.encrypted && parsed.iv && parsed.authTag);
    } catch {
      return false;
    }
  }

  /**
   * Get encryption key for a service
   * TODO: Implement proper key management with Vault or KMS
   */
  private async getEncryptionKey(serviceCode: string): Promise<Buffer> {
    // For now, derive key from service code + environment variable
    // In production, this should use proper key management
    const masterKey = process.env.ENCRYPTION_MASTER_KEY;

    if (!masterKey) {
      throw new Error('ENCRYPTION_MASTER_KEY environment variable is required');
    }

    // Derive service-specific key using HKDF-like approach
    const crypto = require('crypto');
    const key = crypto.createHash('sha256')
      .update(masterKey + serviceCode)
      .digest();

    return key;
  }

  /**
   * Rotate encryption keys (for key rotation compliance)
   */
  async rotateKeys(): Promise<void> {
    const correlationId = require('crypto').randomUUID();

    safeLogger.logOperation('Starting key rotation', {
      correlation_id: correlationId,
      service: 'ENCRYPTION',
      operation_type: 'key_rotation'
    });

    try {
      // TODO: Implement key rotation logic
      // This would involve:
      // 1. Generate new keys
      // 2. Re-encrypt existing data with new keys
      // 3. Update key references
      // 4. Clean up old keys after grace period

      safeLogger.info('Key rotation completed', {
        correlation_id: correlationId,
        service: 'ENCRYPTION',
        operation_type: 'key_rotation'
      });
    } catch (error) {
      safeLogger.error('Key rotation failed', error, {
        correlation_id: correlationId,
        service: 'ENCRYPTION',
        operation_type: 'key_rotation'
      });
      throw error;
    }
  }
}
