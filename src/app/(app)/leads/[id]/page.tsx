import { notFound } from 'next/navigation';
import { getLeadById } from '@/lib/services/lead.service';
import { LeadDetailView } from '@/components/leads/LeadDetailView';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { id } = await params;
  const lead = await getLeadById(id);

  if (!lead) {
    notFound();
  }

  return <LeadDetailView lead={lead} />;
}
