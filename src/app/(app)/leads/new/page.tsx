import { LeadForm } from '@/components/leads/LeadForm';

export default function NewLeadPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">New Lead</h1>
        <p className="text-sm text-slate-500 mt-1">Manually add a new lead</p>
      </div>
      <LeadForm />
    </div>
  );
}
