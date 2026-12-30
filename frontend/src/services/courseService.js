import api, { getApiErrorMessage } from './api';

export const COURSE_CATEGORIES = [
  'Web Development',
  'Data Analytics',
  'Software Engineering',
  'Data Science',
  'UI/UX Design',
  'Cloud Computing',
  'Business & Management',
  'Cybersecurity',
];

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const LANGUAGE_OPTIONS = ['English', 'Sinhala', 'Tamil'];

export const ORGANIZATION_OPTIONS = [
  'Horizon Tech Academy',
  'Colombo Business Institute',
  'NextGen IT Labs',
  'Kandy Digital College',
  'Southern Academy of Finance',
  'Lanka Digital University',
];

export const DEMO_INSTRUCTOR_ID = '2';

export const AVAILABLE_INSTRUCTORS = [
  {
    id: 2,
    name: 'Yuwantha Perera',
    shortName: 'Yuwantha P.',
    roleTitle: 'Instructor',
    qualification: 'MSc in Software Engineering',
    initials: 'YP',
  },
];

const STATUS_TO_UI = {
  PUBLISHED: 'Active',
  DRAFT: 'Draft',
  ARCHIVED: 'Archived',
};

const STATUS_TO_API = {
  Active: 'PUBLISHED',
  Published: 'PUBLISHED',
  Draft: 'DRAFT',
  Archived: 'ARCHIVED',
};

const BADGE_CYCLE = ['bg-blue-600', 'bg-emerald-600', 'bg-amber-500', 'bg-indigo-600'];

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

export function getDemoInstructorCourses(instructorId) {
  if (instructorId == null) return [];
  return [];
}

export function getCourseCode(title = '') {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const mapApiCourseToUi = (course, index = 0) => {
  if (!course) return null;
  const price = Number(course.price ?? 0);
  const isFree = Boolean(course.isFree) || price === 0;
  const instructors = course.instructor
    ? [
        {
          id: course.instructor.id,
          name: course.instructor.name,
          shortName: course.instructor.name,
          roleTitle: 'Instructor',
          qualification: course.instructor.qualification || 'Authorized Instructor',
          initials: getInitials(course.instructor.name),
        },
      ]
    : [];

  return {
    id: course.id,
    code: course.code || getCourseCode(course.title),
    badgeBg: BADGE_CYCLE[index % BADGE_CYCLE.length],
    coverTitle: course.title,
    coverSubtitle: course.category?.name || 'Course',
    title: course.title,
    organization: course.organization?.name || 'Platform HQ',
    organizationId: course.organizationId ?? null,
    category: course.category?.name || 'General',
    categoryId: course.categoryId ?? null,
    level: course.level || 'Beginner',
    duration: course.duration || '—',
    shortDuration: (course.duration || '—').split('/')[0].split('(')[0].trim(),
    totalHours: 0,
    language: 'English',
    description: course.description || '',
    enrollmentType: isFree ? 'Free' : 'Paid',
    fee: price,
    enrolledCount: course._count?.enrollments ?? course.enrollments?.length ?? 0,
    pendingApprovals: 0,
    completionRate: 0,
    certificatesIssued: 0,
    revenue: Number(course.revenue?.verifiedRevenue ?? 0),
    status: STATUS_TO_UI[course.status] || course.status || 'Draft',
    createdOn: formatDate(course.createdAt),
    thumbnailUrl: course.thumbnailUrl || '',
    instructors,
    modulesCount: 0,
    lessonsCount: 0,
    modules: [],
  };
};

const resolveIds = async (payload) => {
  const [catRes, orgRes, usersRes] = await Promise.all([
    api.get('/admin/categories', { params: { page: 1, limit: 100 } }).catch(() => null),
    api.get('/admin/organizations', { params: { page: 1, limit: 100 } }).catch(() => null),
    api.get('/admin/users', { params: { page: 1, limit: 100, role: 'INSTRUCTOR' } }).catch(() => null),
  ]);

  const categories = catRes?.data?.data?.categories || [];
  const organizations = orgRes?.data?.data?.organizations || [];
  const instructors = usersRes?.data?.data?.users || [];

  const matchedCategory = categories.find(
    (c) => c.name.toLowerCase() === String(payload.category || '').trim().toLowerCase()
  );
  const matchedOrg = organizations.find(
    (o) => o.name.toLowerCase() === String(payload.organization || '').trim().toLowerCase()
  );

  const firstSelectedInstructor = (payload.instructors || [])[0];
  let instructorId = null;
  if (firstSelectedInstructor) {
    if (typeof firstSelectedInstructor.id === 'number') {
      instructorId = firstSelectedInstructor.id;
    } else {
      const matchedInst = instructors.find(
        (u) => u.name.toLowerCase() === String(firstSelectedInstructor.name || '').toLowerCase()
      );
      instructorId = matchedInst ? matchedInst.id : null;
    }
  }

  return {
    categoryId: payload.categoryId ?? matchedCategory?.id ?? null,
    organizationId: payload.organizationId ?? matchedOrg?.id ?? null,
    instructorId,
  };
};

const courseService = {
  async getCourses(params = {}) {
    try {
      const response = await api.get('/admin/courses', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const courses = (payload.courses || []).map(mapApiCourseToUi);
      const s = payload.summary || {};
      const orgCount = new Set(courses.map((c) => c.organization)).size;

      return {
        courses,
        summary: {
          totalCourses: s.total ?? courses.length,
          organizationsCount: orgCount,
          publishedActive: s.published ?? 0,
          paidCount: Math.max(0, (s.total ?? courses.length) - (s.freeCourses ?? 0)),
          freeCount: s.freeCourses ?? 0,
          archivedCourses: s.archived ?? 0,
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load courses.'));
    }
  },

  async getCourseById(id) {
    try {
      const response = await api.get(`/admin/courses/${id}`);
      const course = response.data?.data?.course;
      if (!course) throw new Error('Course not found.');
      return mapApiCourseToUi(course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to load course details.'));
    }
  },

  async createCourse(payload) {
    try {
      const ids = await resolveIds(payload);
      const isFree = payload.enrollmentType === 'Free';
      const price = isFree ? 0 : Number(payload.fee || 0);

      const response = await api.post('/admin/courses', {
        title: payload.title.trim(),
        description: payload.description?.trim() || null,
        thumbnailUrl: payload.thumbnailUrl || null,
        price,
        isFree,
        level: payload.level || 'Beginner',
        duration: payload.duration?.trim() || null,
        status: payload.publishImmediately ? 'PUBLISHED' : 'DRAFT',
        categoryId: ids.categoryId,
        organizationId: ids.organizationId,
        instructorId: ids.instructorId,
      });

      return mapApiCourseToUi(response.data?.data?.course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to create course.'));
    }
  },

  async updateCourse(id, payload) {
    try {
      const ids = await resolveIds(payload);
      const isFree = payload.enrollmentType === 'Free';
      const price = isFree ? 0 : Number(payload.fee || 0);

      const response = await api.put(`/admin/courses/${id}`, {
        title: payload.title.trim(),
        description: payload.description?.trim() || null,
        thumbnailUrl: payload.thumbnailUrl ?? null,
        price,
        isFree,
        level: payload.level || 'Beginner',
        duration: payload.duration?.trim() || null,
        status: STATUS_TO_API[payload.status] || 'DRAFT',
        categoryId: ids.categoryId,
        organizationId: ids.organizationId,
        instructorId: ids.instructorId,
      });

      return mapApiCourseToUi(response.data?.data?.course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update course.'));
    }
  },

  async updateCourseStatus(id, nextStatus) {
    try {
      const response = await api.patch(`/admin/courses/${id}/status`, {
        status: STATUS_TO_API[nextStatus] || String(nextStatus).toUpperCase(),
      });
      return mapApiCourseToUi(response.data?.data?.course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update course status.'));
    }
  },

  async assignInstructor(courseId, instructor) {
    try {
      const response = await api.patch(`/admin/courses/${courseId}/instructor`, {
        instructorId: instructor?.id ?? null,
      });
      return mapApiCourseToUi(response.data?.data?.course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to assign instructor.'));
    }
  },

  async removeInstructor(courseId) {
    try {
      const response = await api.patch(`/admin/courses/${courseId}/instructor`, {
        instructorId: null,
      });
      return mapApiCourseToUi(response.data?.data?.course);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to remove instructor.'));
    }
  },
};

export default courseService;