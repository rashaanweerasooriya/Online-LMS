import api, { getApiErrorMessage } from './api';

export const ORGANIZATION_TYPES = [
  'Training Center',
  'Educational Institution',
  'Private Academy',
];

const STATUS_TO_UI = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  PENDING: 'Pending',
  PUBLISHED: 'Active',
  DRAFT: 'Pending',
  ARCHIVED: 'Inactive',
};

const ROLE_TO_UI = {
  ADMIN: 'Administrator',
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const parseAddressParts = (address = '') => {
  const parts = String(address || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    streetAddress: parts[0] || '',
    city: parts[1] || parts[0] || 'Colombo',
    province: parts[2] || '',
  };
};

export function getOrgCode(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'OR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const mapApiOrgToUi = (org) => {
  if (!org) return null;
  const { streetAddress, city, province } = parseAddressParts(org.address);
  const users = org.users || [];
  const courses = org.courses || [];

  const instructorsCount = users.filter((u) => u.role === 'INSTRUCTOR').length;
  const studentsCount = users.filter((u) => u.role === 'STUDENT').length;
  const membersCount = org._count?.users ?? users.length;
  const coursesCount = org._count?.courses ?? courses.length;

  return {
    id: org.id,
    code: org.code || getOrgCode(org.name),
    name: org.name,
    type: org.type || ORGANIZATION_TYPES[0],
    email: org.email,
    phone: org.phone || '',
    website: org.website || '',
    registrationCode: org.code || '',
    streetAddress,
    city,
    province,
    postalCode: '',
    description:
      org.description ||
      `${org.name} registered workspace on Online LMS.`,
    status: STATUS_TO_UI[org.status] || org.status || 'Active',
    registeredDate: formatDate(org.createdAt),
    logoUrl: org.logoUrl || '',
    instructorsCount,
    studentsCount,
    membersCount,
    coursesCount,
    paidCoursesCount: courses.filter((c) => Number(c.price || 0) > 0).length,
    freeCoursesCount: courses.filter((c) => Number(c.price || 0) === 0).length,
    activeEnrollments: 0,
    avgCompletion: 0,
    revenue: org.revenue || {
      verifiedRevenue: 0,
      verifiedNet: 0,
      verifiedPaymentsCount: 0,
    },
    members: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: ROLE_TO_UI[u.role] || u.role,
      joinedDate: formatDate(u.createdAt),
      status: STATUS_TO_UI[u.status] || u.status,
    })),
    courses: courses.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category?.name || 'General',
      instructor: c.instructor?.name || 'Unassigned',
      enrolled: c._count?.enrollments ?? 0,
      status: STATUS_TO_UI[c.status] || c.status,
    })),
    academicRecords: [],
  };
};

const organizationService = {
  async getOrganizations(params = {}) {
    try {
      const response = await api.get('/admin/organizations', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const organizations = (payload.organizations || []).map(mapApiOrgToUi);
      const s = payload.summary || {};

      const totalMembers = organizations.reduce(
        (sum, o) => sum + (o.membersCount || 0),
        0
      );
      const totalCourses = organizations.reduce(
        (sum, o) => sum + (o.coursesCount || 0),
        0
      );

      return {
        organizations,
        summary: {
          totalOrganizations: s.total ?? organizations.length,
          activeInstitutions: s.active ?? 0,
          pendingVerification: s.pending ?? 0,
          totalOrgMembers: totalMembers,
          organizationCourses: totalCourses,
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load organizations.'));
    }
  },

  async getOrganizationById(id) {
    try {
      const response = await api.get(`/admin/organizations/${id}`);
      const org = response.data?.data?.organization;
      if (!org) throw new Error('Organization not found.');
      return mapApiOrgToUi(org);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to load organization details.'));
    }
  },

  async createOrganization(payload) {
    try {
      const address = [payload.streetAddress, payload.city, payload.province]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join(', ');

      const response = await api.post('/admin/organizations', {
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || null,
        address: address || null,
        website: payload.website?.trim() || null,
        code: payload.registrationCode?.trim() || undefined,
        logoUrl: payload.logoUrl || null,
        status: payload.activateImmediately ? 'ACTIVE' : 'PENDING',
      });

      return mapApiOrgToUi(response.data?.data?.organization);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to register organization.'));
    }
  },

  async updateOrganization(id, payload) {
    try {
      const address = [payload.streetAddress, payload.city, payload.province]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join(', ');

      const response = await api.put(`/admin/organizations/${id}`, {
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || null,
        address: address || null,
        website: payload.website?.trim() || null,
        code: payload.registrationCode?.trim() || undefined,
        logoUrl: payload.logoUrl ?? null,
        status: payload.isActive ? 'ACTIVE' : 'INACTIVE',
      });

      return mapApiOrgToUi(response.data?.data?.organization);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update organization.'));
    }
  },

  async updateOrganizationStatus(id, nextStatus) {
    try {
      const apiStatus = String(nextStatus || 'ACTIVE').toUpperCase();
      const response = await api.patch(`/admin/organizations/${id}/status`, {
        status: apiStatus,
      });
      return mapApiOrgToUi(response.data?.data?.organization);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update organization status.'));
    }
  },

  async deleteOrganization(id) {
    try {
      await api.delete(`/admin/organizations/${id}`);
      return { success: true };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to delete organization.'));
    }
  },
};

export default organizationService;