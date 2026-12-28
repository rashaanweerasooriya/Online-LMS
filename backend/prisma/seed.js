const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 1. Organizations
  const horizon = await prisma.organization.upsert({
    where: { code: 'ORG-HTA-01' },
    update: {},
    create: {
      code: 'ORG-HTA-01',
      name: 'Horizon Tech Academy',
      email: 'info@horizontech.lk',
      phone: '+94 11 268 4410',
      address: 'Colombo 07, Sri Lanka',
      status: 'ACTIVE',
    },
  });

  const colomboBiz = await prisma.organization.upsert({
    where: { code: 'ORG-CBI-02' },
    update: {},
    create: {
      code: 'ORG-CBI-02',
      name: 'Colombo Business Institute',
      email: 'contact@cbi.edu.lk',
      phone: '+94 11 255 9012',
      address: 'Colombo 03, Sri Lanka',
      status: 'ACTIVE',
    },
  });

  // 2. Users (Admin, Instructor, Student)
  await prisma.user.upsert({
    where: { email: 'admin@onlinelms.lk' },
    update: {},
    create: {
      name: 'Rashaan Weerasooriya',
      email: 'admin@onlinelms.lk',
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: true,
      organizationId: horizon.id,
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@onlinelms.lk' },
    update: {},
    create: {
      name: 'Yuwantha Perera',
      email: 'instructor@onlinelms.lk',
      passwordHash,
      role: 'INSTRUCTOR',
      status: 'ACTIVE',
      qualification: 'MSc in Software Engineering',
      expertise: 'Full-Stack Web Development',
      emailVerified: true,
      organizationId: horizon.id,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@onlinelms.lk' },
    update: {},
    create: {
      name: 'Eshan Silva',
      email: 'student@onlinelms.lk',
      passwordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      emailVerified: true,
      organizationId: horizon.id,
    },
  });

  // 3. Categories
  const webDev = await prisma.category.upsert({
    where: { slug: 'web-development' },
    update: {},
    create: {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Frontend, backend, and full-stack software engineering courses.',
      status: 'ACTIVE',
    },
  });

  const dataAnalytics = await prisma.category.upsert({
    where: { slug: 'data-analytics' },
    update: {},
    create: {
      name: 'Data Analytics',
      slug: 'data-analytics',
      description: 'Business intelligence, SQL, and applied data analytics.',
      status: 'ACTIVE',
    },
  });

  // 4. Courses
  const reactCourse = await prisma.course.upsert({
    where: { code: 'CRS-FS-101' },
    update: {},
    create: {
      code: 'CRS-FS-101',
      title: 'Full-Stack React & Node.js',
      description: 'Build production-grade web applications with React, Express, and MySQL.',
      price: 25000.0,
      isFree: false,
      level: 'Intermediate',
      duration: '12 Weeks',
      status: 'PUBLISHED',
      categoryId: webDev.id,
      organizationId: horizon.id,
      instructorId: instructor.id,
    },
  });

  await prisma.course.upsert({
    where: { code: 'CRS-DA-102' },
    update: {},
    create: {
      code: 'CRS-DA-102',
      title: 'Applied Data Analytics',
      description: 'Master SQL, dashboarding, and practical business analytics.',
      price: 18500.0,
      isFree: false,
      level: 'Beginner',
      duration: '8 Weeks',
      status: 'PUBLISHED',
      categoryId: dataAnalytics.id,
      organizationId: colomboBiz.id,
      instructorId: instructor.id,
    },
  });

  // 5. Enrollment & Sample Payment
  const enrollment = await prisma.enrollment.upsert({
    where: { enrollmentCode: 'ENR-2026-3108' },
    update: {},
    create: {
      enrollmentCode: 'ENR-2026-3108',
      studentId: student.id,
      courseId: reactCourse.id,
      status: 'ACTIVE',
      progress: 45,
    },
  });

  await prisma.payment.upsert({
    where: { transactionId: 'TXN-2026-88430' },
    update: {},
    create: {
      transactionId: 'TXN-2026-88430',
      gatewayRef: 'PH-GW-99403112',
      studentId: student.id,
      courseId: reactCourse.id,
      enrollmentId: enrollment.id,
      organizationId: horizon.id,
      amount: 25000.0,
      discount: 0.0,
      gatewayFee: 750.0,
      netSettled: 24250.0,
      currency: 'LKR',
      methodType: 'Visa',
      methodDisplay: 'Visa •••• 4242',
      methodFull: 'Visa Debit •••• 4242',
      gateway: 'Integrated Card Gateway (PayHere)',
      status: 'VERIFIED',
      timeline: {
        create: [
          {
            title: 'Checkout Initiated',
            description: 'Student initiated paid enrollment for Full-Stack React & Node.js.',
            tone: 'emerald',
          },
          {
            title: 'Course Access Granted',
            description: 'Payment verified and enrollment ENR-2026-3108 activated.',
            tone: 'emerald',
          },
        ],
      },
    },
  });

  // 6. Default System Settings
  await prisma.systemSetting.upsert({
    where: { key: 'system_config' },
    update: {},
    create: {
      key: 'system_config',
      value: {
        general: {
          platformName: 'Online LMS',
          portalSubtitle: 'Administrator Portal',
          supportEmail: 'support@onlinelms.lk',
          supportPhone: '+94 11 268 4410',
          defaultCurrency: 'LKR',
          timezone: 'Asia/Colombo (UTC+5:30)',
          defaultLanguage: 'English',
          logoUrl: '',
          maintenanceMode: false,
        },
        academic: {
          autoApproveFreeEnrollments: true,
          requireVerifiedPaymentForAccess: true,
          multiOrgDataIsolation: true,
          autoIssueCertificates: true,
          passingScorePercent: 60,
          maxEnrollmentLimitPerCourse: 250,
        },
        payments: {
          activeGateway: 'PayHere',
          merchantId: 'PH-LMS-2026-8810',
          sandboxMode: true,
          processingFeePercent: 3.0,
          allowBankTransferUploads: true,
          autoRevokeAccessOnRefund: true,
        },
        security: {
          requireEmailVerification: true,
          enforceAdmin2FA: false,
          minPasswordLength: 8,
          sessionTimeoutMinutes: 60,
          notifyNewEnrollment: true,
          notifyPaymentVerified: true,
          notifyOrgRegistration: true,
        },
      },
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });