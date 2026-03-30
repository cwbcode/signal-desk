import { notFound } from 'next/navigation';
import { getJobById } from '@/lib/services/job.service';
import { JobDetailView } from '@/components/jobs/JobDetailView';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job) {
    notFound();
  }

  return <JobDetailView job={job} />;
}
