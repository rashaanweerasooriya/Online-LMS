import api from './api';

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

let MOCK_CATEGORIES = [
  {
    id: 'CAT-001',
    name: 'Software Engineering',
    shortLabel: 'Software Eng.',
    slug: 'software-engineering',
    shortCode: 'SE',
    description:
      'Full-stack web development, REST APIs, relational database modeling, and modern JavaScript/TypeScript frameworks.',
    coursesCount: 16,
    studentsCount: 1140,
    displayOrder: 1,
    accentColor: 'blue',
    status: 'Active',
  },
  {
    id: 'CAT-002',
    name: 'Data Science & Analytics',
    shortLabel: 'Data Science',
    slug: 'data-science-analytics',
    shortCode: 'DS',
    description:
      'Python data analysis, SQL reporting, Power BI dashboards, and machine learning.',
    coursesCount: 11,
    studentsCount: 620,
    displayOrder: 2,
    accentColor: 'emerald',
    status: 'Active',
  },
  {
    id: 'CAT-003',
    name: 'UI/UX & Product Design',
    shortLabel: 'UI/UX Design',
    slug: 'ui-ux-product-design',
    shortCode: 'UX',
    description:
      'Design systems, Figma prototyping, accessibility standards, and user research.',
    coursesCount: 8,
    studentsCount: 490,
    displayOrder: 3,
    accentColor: 'amber',
    status: 'Active',
  },
  {
    id: 'CAT-004',
    name: 'Cloud Computing',
    shortLabel: 'Cloud Computing',
    slug: 'cloud-computing',
    shortCode: 'CC',
    description:
      'Enterprise cloud architecture, container orchestration, and DevOps pipelines.',
    coursesCount: 7,
    studentsCount: 340,
    displayOrder: 4,
    accentColor: 'purple',
    status: 'Active',
  },
  {
    id: 'CAT-005',
    name: 'Cybersecurity & IS Audit',
    shortLabel: 'Cybersecurity',
    slug: 'cybersecurity-is-audit',
    shortCode: 'CS',
    description:
      'Network defense, OWASP security hardening, governance, risk, and information systems auditing.',
    coursesCount: 2,
    studentsCount: 180,
    displayOrder: 5,
    accentColor: 'sky',
    status: 'Active',
  },
  {
    id: 'CAT-006',
    name: 'Business & Management',
    shortLabel: 'Business Mgmt.',
    slug: 'business-management',
    shortCode: 'BM',
    description:
      'Strategic leadership, financial risk analysis, operations management, and corporate governance.',
    coursesCount: 1,
    studentsCount: 120,
    displayOrder: 6,
    accentColor: 'blue',
    status: 'Active',
  },
  {
    id: 'CAT-007',
    name: 'Mobile App Development',
    shortLabel: 'Mobile Dev.',
    slug: 'mobile-app-development',
    shortCode: 'MD',
    description:
      'Cross-platform mobile apps with Flutter and React Native, state architecture, and app deployment.',
    coursesCount: 1,
    studentsCount: 110,
    displayOrder: 7,
    accentColor: 'emerald',
    status: 'Active',
  },
  {
    id: 'CAT-008',
    name: 'Artificial Intelligence',
    shortLabel: 'AI & ML',
    slug: 'artificial-intelligence',
    shortCode: 'AI',
    description:
      'Applied machine learning models, natural language processing, and generative AI integrations.',
    coursesCount: 1,
    studentsCount: 95,
    displayOrder: 8,
    accentColor: 'purple',
    status: 'Active',
  },
  {
    id: 'CAT-009',
    name: 'DevOps & Automation',
    shortLabel: 'DevOps',
    slug: 'devops-automation',
    shortCode: 'DO',
    description:
      'CI/CD pipelines, Docker containers, infrastructure as code, and production monitoring.',
    coursesCount: 1,
    studentsCount: 75,
    displayOrder: 9,
    accentColor: 'sky',
    status: 'Active',
  },
  {
    id: 'CAT-010',
    name: 'ERP & Enterprise Systems',
    shortLabel: 'ERP Systems',
    slug: 'erp-enterprise-systems',
    shortCode: 'ER',
    description:
      'Enterprise resource planning workflows across SAP, Oracle, and Odoo business modules.',
    coursesCount: 0,
    studentsCount: 0,
    displayOrder: 10,
    accentColor: 'amber',
    status: 'Active',
  },
  {
    id: 'CAT-011',
    name: 'Archived Web Foundations',
    shortLabel: 'Web Foundations',
    slug: 'archived-web-foundations',
    shortCode: 'WF',
    description:
      'Retired introductory HTML and CSS syllabus replaced by modern Software Engineering tracks.',
    coursesCount: 0,
    studentsCount: 0,
    displayOrder: 11,
    accentColor: 'slate',
    status: 'Inactive',
  },
  {
    id: 'CAT-012',
    name: 'Legacy IT Certifications',
    shortLabel: 'Legacy IT',
    slug: 'legacy-it-certifications',
    shortCode: 'GS',
    description:
      'Archived preparatory tracks no longer accepting new student enrollments.',
    coursesCount: 0,
    studentsCount: 0,
    displayOrder: 12,
    accentColor: 'slate',
    status: 'Inactive',
  },
];

const categoryService = {
  async getCategories(params = {}) {
    try {
      const response = await api.get('/admin/categories', { params });
      return response.data;
    } catch {
      const activeCount = MOCK_CATEGORIES.filter((c) => c.status === 'Active').length;
      const totalCourses = MOCK_CATEGORIES.reduce(
        (sum, c) => sum + (c.coursesCount || 0),
        0
      );
      const topCategory = [...MOCK_CATEGORIES].sort(
        (a, b) => (b.coursesCount || 0) - (a.coursesCount || 0)
      )[0];

      return {
        categories: [...MOCK_CATEGORIES],
        summary: {
          totalCategories: MOCK_CATEGORIES.length,
          activeCategories: activeCount,
          categorizedCourses: totalCourses,
          topCategoryName: topCategory?.shortLabel || topCategory?.name || '—',
          topCategoryCourses: topCategory?.coursesCount ?? 0,
          topCategoryStudents: topCategory?.studentsCount ?? 0,
        },
      };
    }
  },

  async getNextDisplayOrder() {
    try {
      const { categories } = await this.getCategories();
      const maxOrder = categories.reduce(
        (max, c) => Math.max(max, Number(c.displayOrder || 0)),
        0
      );
      return maxOrder + 1;
    } catch {
      return MOCK_CATEGORIES.length + 1;
    }
  },

  async getCategoryById(id) {
    try {
      const response = await api.get(`/admin/categories/${id}`);
      return response.data;
    } catch {
      const found = MOCK_CATEGORIES.find((c) => String(c.id) === String(id));
      if (!found) throw new Error('Category not found.');
      return { ...found };
    }
  },

  async createCategory(payload) {
    try {
      const response = await api.post('/admin/categories', payload);
      return response.data;
    } catch {
      const nextNum = String(MOCK_CATEGORIES.length + 1).padStart(3, '0');
      const cleanName = payload.name.trim();
      const newCategory = {
        id: `CAT-${nextNum}`,
        name: cleanName,
        shortLabel: cleanName.length > 16 ? `${cleanName.slice(0, 14)}...` : cleanName,
        slug: slugifyCategory(payload.slug || cleanName),
        shortCode: (payload.shortCode || generateShortCode(cleanName))
          .trim()
          .slice(0, 3)
          .toUpperCase(),
        description: payload.description.trim(),
        coursesCount: 0,
        studentsCount: 0,
        displayOrder: Number(payload.displayOrder) || MOCK_CATEGORIES.length + 1,
        accentColor: payload.accentColor || 'blue',
        status: payload.isActive ? 'Active' : 'Inactive',
      };

      MOCK_CATEGORIES = [...MOCK_CATEGORIES, newCategory];
      return newCategory;
    }
  },

  async updateCategory(id, payload) {
    try {
      const response = await api.put(`/admin/categories/${id}`, payload);
      return response.data;
    } catch {
      let updated = null;
      MOCK_CATEGORIES = MOCK_CATEGORIES.map((cat) => {
        if (String(cat.id) !== String(id)) return cat;
        const cleanName = payload.name.trim();
        updated = {
          ...cat,
          name: cleanName,
          slug: slugifyCategory(payload.slug || cleanName),
          shortCode: (payload.shortCode || generateShortCode(cleanName))
            .trim()
            .slice(0, 3)
            .toUpperCase(),
          displayOrder: Number(payload.displayOrder) || cat.displayOrder,
          description: payload.description.trim(),
          accentColor: payload.accentColor || cat.accentColor,
          status: payload.isActive ? 'Active' : 'Inactive',
        };
        return updated;
      });
      if (!updated) throw new Error('Category not found.');
      return updated;
    }
  },

  async deleteCategory(id) {
    try {
      await api.delete(`/admin/categories/${id}`);
      return { success: true };
    } catch {
      const target = MOCK_CATEGORIES.find((c) => String(c.id) === String(id));
      if (!target) throw new Error('Category not found.');
      if (target.coursesCount > 0) {
        throw new Error(
          `Cannot delete "${target.name}" while ${target.coursesCount} courses are linked. Reassign courses or deactivate the category instead.`
        );
      }
      MOCK_CATEGORIES = MOCK_CATEGORIES.filter((c) => String(c.id) !== String(id));
      return { success: true };
    }
  },
};

export default categoryService;