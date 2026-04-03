import { db } from './src/lib/db';

async function main() {
  const lead = await db.lead.findFirst({ where: { customerName: 'David Park' }});
  console.log(lead);
}
main().catch(console.error).finally(() => process.exit(0));
