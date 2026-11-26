import { skeyDataService } from '../skeyDataService';
import { NotFoundError, ValidationError } from '../../utils/errors';
import { isValidUUID } from '../../utils/helpers';
import {
  DEMO_DATA_NOTICE,
  DEMO_SHIPPING_COMPANIES,
  findDemoShippingCompany,
  isDemoDataEnabled,
} from '../../data/demoCatalog';
import type { SkeyShippingCompany } from '../../types/skey';

const SHIPPING_UNAVAILABLE_REASON = 'Shipping company mapping is not configured.';

interface ShippingCompaniesResult {
  available: boolean;
  demo: boolean;
  companies: SkeyShippingCompany[];
  reason: string;
}

interface ShippingCompanyResult {
  available: boolean;
  demo: boolean;
  company: SkeyShippingCompany | null;
  reason: string;
}

/**
 * Shipping company business service.
 *
 * Shipping companies live exclusively in the Skey ERP. Until the real Skey
 * schema mapping is configured, reads return an explicit `available: false`
 * result. When SKEY_DEMO_DATA=true, clearly marked demo records are served
 * for consultant testing — they are NOT real Skey data and `available`
 * remains false.
 */
export class ShippingService {
  async getCompanies(): Promise<ShippingCompaniesResult> {
    if (!skeyDataService.isShippingCompanyMappingAvailable()) {
      if (isDemoDataEnabled()) {
        return {
          available: false,
          demo: true,
          companies: DEMO_SHIPPING_COMPANIES,
          reason: DEMO_DATA_NOTICE,
        };
      }
      return { available: false, demo: false, companies: [], reason: SHIPPING_UNAVAILABLE_REASON };
    }
    const companies = await skeyDataService.getShippingCompanies();
    return { available: true, demo: false, companies, reason: '' };
  }

  async getCompanyById(id: string): Promise<ShippingCompanyResult> {
    if (!isValidUUID(id)) {
      throw new ValidationError('Shipping company id must be a valid UUID');
    }
    if (!skeyDataService.isShippingCompanyMappingAvailable()) {
      if (isDemoDataEnabled()) {
        const company = findDemoShippingCompany(id);
        if (!company) {
          throw new NotFoundError('Shipping company');
        }
        return { available: false, demo: true, company, reason: DEMO_DATA_NOTICE };
      }
      return { available: false, demo: false, company: null, reason: SHIPPING_UNAVAILABLE_REASON };
    }
    const company = await skeyDataService.getShippingCompanyById(id);
    if (!company) {
      throw new NotFoundError('Shipping company');
    }
    return { available: true, demo: false, company, reason: '' };
  }
}

export const shippingService = new ShippingService();
