import prisma from '../lib/prisma.js';

async function main() {
  await prisma.student.createMany({
    data: [
      { studentName: 'John Silva',     email: 'john@example.com',  course: 'Computer Science' },
      { studentName: 'Sarah Perera',   email: 'sarah@example.com', course: 'Software Engineering' },
      { studentName: 'David Fernando', email: 'david@example.com', course: 'Data Science' },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Seed data inserted');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });