const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  // 1. Abuur Akoonka Admin-ka
  const adminHash = await bcrypt.hash('Admin@RSU2026', 12);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      fullName: 'RSU Chief Administrator',
      username: 'admin',
      passwordHash: adminHash,
      role: 'ADMIN',
      phone: '+252-90-0000001',
      status: 'ACTIVE',
    },
  });

  // 2. Abuur Kulliyadaha & Waaxyaha (Faculties & Departments)
  const facultiesData = [
    { name: 'Health Science', depts: ['Nursing', 'Public Health', 'Midwifery', 'Clinical Medicine'] },
    { name: 'Computer Science', depts: ['Software Engineering', 'Information Technology', 'Cyber Security'] },
    { name: 'Business', depts: ['Business Administration', 'Accounting & Finance', 'Economics'] },
    { name: 'Education', depts: ['Educational Leadership', 'Curriculum & Instruction'] },
    { name: 'Engineering', depts: ['Civil Engineering', 'Electrical Engineering'] },
  ];

  for (const f of facultiesData) {
    const faculty = await prisma.faculty.upsert({
      where: { name: f.name },
      update: {},
      create: { name: f.name },
    });
    for (const dName of f.depts) {
      await prisma.department.upsert({
        where: { name_facultyId: { name: dName, facultyId: faculty.id } },
        update: {},
        create: { name: dName, facultyId: faculty.id },
      });
    }
  }

  // 3. Abuur Xeerarka Amaahda (Borrowing Policies)
  await prisma.borrowingPolicy.upsert({
    where: { borrowerType: 'STUDENT' },
    update: {},
    create: { borrowerType: 'STUDENT', maxBooks: 3, borrowDays: 14, maxRenewals: 1 },
  });

  await prisma.borrowingPolicy.upsert({
    where: { borrowerType: 'TEACHER' },
    update: {},
    create: { borrowerType: 'TEACHER', maxBooks: 5, borrowDays: 30, maxRenewals: 2 },
  });

  console.log('Seed-ka aasaasiga ah ee Red Sea University si guul ah ayaa loo shubay!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
