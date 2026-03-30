import 'dotenv/config';
import path from 'node:path';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const dbPath = path.resolve('dev.db');
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.activityLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.settings.deleteMany();

  // Create default settings
  await prisma.settings.create({
    data: {
      id: 'default',
      businessName: "Mike's Handy Services",
      defaultReplyTone: 'friendly',
      defaultFollowUpDays: 3,
      currencySymbol: '$',
      theme: 'light',
    },
  });

  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);

  // --- Create 12 leads ---
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        customerName: 'Sarah Chen',
        customerContact: 'sarah.chen@email.com',
        sourceType: 'EMAIL',
        sourceLabel: 'Personal email',
        title: 'Fence repair — backyard',
        rawMessage: "Hi, I have about 20 feet of wooden fence in my backyard that got damaged in the last storm. A few boards are broken and one post is leaning. Would love a quote for repair. I'm flexible on timing but would like it done within the next couple weeks.",
        requestedServiceType: 'Fence Repair',
        urgency: 'MEDIUM',
        budgetSignal: 'MEDIUM',
        locationText: 'Maple Heights, OH',
        status: 'NEW',
        estimatedValue: 450,
        createdAt: daysAgo(1),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Marcus Johnson',
        customerContact: '(216) 555-0147',
        sourceType: 'TEXT',
        sourceLabel: 'SMS',
        title: 'Move-out deep cleaning',
        rawMessage: 'Hey I need a move-out cleaning for a 2BR apartment by end of month. Landlord is picky about getting the deposit back. Kitchen and bathrooms need heavy work.',
        requestedServiceType: 'Move-out Cleaning',
        urgency: 'HIGH',
        budgetSignal: 'MEDIUM',
        locationText: 'Lakewood, OH',
        status: 'REVIEWED',
        estimatedValue: 350,
        normalizedSummary: 'Marcus needs a thorough move-out cleaning for a 2-bedroom apartment. Priority areas are kitchen and bathrooms. Deadline is end of month. Budget appears moderate.',
        createdAt: daysAgo(3),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Jennifer Walsh',
        customerContact: 'jen.walsh@gmail.com',
        sourceType: 'FACEBOOK',
        sourceLabel: 'Facebook Marketplace',
        title: 'Mobile car detailing — SUV',
        rawMessage: "Saw your post on FB. I need a full interior/exterior detail on my Honda Pilot. Dog hair everywhere, kid stains on the seats. Can you come to my house?",
        requestedServiceType: 'Car Detailing',
        urgency: 'LOW',
        budgetSignal: 'HIGH',
        locationText: 'Parma, OH',
        status: 'QUOTE_DRAFTED',
        estimatedValue: 200,
        normalizedSummary: 'Jennifer wants a full detail for her Honda Pilot SUV. Interior needs heavy cleaning (dog hair, stains). Wants mobile service at her home.',
        aiDraftReply: "Hi Jennifer,\n\nThanks for reaching out about the detail! I'd be happy to come to your place in Parma.\n\nFor a full interior/exterior on an SUV with heavy interior cleaning, I typically quote $180-220. The pet hair removal adds a bit of time but I've got the right tools for it.\n\nI have availability this Thursday or Saturday. Would either work?\n\nBest,\nMike",
        createdAt: daysAgo(5),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'David Park',
        customerContact: 'david.park@outlook.com',
        sourceType: 'REFERRAL',
        sourceLabel: 'Referred by Tom K.',
        title: 'TV mounting — 65 inch',
        rawMessage: 'Tom Kowalski said you did a great job mounting his TV. I just got a 65 inch LG and need it mounted above the fireplace. The wall is brick. Can you do brick?',
        requestedServiceType: 'TV Mounting',
        urgency: 'MEDIUM',
        budgetSignal: 'HIGH',
        locationText: 'Cleveland Heights, OH',
        status: 'NEW',
        estimatedValue: 175,
        createdAt: daysAgo(0),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Rosa Martinez',
        customerContact: '(216) 555-0283',
        sourceType: 'INSTAGRAM',
        sourceLabel: 'Instagram DM',
        title: 'Junk removal — garage cleanout',
        rawMessage: 'Hi! I need help clearing out a 2-car garage full of old furniture, boxes, and random stuff. Probably 2-3 truckloads. Some items might be donatable. When are you available?',
        requestedServiceType: 'Junk Removal',
        urgency: 'LOW',
        budgetSignal: 'UNKNOWN',
        locationText: 'Tremont, Cleveland',
        status: 'FOLLOW_UP_NEEDED',
        estimatedValue: 500,
        followUpDate: daysFromNow(2),
        createdAt: daysAgo(7),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Kyle Thompson',
        customerContact: 'kthompson77@gmail.com',
        sourceType: 'WEBSITE',
        sourceLabel: 'Contact form',
        title: 'Drywall patching — water damage',
        rawMessage: "I had a pipe burst last month and there's water damage on the ceiling in two rooms. The plumber fixed the pipe but the drywall needs patching and repainting. About 4x4 area in each room.",
        requestedServiceType: 'Drywall Repair',
        urgency: 'HIGH',
        budgetSignal: 'MEDIUM',
        locationText: 'Shaker Heights, OH',
        status: 'WON',
        estimatedValue: 600,
        normalizedSummary: 'Kyle has water-damaged ceiling drywall in two rooms (about 4x4 ft each). Pipe is already fixed. Needs patching and repainting.',
        createdAt: daysAgo(14),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Amanda Brooks',
        customerContact: 'amanda.b@yahoo.com',
        sourceType: 'FACEBOOK',
        sourceLabel: 'Facebook group post',
        title: 'Deck staining',
        rawMessage: "Looking for someone to stain my deck before summer. It's about 300 sq ft, cedar. Hasn't been stained in 3 years.",
        requestedServiceType: 'Deck Staining',
        urgency: 'LOW',
        budgetSignal: 'LOW',
        locationText: 'Bay Village, OH',
        status: 'LOST',
        estimatedValue: 400,
        notes: 'Went with another contractor who was cheaper.',
        createdAt: daysAgo(20),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'James Liu',
        customerContact: '(440) 555-0192',
        sourceType: 'REFERRAL',
        sourceLabel: 'Referred by neighbor',
        title: 'Gutter cleaning and repair',
        rawMessage: 'My gutters are clogged and one section is pulling away from the house. Need cleaning plus possible repair/re-attachment. Two-story house.',
        requestedServiceType: 'Gutter Service',
        urgency: 'MEDIUM',
        budgetSignal: 'MEDIUM',
        locationText: 'Westlake, OH',
        status: 'WON',
        estimatedValue: 250,
        createdAt: daysAgo(10),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Natalie Foster',
        customerContact: 'natfoster@email.com',
        sourceType: 'EMAIL',
        sourceLabel: 'Cold email',
        title: 'Bathroom caulking and grout',
        rawMessage: "The caulk around my tub is peeling and there's mildew in the grout. Need re-caulking and grout cleaning/repair in one bathroom.",
        requestedServiceType: 'Bathroom Repair',
        urgency: 'LOW',
        budgetSignal: 'LOW',
        locationText: 'Strongsville, OH',
        status: 'ARCHIVED',
        estimatedValue: 150,
        notes: 'Customer decided to DIY.',
        createdAt: daysAgo(30),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Chris Donovan',
        customerContact: 'cdonovan@gmail.com',
        sourceType: 'TEXT',
        sourceLabel: 'SMS from Google listing',
        title: 'Furniture assembly — IKEA bedroom set',
        rawMessage: 'Just got a bunch of IKEA furniture delivered. Need a bed frame, dresser, and two nightstands assembled. ASAP if possible, sleeping on the floor lol.',
        requestedServiceType: 'Furniture Assembly',
        urgency: 'ASAP',
        budgetSignal: 'HIGH',
        locationText: 'Ohio City, Cleveland',
        status: 'NEW',
        estimatedValue: 275,
        createdAt: daysAgo(0),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Patricia Owens',
        customerContact: '(216) 555-0341',
        sourceType: 'REFERRAL',
        sourceLabel: 'Church group referral',
        title: 'Grab bar installation — bathroom safety',
        rawMessage: "I need grab bars installed in my mother's bathroom. She's 78 and we're worried about falls. Two bars by the tub and one by the toilet.",
        requestedServiceType: 'Accessibility Install',
        urgency: 'HIGH',
        budgetSignal: 'MEDIUM',
        locationText: 'Euclid, OH',
        status: 'FOLLOW_UP_NEEDED',
        estimatedValue: 200,
        followUpDate: daysFromNow(1),
        createdAt: daysAgo(4),
      },
    }),
    prisma.lead.create({
      data: {
        customerName: 'Mike Nguyen',
        customerContact: 'mike.nguyen@proton.me',
        sourceType: 'WEBSITE',
        sourceLabel: 'Google search',
        title: 'Pressure washing — driveway and patio',
        rawMessage: 'Need my concrete driveway and back patio pressure washed. Driveway is about 40x15, patio is maybe 20x15. Lot of mold/algae buildup.',
        requestedServiceType: 'Pressure Washing',
        urgency: 'LOW',
        budgetSignal: 'MEDIUM',
        locationText: 'North Royalton, OH',
        status: 'NEW',
        estimatedValue: 300,
        createdAt: daysAgo(2),
      },
    }),
  ]);

  // --- Create 6 jobs ---
  await Promise.all([
    prisma.job.create({
      data: {
        leadId: leads[5].id,
        title: 'Drywall patching — water damage repair',
        serviceType: 'Drywall Repair',
        customerName: 'Kyle Thompson',
        locationText: 'Shaker Heights, OH',
        status: 'COMPLETED',
        quotedAmount: 600,
        finalAmount: 575,
        scheduledDate: daysAgo(10),
        completedDate: daysAgo(8),
        notes: 'Finished both rooms. Customer very happy with texture match.',
      },
    }),
    prisma.job.create({
      data: {
        leadId: leads[7].id,
        title: 'Gutter cleaning and re-attachment',
        serviceType: 'Gutter Service',
        customerName: 'James Liu',
        locationText: 'Westlake, OH',
        status: 'UNPAID',
        quotedAmount: 250,
        finalAmount: 250,
        scheduledDate: daysAgo(5),
        completedDate: daysAgo(5),
        notes: 'Cleaned all gutters, re-attached loose section with new brackets. Invoice sent.',
      },
    }),
    prisma.job.create({
      data: {
        title: 'Weekly office cleaning',
        serviceType: 'Commercial Cleaning',
        customerName: 'Riverside Dental Office',
        locationText: 'Rocky River, OH',
        status: 'IN_PROGRESS',
        quotedAmount: 150,
        scheduledDate: daysAgo(0),
        notes: 'Recurring weekly. Every Monday afternoon.',
      },
    }),
    prisma.job.create({
      data: {
        title: 'Deck repair and staining',
        serviceType: 'Deck Work',
        customerName: 'Tom Kowalski',
        locationText: 'Brooklyn, OH',
        status: 'SCHEDULED',
        quotedAmount: 800,
        scheduledDate: daysFromNow(5),
        notes: 'Replace 6 rotted boards, sand, and re-stain entire 400 sq ft deck.',
      },
    }),
    prisma.job.create({
      data: {
        title: 'Light fixture installation',
        serviceType: 'Electrical',
        customerName: 'Linda Park',
        locationText: 'Solon, OH',
        status: 'PAID',
        quotedAmount: 120,
        finalAmount: 120,
        scheduledDate: daysAgo(12),
        completedDate: daysAgo(12),
        notes: 'Installed 3 pendant lights over kitchen island.',
      },
    }),
    prisma.job.create({
      data: {
        title: 'Basement cleanout and haul-away',
        serviceType: 'Junk Removal',
        customerName: 'Denise Carter',
        locationText: 'Garfield Heights, OH',
        status: 'QUOTED',
        quotedAmount: 450,
        notes: 'Customer still deciding. Has about 2 truckloads of old furniture and boxes.',
      },
    }),
  ]);

  // --- Create activity log entries ---
  const activityData = [
    { entityType: 'LEAD', entityId: leads[0].id, actionType: 'CREATED', description: 'New lead created: "Fence repair" from Sarah Chen', createdAt: daysAgo(1) },
    { entityType: 'LEAD', entityId: leads[1].id, actionType: 'CREATED', description: 'New lead created: "Move-out deep cleaning" from Marcus Johnson', createdAt: daysAgo(3) },
    { entityType: 'LEAD', entityId: leads[1].id, actionType: 'STATUS_CHANGED', description: 'Lead "Move-out deep cleaning" status changed to REVIEWED', createdAt: daysAgo(2) },
    { entityType: 'LEAD', entityId: leads[3].id, actionType: 'CREATED', description: 'New lead created: "TV mounting" from David Park', createdAt: daysAgo(0) },
    { entityType: 'LEAD', entityId: leads[9].id, actionType: 'CREATED', description: 'New lead created: "Furniture assembly" from Chris Donovan', createdAt: daysAgo(0) },
    { entityType: 'LEAD', entityId: leads[5].id, actionType: 'CONVERTED_TO_JOB', description: 'Lead "Drywall patching" converted to job', createdAt: daysAgo(12) },
    { entityType: 'JOB', entityId: 'system', actionType: 'STATUS_CHANGED', description: 'Job "Drywall patching" completed', createdAt: daysAgo(8) },
    { entityType: 'LEAD', entityId: leads[2].id, actionType: 'AI_DRAFT_GENERATED', description: 'Generated draft reply for lead "Mobile car detailing"', createdAt: daysAgo(4) },
    { entityType: 'LEAD', entityId: leads[10].id, actionType: 'CREATED', description: 'New lead created: "Grab bar installation" from Patricia Owens', createdAt: daysAgo(4) },
    { entityType: 'LEAD', entityId: leads[11].id, actionType: 'CREATED', description: 'New lead created: "Pressure washing" from Mike Nguyen', createdAt: daysAgo(2) },
  ];

  for (const entry of activityData) {
    await prisma.activityLog.create({ data: entry });
  }

  console.log('Seed complete!');
  console.log(`  ${leads.length} leads created`);
  console.log('  6 jobs created');
  console.log(`  ${activityData.length} activity log entries created`);
  console.log('  Default settings created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
