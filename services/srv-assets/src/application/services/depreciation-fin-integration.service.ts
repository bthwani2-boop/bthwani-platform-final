import { Injectable } from '@nestjs/common';
import { DepreciationEngine } from './depreciation-engine.service';
import { PostingEngine } from '../../../../srv-fin/src/application/services/posting-engine.service';
import { JournalEntrySource } from '../../../../srv-fin/src/domain';
import { AssetRepository } from '../../infrastructure/repositories/asset.repository';
import { DepreciationEntryRepository } from '../../infrastructure/repositories/depreciation-entry.repository';
import { InjectRepository, InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityRepository, EntityManager } from '@mikro-orm/core';
import { DepreciationEntryEntity } from '../../infrastructure/entities/depreciation-entry.entity';
import { AssetEntity } from '../../infrastructure/entities/asset.entity';
import { LoggerService } from '@core/services/logger.service';

/**
 * Integration service to post depreciation to FIN journal entries
 * Called after depreciation is calculated
 */
@Injectable()
export class DepreciationFinIntegrationService {
  constructor(
    private readonly depreciationEngine: DepreciationEngine,
    private readonly postingEngine: PostingEngine,
    @InjectRepository(DepreciationEntryEntity)
    private readonly depreciationRepo: EntityRepository<DepreciationEntryEntity>,
    @InjectRepository(AssetEntity)
    private readonly assetRepo: EntityRepository<AssetEntity>,
    @InjectEntityManager('default')
    private readonly em: EntityManager,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Post depreciation entries to FIN journal entries
   * This is called after depreciation is calculated for a period
   */
  async postDepreciationToLedger(period: string, postedBy: string): Promise<void> {
    // Get all depreciation entries for the period (with asset relation)
    const entries = await this.depreciationRepo.find({ period }, { populate: ['asset'] });

    if (entries.length === 0) {
      return; // No depreciation to post
    }

    // Group by asset to create journal entries
    const entriesByAsset = new Map<string, DepreciationEntryEntity[]>();
    for (const entry of entries) {
      const assetId = entry.asset?.id || entry.asset_id;
      if (!assetId || !entriesByAsset.has(assetId)) {
        if (assetId) {
          entriesByAsset.set(assetId, []);
        }
      }
      if (assetId) {
        entriesByAsset.get(assetId)!.push(entry);
      }
    }

    // Create journal entry for each asset (or aggregate all)
    // For simplicity, we'll create one entry per asset
    for (const [assetId, assetEntries] of entriesByAsset.entries()) {
      const totalDepreciation = assetEntries.reduce((sum, e) => sum + Number(e.amount), 0);

      // Get asset to find ledger accounts
      const asset = await this.assetRepo.findOne({ id: assetId });

      if (!asset) continue;

      // Get ledger account IDs from asset or config
      const depreciationExpenseAccountId =
        asset.ledger_account_depr_id || process.env.ASSETS_DEPRECIATION_EXPENSE_ACCOUNT_ID || null;
      const accumulatedDepreciationAccountId =
        process.env.ASSETS_ACCUMULATED_DEPRECIATION_ACCOUNT_ID || null;

      if (!depreciationExpenseAccountId || !accumulatedDepreciationAccountId) {
        // Log warning but don't fail - allows depreciation calculation without posting
        this.logger.warn('Missing ledger account IDs for asset', {
          assetId,
          depreciationExpenseAccountId,
          accumulatedDepreciationAccountId,
          message: 'Depreciation calculated but not posted to ledger',
        });
        continue;
      }

      // Create journal entry
      const journalEntry = await this.postingEngine.createJournalEntry({
        date: new Date(),
        source: JournalEntrySource.ASSET,
        source_ref: `DEPR-${period}-${assetId}`,
        description: `Depreciation for asset ${asset.asset_code} - ${period}`,
        lines: [
          {
            ledger_account_id: depreciationExpenseAccountId,
            debit: totalDepreciation,
            credit: 0,
            description: `Depreciation expense for ${asset.asset_code}`,
          },
          {
            ledger_account_id: accumulatedDepreciationAccountId,
            debit: 0,
            credit: totalDepreciation,
            description: `Accumulated depreciation for ${asset.asset_code}`,
          },
        ],
        created_by: postedBy,
      });

      // Update depreciation entries with journal entry ID
      for (const entry of assetEntries) {
        entry.journal_entry_id = journalEntry.id;
      }

      this.logger.log('Depreciation posted to ledger', {
        assetId,
        period,
        journalEntryId: journalEntry.id,
        totalDepreciation,
      });
    }

    await this.em.flush();
  }
}
