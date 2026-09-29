import { Category } from '../types';
import { MOCK_CATEGORIES } from '../data/mockData';

export const mockCategoryService = {
  async getCategories(customCategories?: Category[]): Promise<Category[]> {
    return customCategories || MOCK_CATEGORIES;
  },
};
