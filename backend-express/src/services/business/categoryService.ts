import { skeyDataService } from '../skeyDataService';
import type { SkeyCategory } from '../../types/skey';

/**
 * Category business service.
 *
 * Handles category-related business operations by delegating to the Skey data
 * gateway. Categories are read-only from the Skey Store local database.
 */
export class CategoryService {
  async getCategories(activeOnly = true): Promise<SkeyCategory[]> {
    return skeyDataService.getCategories(activeOnly);
  }

  async getAllCategories(): Promise<SkeyCategory[]> {
    const categories = await skeyDataService.getCategories(false);
    // Management view: newest first, always — a freshly created category
    // must surface at the top for admins and inspectors regardless of the
    // underlying source ordering (local DB or Skey ERP).
    return [...categories].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getCategoryBySlug(slug: string): Promise<SkeyCategory | null> {
    return skeyDataService.getCategoryBySlug(slug);
  }

  async getCategoryById(id: string): Promise<SkeyCategory | null> {
    return skeyDataService.getCategoryById(id);
  }

  /**
   * Groups — STORE-LOCAL DEFINITION (documented, not confirmed Skey ERP fact):
   * a "group" is a top-level category, i.e. a category with no parent
   * (parentId null). This holds for the local catalog hierarchy. Whether Skey
   * ERP has an independent Groups entity is UNKNOWN until its real schema is
   * confirmed; when Skey is connected these same methods will resolve against
   * whatever parent hierarchy the confirmed schema exposes.
   */
  async getGroups(): Promise<SkeyCategory[]> {
    const categories = await skeyDataService.getCategories(true);
    return categories.filter((category) => !category.parentId);
  }

  async getGroupCategories(groupId: string): Promise<SkeyCategory[]> {
    const categories = await skeyDataService.getCategories(true);
    return categories.filter((category) => category.parentId === groupId);
  }

  /**
   * Returns the group's own id plus the ids of its child categories —
   * the full set a group's products can belong to under the current
   * parent/child hierarchy.
   */
  async getGroupCategoryIds(groupId: string): Promise<string[]> {
    const children = await this.getGroupCategories(groupId);
    return [groupId, ...children.map((child) => child.id)];
  }

  async getProductCategories(): Promise<SkeyCategory[]> {
    return skeyDataService.getProductCategories();
  }

  async getCategoryCount(activeOnly = true): Promise<number> {
    return skeyDataService.getCategoryCount(activeOnly);
  }
}

export const categoryService = new CategoryService();
