import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../core/services/logger.service';
import { CatalogService } from './catalog.service';

export interface PricingRequest {
  items: Array<{ sku: string; quantity: number }>;
  deliveryAddress?: {
    location?: { lat: number; lon: number };
  };
}

export interface PricingResponse {
  subtotal: { amount: string; currency: string };
  deliveryFee: { amount: string; currency: string };
  tax?: { amount: string; currency: string };
  total: { amount: string; currency: string };
  breakdown: Array<{
    sku: string;
    quantity: number;
    unitPrice: { amount: string; currency: string };
    total: { amount: string; currency: string };
  }>;
}

@Injectable()
export class PricingService {
  constructor(
    private readonly catalogService: CatalogService,
    private readonly logger: LoggerService,
  ) {}

  async calculatePricing(request: PricingRequest): Promise<PricingResponse> {
    this.logger.log('Calculating pricing', {
      itemCount: request.items.length,
    });

    const skus = request.items.map((item) => item.sku);
    const products = await this.catalogService.getProducts(skus);

    let subtotalAmount = 0;
    const breakdown: PricingResponse['breakdown'] = [];

    for (const item of request.items) {
      const product = products.get(item.sku);
      if (!product) {
        throw new Error(`Product ${item.sku} not found in catalog`);
      }

      const unitPrice = parseInt(product.unitPrice.amount);
      const itemTotal = unitPrice * item.quantity;
      subtotalAmount += itemTotal;

      breakdown.push({
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: product.unitPrice,
        total: {
          amount: itemTotal.toString(),
          currency: product.unitPrice.currency,
        },
      });
    }

    const deliveryFeeAmount = this.calculateDeliveryFee(request.deliveryAddress);

    const totalAmount = subtotalAmount + deliveryFeeAmount;

    return {
      subtotal: {
        amount: subtotalAmount.toString(),
        currency: 'YER',
      },
      deliveryFee: {
        amount: deliveryFeeAmount.toString(),
        currency: 'YER',
      },
      total: {
        amount: totalAmount.toString(),
        currency: 'YER',
      },
      breakdown,
    };
  }

  private calculateDeliveryFee(deliveryAddress?: PricingRequest['deliveryAddress']): number {
    // قراءة المتغيرات runtime مع قيم افتراضية آمنة
    const baseFee =
      parseInt(process.env.VAR_DSH_DELIV_BASE_FEE_YER || '500', 10) || 500; // YER

    const band1MaxKm =
      parseFloat(process.env.VAR_DSH_DELIV_BAND1_MAX_KM || '3') || 3;
    const band2MaxKm =
      parseFloat(process.env.VAR_DSH_DELIV_BAND2_MAX_KM || '7') || 7;
    const band3MaxKm =
      parseFloat(process.env.VAR_DSH_DELIV_BAND3_MAX_KM || '15') || 15;

    const perKmBand1 =
      parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND1_YER || '150', 10) || 150;
    const perKmBand2 =
      parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND2_YER || '200', 10) || 200;
    const perKmBand3 =
      parseInt(process.env.VAR_DSH_DELIV_PER_KM_BAND3_YER || '250', 10) || 250;

    const minFee =
      parseInt(process.env.VAR_DSH_DELIV_MIN_FEE_YER || '0', 10) || 0;
    const maxFee =
      parseInt(process.env.VAR_DSH_DELIV_MAX_FEE_YER || '0', 10) || 0;

    // TODO: في المستقبل يجب حساب المسافة الفعلية من المتجر إلى العميل باستخدام الـRouting Engine.
    // في الإصدار الحالي، إن لم تُوفر مسافة حقيقية، نفترض مسافة ضمن Band1 كتقريب آمن.
    const distanceKm = this.estimateDistanceKm(deliveryAddress) ?? band1MaxKm;

    let distanceComponent = 0;
    if (distanceKm <= band1MaxKm) {
      distanceComponent = Math.ceil(distanceKm * perKmBand1);
    } else if (distanceKm <= band2MaxKm) {
      distanceComponent = Math.ceil(distanceKm * perKmBand2);
    } else if (distanceKm <= band3MaxKm) {
      distanceComponent = Math.ceil(distanceKm * perKmBand3);
    } else {
      // لمسافات تتجاوز Band3، نستخدم نفس معدل Band3 كحد أعلى
      distanceComponent = Math.ceil(distanceKm * perKmBand3);
    }

    let rawFee = baseFee + distanceComponent;

    if (minFee > 0 && rawFee < minFee) {
      rawFee = minFee;
    }
    if (maxFee > 0 && rawFee > maxFee) {
      rawFee = maxFee;
    }

    return rawFee;
  }

  private estimateDistanceKm(
    _deliveryAddress?: PricingRequest['deliveryAddress'],
  ): number | undefined {
    // Placeholder: لا توجد لدينا نقطة انطلاق المتجر في هذا السياق بعد.
    // يمكن لاحقاً حقن مسافة جاهزة أو توصيل RoutingService لحساب المسافة.
    return undefined;
  }
}
