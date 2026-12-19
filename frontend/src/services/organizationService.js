import api from './api';

export const ORGANIZATION_TYPES = [
  'Training Center',
  'Educational Institution',
  'Private Academy',
];

let MOCK_ORGANIZATIONS = [
  {
    id: 'ORG-001',
    code: 'HT',
    name: 'Horizon Tech Academy',
    type: 'Training Center',
    email: 'info@horizontech.edu.lk',
    phone: '+94 11 268 4410',
    website: 'https://www.horizontech.edu.lk',
    registrationCode: 'REG-EDU-2024-118',
    streetAddress: 'No. 45, Galle Road, Kollupitiya',
    city: 'Colombo 03',
    province: 'Western Province',
    postalCode: '00300',
    description:
      'Accredited technology training center specializing in full-stack software engineering, data analytics, cloud architecture, and professional IT certifications for undergraduate and industry learners.',
    status: 'Active',
    registeredDate: 'Jan 15, 2026',
    logoUrl: '',
    instructorsCount: 24,
    studentsCount: 438,
    membersCount: 462,
    coursesCount: 16,
    paidCoursesCount: 12,
    freeCoursesCount: 4,
    activeEnrollments: 892,
    avgCompletion: 81,
    members: [
      {
        id: 'USR-1042',
        name: 'Dr. Nimal Perera',
        email: 'nimal.perera@lms.lk',
        role: 'Instructor',
        joinedDate: 'Nov 12, 2026',
        status: 'Active',
      },
      {
        id: 'USR-1043',
        name: 'Kavindi Perera',
        email: 'kavindi.p@student.lk',
        role: 'Student',
        joinedDate: 'Nov 18, 2026',
        status: 'Active',
      },
      {
        id: 'USR-1047',
        name: 'Kasun Jayasinghe',
        email: 'kasun.j@student.lk',
        role: 'Student',
        joinedDate: 'Nov 20, 2026',
        status: 'Active',
      },
      {
        id: 'USR-1051',
        name: 'Dilshan Bandara',
        email: 'dilshan.b@lms.lk',
        role: 'Instructor',
        joinedDate: 'Nov 24, 2026',
        status: 'Active',
      },
    ],
    courses: [
      {
        id: 'CRS-101',
        title: 'Full-Stack React & Node.js',
        category: 'Software Engineering',
        instructor: 'Dr. Nimal Perera',
        enrolled: 148,
        status: 'Active',
      },
      {
        id: 'CRS-102',
        title: 'Database Design with MySQL & Prisma',
        category: 'Software Engineering',
        instructor: 'Dr. Nimal Perera',
        enrolled: 112,
        status: 'Active',
      },
      {
        id: 'CRS-103',
        title: 'Enterprise Cloud Architecture',
        category: 'Cloud Computing',
        instructor: 'Dilshan Bandara',
        enrolled: 96,
        status: 'Active',
      },
    ],
    academicRecords: [
      {
        id: 'REC-01',
        batch: '2026 Batch 04 — Software Engineering',
        completedLearners: 124,
        certificatesIssued: 118,
        avgScore: '84%',
        status: 'Completed',
      },
      {
        id: 'REC-02',
        batch: '2026 Batch 05 — Cloud & DevOps',
        completedLearners: 78,
        certificatesIssued: 72,
        avgScore: '79%',
        status: 'Active',
      },
    ],
  },
  {
    id: 'ORG-002',
    code: 'CB',
    name: 'Colombo Business Institute',
    type: 'Educational Institution',
    email: 'admin@cbi.edu.lk',
    phone: '+94 11 255 9012',
    website: 'https://www.cbi.edu.lk',
    registrationCode: 'REG-EDU-2024-205',
    streetAddress: 'No. 112, Havelock Road',
    city: 'Colombo 04',
    province: 'Western Province',
    postalCode: '00400',
    description:
      'Higher education institute delivering business management, applied analytics, and financial risk programs.',
    status: 'Active',
    registeredDate: 'Feb 4, 2026',
    logoUrl: '',
    instructorsCount: 18,
    studentsCount: 366,
    membersCount: 384,
    coursesCount: 14,
    paidCoursesCount: 10,
    freeCoursesCount: 4,
    activeEnrollments: 640,
    avgCompletion: 76,
    members: [
      {
        id: 'USR-1044',
        name: 'Sarah Fernando',
        email: 'sarah.f@edu.lk',
        role: 'Instructor',
        joinedDate: 'Nov 25, 2026',
        status: 'Pending',
      },
      {
        id: 'USR-1045',
        name: 'Dinuka Silva',
        email: 'dinuka.s@student.lk',
        role: 'Student',
        joinedDate: 'Nov 28, 2026',
        status: 'Inactive',
      },
    ],
    courses: [
      {
        id: 'CRS-104',
        title: 'Applied Data Analytics',
        category: 'Data Science & Analytics',
        instructor: 'Sarah Fernando',
        enrolled: 104,
        status: 'Active',
      },
    ],
    academicRecords: [
      {
        id: 'REC-03',
        batch: '2026 Q3 — Business Analytics Diploma',
        completedLearners: 92,
        certificatesIssued: 88,
        avgScore: '81%',
        status: 'Completed',
      },
    ],
  },
  {
    id: 'ORG-003',
    code: 'NK',
    name: 'NextGen IT Labs',
    type: 'Training Center',
    email: 'hello@nextgenlabs.lk',
    phone: '+94 11 278 3300',
    website: 'https://www.nextgenlabs.lk',
    registrationCode: 'REG-EDU-2025-041',
    streetAddress: 'No. 28, New Kandy Road',
    city: 'Malabe',
    province: 'Western Province',
    postalCode: '10115',
    description:
      'Hands-on software engineering and cybersecurity bootcamps tailored for university graduates.',
    status: 'Active',
    registeredDate: 'Mar 12, 2026',
    logoUrl: '',
    instructorsCount: 10,
    studentsCount: 208,
    membersCount: 218,
    coursesCount: 9,
    paidCoursesCount: 6,
    freeCoursesCount: 3,
    activeEnrollments: 385,
    avgCompletion: 83,
    members: [],
    courses: [],
    academicRecords: [],
  },
  {
    id: 'ORG-004',
    code: 'KD',
    name: 'Kandy Digital College',
    type: 'Educational Institution',
    email: 'registrar@kdc.edu.lk',
    phone: '+94 81 223 1140',
    website: 'https://www.kdc.edu.lk',
    registrationCode: 'REG-EDU-2026-019',
    streetAddress: 'No. 74, Peradeniya Road',
    city: 'Kandy',
    province: 'Central Province',
    postalCode: '20000',
    description:
      'Regional digital technology college offering foundation diplomas in IT and multimedia design.',
    status: 'Pending',
    registeredDate: 'May 8, 2026',
    logoUrl: '',
    instructorsCount: 6,
    studentsCount: 158,
    membersCount: 164,
    coursesCount: 6,
    paidCoursesCount: 4,
    freeCoursesCount: 2,
    activeEnrollments: 210,
    avgCompletion: 71,
    members: [],
    courses: [],
    academicRecords: [],
  },
  {
    id: 'ORG-005',
    code: 'SA',
    name: 'Southern Academy of Finance',
    type: 'Private Academy',
    email: 'contact@saf.edu.lk',
    phone: '+94 91 224 8810',
    website: 'https://www.saf.edu.lk',
    registrationCode: 'REG-EDU-2025-088',
    streetAddress: 'No. 19, Wakwella Road',
    city: 'Galle',
    province: 'Southern Province',
    postalCode: '80000',
    description:
      'Private academy delivering accounting, auditing, and enterprise ERP training programs.',
    status: 'Inactive',
    registeredDate: 'Jun 22, 2026',
    logoUrl: '',
    instructorsCount: 6,
    studentsCount: 114,
    membersCount: 120,
    coursesCount: 3,
    paidCoursesCount: 2,
    freeCoursesCount: 1,
    activeEnrollments: 98,
    avgCompletion: 69,
    members: [],
    courses: [],
    academicRecords: [],
  },
  {
    id: 'ORG-006',
    code: 'LD',
    name: 'Lanka Digital University',
    type: 'Educational Institution',
    email: 'info@ldu.edu.lk',
    phone: '+94 11 290 4510',
    website: 'https://www.ldu.edu.lk',
    registrationCode: 'REG-EDU-2026-033',
    streetAddress: 'No. 88, Baseline Road',
    city: 'Colombo 09',
    province: 'Western Province',
    postalCode: '00900',
    description:
      'Online university workspace supporting multi-faculty undergraduate degree modules.',
    status: 'Active',
    registeredDate: 'Jul 19, 2026',
    logoUrl: '',
    instructorsCount: 8,
    studentsCount: 92,
    membersCount: 100,
    coursesCount: 5,
    paidCoursesCount: 4,
    freeCoursesCount: 1,
    activeEnrollments: 180,
    avgCompletion: 80,
    members: [],
    courses: [],
    academicRecords: [],
  },
  {
    id: 'ORG-007',
    code: 'NT',
    name: 'Negombo Tech Hub',
    type: 'Training Center',
    email: 'hello@negombotech.lk',
    phone: '+94 31 223 7710',
    website: 'https://www.negombotech.lk',
    registrationCode: 'REG-EDU-2026-047',
    streetAddress: 'No. 14, Main Street',
    city: 'Negombo',
    province: 'Western Province',
    postalCode: '11500',
    description:
      'Regional coding and UI/UX training hub for school leavers and junior developers.',
    status: 'Active',
    registeredDate: 'Aug 30, 2026',
    logoUrl: '',
    instructorsCount: 5,
    studentsCount: 65,
    membersCount: 70,
    coursesCount: 4,
    paidCoursesCount: 3,
    freeCoursesCount: 1,
    activeEnrollments: 115,
    avgCompletion: 77,
    members: [],
    courses: [],
    academicRecords: [],
  },
  {
    id: 'ORG-008',
    code: 'JP',
    name: 'Jaffna Professional Academy',
    type: 'Private Academy',
    email: 'admissions@jpa.edu.lk',
    phone: '+94 21 222 6120',
    website: 'https://www.jpa.edu.lk',
    registrationCode: 'REG-EDU-2026-062',
    streetAddress: 'No. 33, Hospital Road',
    city: 'Jaffna',
    province: 'Northern Province',
    postalCode: '40000',
    description:
      'Private professional academy preparing candidates for IT and management certifications.',
    status: 'Pending',
    registeredDate: 'Oct 10, 2026',
    logoUrl: '',
    instructorsCount: 4,
    studentsCount: 46,
    membersCount: 50,
    coursesCount: 2,
    paidCoursesCount: 1,
    freeCoursesCount: 1,
    activeEnrollments: 64,
    avgCompletion: 72,
    members: [],
    courses: [],
    academicRecords: [],
  },
];

export function getOrgCode(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'OR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const organizationService = {
  async getOrganizations(params = {}) {
    try {
      const response = await api.get('/admin/organizations', { params });
      return response.data;
    } catch {
      const activeCount = MOCK_ORGANIZATIONS.filter((o) => o.status === 'Active').length;
      const pendingCount = MOCK_ORGANIZATIONS.filter((o) => o.status === 'Pending').length;
      const totalMembers = MOCK_ORGANIZATIONS.reduce((sum, o) => sum + (o.membersCount || 0), 0);
      const totalCourses = MOCK_ORGANIZATIONS.reduce((sum, o) => sum + (o.coursesCount || 0), 0);

      return {
        organizations: [...MOCK_ORGANIZATIONS],
        summary: {
          totalOrganizations: MOCK_ORGANIZATIONS.length,
          activeInstitutions: activeCount,
          pendingVerification: pendingCount,
          totalOrgMembers: totalMembers,
          organizationCourses: totalCourses,
        },
      };
    }
  },

  async getOrganizationById(id) {
    try {
      const response = await api.get(`/admin/organizations/${id}`);
      return response.data;
    } catch {
      const found = MOCK_ORGANIZATIONS.find((o) => String(o.id) === String(id));
      if (!found) throw new Error('Organization not found.');
      return { ...found };
    }
  },

  async createOrganization(payload) {
    try {
      const response = await api.post('/admin/organizations', payload);
      return response.data;
    } catch {
      const nextNum = String(MOCK_ORGANIZATIONS.length + 1).padStart(3, '0');
      const today = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const newOrg = {
        id: `ORG-${nextNum}`,
        code: getOrgCode(payload.name),
        name: payload.name.trim(),
        type: payload.type,
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        website: payload.website?.trim() || '',
        registrationCode: payload.registrationCode?.trim() || `REG-EDU-2026-${nextNum}`,
        streetAddress: payload.streetAddress.trim(),
        city: payload.city.trim(),
        province: payload.province?.trim() || '',
        postalCode: payload.postalCode?.trim() || '',
        description: payload.description.trim(),
        status: payload.activateImmediately ? 'Active' : 'Pending',
        registeredDate: today,
        logoUrl: payload.logoUrl || '',
        instructorsCount: 0,
        studentsCount: 0,
        membersCount: 0,
        coursesCount: 0,
        paidCoursesCount: 0,
        freeCoursesCount: 0,
        activeEnrollments: 0,
        avgCompletion: 0,
        members: [],
        courses: [],
        academicRecords: [],
      };

      MOCK_ORGANIZATIONS = [newOrg, ...MOCK_ORGANIZATIONS];
      return newOrg;
    }
  },

  async updateOrganization(id, payload) {
    try {
      const response = await api.put(`/admin/organizations/${id}`, payload);
      return response.data;
    } catch {
      let updated = null;
      MOCK_ORGANIZATIONS = MOCK_ORGANIZATIONS.map((org) => {
        if (String(org.id) !== String(id)) return org;
        updated = {
          ...org,
          code: getOrgCode(payload.name),
          name: payload.name.trim(),
          type: payload.type,
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          website: payload.website?.trim() || '',
          registrationCode: payload.registrationCode?.trim() || '',
          streetAddress: payload.streetAddress.trim(),
          city: payload.city.trim(),
          province: payload.province?.trim() || '',
          postalCode: payload.postalCode?.trim() || '',
          description: payload.description.trim(),
          status: payload.isActive ? 'Active' : 'Inactive',
          logoUrl: payload.logoUrl ?? org.logoUrl,
        };
        return updated;
      });
      if (!updated) throw new Error('Organization not found.');
      return updated;
    }
  },

  async updateOrganizationStatus(id, nextStatus) {
    try {
      const response = await api.patch(`/admin/organizations/${id}/status`, {
        status: nextStatus,
      });
      return response.data;
    } catch {
      let updated = null;
      MOCK_ORGANIZATIONS = MOCK_ORGANIZATIONS.map((org) => {
        if (String(org.id) !== String(id)) return org;
        updated = { ...org, status: nextStatus };
        return updated;
      });
      if (!updated) throw new Error('Organization not found.');
      return updated;
    }
  },

  async deleteOrganization(id) {
    try {
      await api.delete(`/admin/organizations/${id}`);
      return { success: true };
    } catch {
      MOCK_ORGANIZATIONS = MOCK_ORGANIZATIONS.filter((o) => String(o.id) !== String(id));
      return { success: true };
    }
  },
};

export default organizationService;