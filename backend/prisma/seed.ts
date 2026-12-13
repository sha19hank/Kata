import bcrypt from 'bcryptjs';
import { disconnectDatabase, getPrisma, initDatabase } from '../src/config/prisma';

async function seed(): Promise<void> {
  await initDatabase();
  const prisma = getPrisma();

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@karyakram.dev' },
    update: {},
    create: {
      name: 'Karyakram Admin',
      email: 'admin@karyakram.dev',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@karyakram.dev' },
    update: {},
    create: {
      name: 'Demo Attendee',
      email: 'user@karyakram.dev',
      passwordHash: userPasswordHash,
      role: 'USER',
    },
  });

  const daysFromNow = (days: number, hour = 10) => {
    const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    d.setUTCHours(hour, 0, 0, 0);
    return d;
  };

  const sampleEvents = [
    {
      eventCode: 'ROBO-2026',
      name: 'Campus Robotics & AI Tech Fest',
      venue: 'Engineering Innovation Block',
      category: 'conference',
      dateTime: daysFromNow(4, 10),
      ticketPrice: 0,
      seatsAvailable: 250,
      description: 'Student robotics society showcase, autonomous bot demos, and lightning talks.',
    },
    {
      eventCode: 'AUD-TALK-500',
      name: 'Building Craft-Driven Software Systems',
      venue: 'Main Campus Auditorium',
      category: 'conference',
      dateTime: daysFromNow(7, 15),
      ticketPrice: 150,
      seatsAvailable: 500,
      description: 'Keynote auditorium session on TDD, clean architecture, and AI-augmented engineering.',
    },
    {
      eventCode: 'CULT-FEST-01',
      name: 'Annual Cultural & Music Carnival',
      venue: 'Central Open Grounds',
      category: 'concert',
      dateTime: daysFromNow(12, 18),
      ticketPrice: 299,
      seatsAvailable: 120,
      description: 'Open-air live bands, folk performances, and food stalls.',
    },
    {
      eventCode: 'THEATRE-2026',
      name: 'Spotlight Stage: Classic Theatre Night',
      venue: 'Tagore Performing Arts Hall',
      category: 'theatre',
      dateTime: daysFromNow(15, 19),
      ticketPrice: 450,
      seatsAvailable: 80,
      description: 'An evening of contemporary one-act plays.',
    },
    {
      eventCode: 'SPORTS-FIN-26',
      name: 'Inter-Department Cricket Championship',
      venue: 'University Cricket Stadium',
      category: 'sports',
      dateTime: daysFromNow(20, 9),
      ticketPrice: 50,
      seatsAvailable: 300,
      description: 'Championship finals under floodlights.',
    },
  ];

  for (const evt of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: evt.eventCode },
      update: {},
      create: {
        ...evt,
        createdById: admin.id,
      },
    });
  }

  const org = await prisma.organization.upsert({
    where: { orgCode: 'COLLEGE-TECH' },
    update: {},
    create: {
      orgCode: 'COLLEGE-TECH',
      name: 'College Tech & Cultural Campus',
      description: 'Official campus societies, auditorium talks, and annual festivals.',
      ownerId: admin.id,
    },
  });

  await prisma.organizationMembership.upsert({
    where: {
      userId_organizationId: { userId: admin.id, organizationId: org.id },
    },
    update: {},
    create: {
      userId: admin.id,
      organizationId: org.id,
      memberRole: 'OWNER',
    },
  });

  console.log('Seeded demo admin (admin@karyakram.dev / Admin@123), user (user@karyakram.dev / User@123), org COLLEGE-TECH, and 5 sample events.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDatabase();
  });
