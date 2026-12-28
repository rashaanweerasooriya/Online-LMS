const crypto = require('crypto');
const courseRepository = require('../repositories/courseRepository');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const AppError = require('../utils/appError');
const { COURSE_STATUS, ROLES } = require('../constants/roles');

const VALID_STATUSES = Object.values(COURSE_STATUS);

const parsePositiveInt = (rawId, label = 'ID') => {
  const parsed = Number.parseInt(rawId, 10);
  if (Number.isNaN(parsed) || parsed < 1 || String(parsed) !== String(rawId).trim()) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return parsed;
};

const normalizeOptionalString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
};

const generateCourseCode = (title) => {
  const words = String(title)
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials =
    words.length >= 2
      ? words.slice(0, 2).map((w) => w[0]).join('').toUpperCase()
      : (words[0] || 'CR').slice(0, 2).toUpperCase();

  const suffix = crypto.randomInt(100, 1000);
  return `CRS-${initials}-${suffix}`;
};

const formatCourse = (course) => ({
  ...course,
  price: Number(course.price),
});

const validateRelations = async ({ categoryId, organizationId, instructorId }) => {
  if (categoryId !== undefined && categoryId !== null) {
    const category = await courseRepository.findCategoryById(categoryId);
    if (!category) {
      throw new AppError('Selected category was not found.', 404);
    }
  }

  if (organizationId !== undefined && organizationId !== null) {
    const organization = await courseRepository.findOrganizationById(organizationId);
    if (!organization) {
      throw new AppError('Selected organization was not found.', 404);
    }
  }

  if (instructorId !== undefined && instructorId !== null) {
    const instructor = await courseRepository.findUserById(instructorId);
    if (!instructor) {
      throw new AppError('Selected instructor was not found.', 404);
    }
    if (instructor.role !== ROLES.INSTRUCTOR) {
      throw new AppError('Assigned user must have the INSTRUCTOR role.', 400);
    }
  }
};

const parseNullableFk = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  return Number(value);
};

const courseService = {
  async listCourses(query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = {};

    if (query.search && String(query.search).trim()) {
      const term = String(query.search).trim();
      where.OR = [
        { title: { contains: term } },
        { code: { contains: term } },
        { description: { contains: term } },
      ];
    }

    if (query.status && String(query.status).toUpperCase() !== 'ALL') {
      const normalizedStatus = String(query.status).toUpperCase();
      if (VALID_STATUSES.includes(normalizedStatus)) {
        where.status = normalizedStatus;
      }
    }

    if (query.categoryId && String(query.categoryId) !== 'ALL') {
      const categoryId = Number.parseInt(query.categoryId, 10);
      if (!Number.isNaN(categoryId) && categoryId > 0) {
        where.categoryId = categoryId;
      }
    }

    if (query.organizationId && String(query.organizationId) !== 'ALL') {
      const organizationId = Number.parseInt(query.organizationId, 10);
      if (!Number.isNaN(organizationId) && organizationId > 0) {
        where.organizationId = organizationId;
      }
    }

    if (query.instructorId && String(query.instructorId) !== 'ALL') {
      if (String(query.instructorId).toUpperCase() === 'UNASSIGNED') {
        where.instructorId = null;
      } else {
        const instructorId = Number.parseInt(query.instructorId, 10);
        if (!Number.isNaN(instructorId) && instructorId > 0) {
          where.instructorId = instructorId;
        }
      }
    }

    if (query.isFree === 'true' || query.isFree === 'false') {
      where.isFree = query.isFree === 'true';
    }

    const [{ courses, total }, summary] = await Promise.all([
      courseRepository.findCourses({ where, skip, take: limit }),
      courseRepository.getSummaryCounts(),
    ]);

    return {
      courses: courses.map(formatCourse),
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getCourseById(rawId) {
    const id = parsePositiveInt(rawId, 'course ID');
    const course = await courseRepository.findByIdWithDetails(id);

    if (!course) {
      throw new AppError('Course not found.', 404);
    }

    return { course: formatCourse(course) };
  },

  async createCourse(payload) {
    const title = payload.title.trim();

    let code =
      payload.code && String(payload.code).trim()
        ? String(payload.code).trim().toUpperCase()
        : generateCourseCode(title);

    const existingCode = await courseRepository.findByCode(code);
    if (existingCode) {
      if (payload.code && String(payload.code).trim()) {
        throw new AppError('A course with this code already exists.', 409);
      }
      code = `${code}-${crypto.randomInt(10, 99)}`;
    }

    const categoryId = parseNullableFk(payload.categoryId) ?? null;
    const organizationId = parseNullableFk(payload.organizationId) ?? null;
    const instructorId = parseNullableFk(payload.instructorId) ?? null;

    await validateRelations({ categoryId, organizationId, instructorId });

    const rawPrice =
      payload.price !== undefined && payload.price !== '' && payload.price !== null
        ? Number(payload.price)
        : 0;
    const isFree =
      payload.isFree !== undefined ? Boolean(payload.isFree) : rawPrice === 0;
    const finalPrice = isFree ? 0 : rawPrice;

    const course = await courseRepository.create({
      code,
      title,
      description: normalizeOptionalString(payload.description) ?? null,
      thumbnailUrl: normalizeOptionalString(payload.thumbnailUrl) ?? null,
      price: finalPrice,
      isFree,
      level: normalizeOptionalString(payload.level) || 'Beginner',
      duration: normalizeOptionalString(payload.duration) ?? null,
      maxEnrollments: payload.maxEnrollments ? Number(payload.maxEnrollments) : 250,
      status: payload.status
        ? String(payload.status).toUpperCase()
        : COURSE_STATUS.DRAFT,
      categoryId,
      organizationId,
      instructorId,
    });

    return { course: formatCourse(course) };
  },

  async updateCourse(rawId, payload) {
    const id = parsePositiveInt(rawId, 'course ID');
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new AppError('Course not found.', 404);
    }

    const updateData = {};

    if (payload.title !== undefined) {
      updateData.title = payload.title.trim();
    }

    if (payload.code !== undefined) {
      const nextCode = String(payload.code).trim().toUpperCase();
      if (nextCode !== existing.code) {
        const duplicateCode = await courseRepository.findByCode(nextCode);
        if (duplicateCode) {
          throw new AppError('Another course with this code already exists.', 409);
        }
        updateData.code = nextCode;
      }
    }

    const categoryId = parseNullableFk(payload.categoryId);
    const organizationId = parseNullableFk(payload.organizationId);
    const instructorId = parseNullableFk(payload.instructorId);

    await validateRelations({ categoryId, organizationId, instructorId });

    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (organizationId !== undefined) updateData.organizationId = organizationId;
    if (instructorId !== undefined) updateData.instructorId = instructorId;

    if (payload.description !== undefined) {
      updateData.description = normalizeOptionalString(payload.description);
    }
    if (payload.thumbnailUrl !== undefined) {
      updateData.thumbnailUrl = normalizeOptionalString(payload.thumbnailUrl);
    }
    if (payload.level !== undefined) {
      updateData.level = normalizeOptionalString(payload.level) || 'Beginner';
    }
    if (payload.duration !== undefined) {
      updateData.duration = normalizeOptionalString(payload.duration);
    }
    if (payload.maxEnrollments !== undefined && payload.maxEnrollments !== '') {
      updateData.maxEnrollments = Number(payload.maxEnrollments);
    }
    if (payload.status !== undefined) {
      updateData.status = String(payload.status).toUpperCase();
    }

    if (payload.isFree !== undefined || payload.price !== undefined) {
      const nextIsFree =
        payload.isFree !== undefined
          ? Boolean(payload.isFree)
          : Number(payload.price) === 0;
      updateData.isFree = nextIsFree;
      updateData.price = nextIsFree
        ? 0
        : payload.price !== undefined
        ? Number(payload.price)
        : Number(existing.price);
    }

    const course = await courseRepository.update(id, updateData);
    return { course: formatCourse(course) };
  },

  async updateCourseStatus(rawId, status) {
    const id = parsePositiveInt(rawId, 'course ID');
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new AppError('Course not found.', 404);
    }

    const course = await courseRepository.update(id, {
      status: String(status).toUpperCase(),
    });
    return { course: formatCourse(course) };
  },

  async assignInstructor(rawId, rawInstructorId) {
    const id = parsePositiveInt(rawId, 'course ID');
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new AppError('Course not found.', 404);
    }

    const instructorId = parseNullableFk(rawInstructorId);
    await validateRelations({ instructorId });

    const course = await courseRepository.update(id, { instructorId });
    return { course: formatCourse(course) };
  },

  async deleteCourse(rawId) {
    const id = parsePositiveInt(rawId, 'course ID');
    const existing = await courseRepository.findById(id);

    if (!existing) {
      throw new AppError('Course not found.', 404);
    }

    const deleted = await courseRepository.delete(id);
    return { deleted };
  },
};

module.exports = courseService;