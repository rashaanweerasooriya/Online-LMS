import api, { getApiErrorMessage } from './api';

export const CATEGORY_ACCENT_COLORS = [
  {
    key: 'blue',
    label: 'Blue',
    swatch: 'bg-blue-600',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-600',
  },
  {
    key: 'emerald',
    label: 'Green',
    swatch: 'bg-emerald-600',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-600',
  },
  {
    key: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-500',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-600',
  },
  {
    key: 'purple',
    label: 'Purple',
    swatch: 'bg-purple-600',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-600',
  },
  {
    key: 'sky',
    label: 'Sky',
    swatch: 'bg-sky-500',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-600',
  },
  {
    key: 'slate',
    label: 'Slate',
    swatch: 'bg-slate-600',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-600',
  },
];

const ACCENT_CYCLE = ['blue', 'emerald', 'amber', 'purple', 'sky'];

const STATUS_TO_UI = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
};

export function getAccentStyle(colorKey = 'blue') {
  return (
    CATEGORY_ACCENT_COLORS.find((c) => c.key === colorKey) ||
    CATEGORY_ACCENT_COLORS[0]
  );
}

export function slugifyCategory(text = '') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateShortCode(name = '') {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !['and', 'of', 'the', 'for', 'in'].includes(w.toLowerCase()));
  if (words.length === 0) return 'CT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const mapApiCategoryToUi = (cat, index = 0) => {
  if (!cat) return null;
  const coursesCount = cat._count?.courses ?? cat.courses?.length ?? 0;

  return {
    id: cat.id,
    name: cat.name,
    shortLabel: cat.name.length > 16 ? `${cat.name.slice(0, 14)}...` : cat.name,
    slug: cat.slug,
    shortCode: generateShortCode(cat.name),
    description: cat.description || '',
    coursesCount,
    studentsCount: 0,
    displayOrder: cat.displayOrder ?? index + 1,
    accentColor: ACCENT_CYCLE[index % ACCENT_CYCLE.length],
    status: STATUS_TO_UI[cat.status] || cat.status || 'Active',
    courses: cat.courses || [],
  };
};

const categoryService = {
  async getCategories(params = {}) {
    try {
      const response = await api.get('/admin/categories', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const categories = (payload.categories || []).map(mapApiCategoryToUi);
      const s = payload.summary || {};
      const topCategory = [...categories].sort(
        (a, b) => (b.coursesCount || 0) - (a.coursesCount || 0)
      )[0];

      return {
        categories,
        summary: {
          totalCategories: s.total ?? categories.length,
          activeCategories: s.active ?? 0,
          categorizedCourses: s.categorizedCourses ?? 0,
          topCategoryName: topCategory?.shortLabel || topCategory?.name || '—',
          topCategoryCourses: topCategory?.coursesCount ?? 0,
          topCategoryStudents: topCategory?.studentsCount ?? 0,
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load categories.'));
    }
  },

  async getNextDisplayOrder() {
    try {
      const { categories } = await this.getCategories();
      return categories.length + 1;
    } catch {
      return 1;
    }
  },

  async getCategoryById(id) {
    try {
      const response = await api.get(`/admin/categories/${id}`);
      const cat = response.data?.data?.category;
      if (!cat) throw new Error('Category not found.');
      return mapApiCategoryToUi(cat);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to load category.'));
    }
  },

  async createCategory(payload) {
    try {
      const response = await api.post('/admin/categories', {
        name: payload.name.trim(),
        slug: slugifyCategory(payload.slug || payload.name),
        description: payload.description?.trim() || null,
        status: payload.isActive ? 'ACTIVE' : 'INACTIVE',
      });
      return mapApiCategoryToUi(response.data?.data?.category);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to create category.'));
    }
  },

  async updateCategory(id, payload) {
    try {
      const response = await api.put(`/admin/categories/${id}`, {
        name: payload.name.trim(),
        slug: slugifyCategory(payload.slug || payload.name),
        description: payload.description?.trim() || null,
        status: payload.isActive ? 'ACTIVE' : 'INACTIVE',
      });
      return mapApiCategoryToUi(response.data?.data?.category);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update category.'));
    }
  },

  async deleteCategory(id) {
    try {
      await api.delete(`/admin/categories/${id}`);
      return { success: true };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to delete category.'));
    }
  },
};

export default categoryService;