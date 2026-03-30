/**
 * Mock AI Service
 *
 * Deterministic functions that simulate AI-powered summarization and draft generation.
 * Designed to be easily replaced later with a real LLM provider (OpenAI, Gemini, etc.).
 *
 * MOCK — no external API calls are made.
 */

interface LeadInput {
  customerName: string;
  title: string;
  rawMessage: string;
  requestedServiceType: string;
  urgency: string;
  budgetSignal: string;
  locationText: string;
  estimatedValue?: number | null;
}

/**
 * Generates a structured summary from a lead's raw message and metadata.
 * In production, this would call an LLM with a summarization prompt.
 */
export function generateLeadSummary(lead: LeadInput): string {
  const parts: string[] = [];

  parts.push(`• Requested Work: ${lead.requestedServiceType || 'Not specified'}`);
  parts.push(`• Location: ${lead.locationText || 'Not specified'}`);
  if (lead.estimatedValue) {
    parts.push(`• Estimated Value: $${lead.estimatedValue.toLocaleString()}`);
  }

  const urgencyStr = lead.urgency === 'ASAP' ? 'Immediate' : (lead.urgency === 'HIGH' ? 'High Priority' : 'Standard');
  parts.push(`• Urgency: ${urgencyStr}`);

  const budgetStr = lead.budgetSignal === 'HIGH' ? 'Flexible' : (lead.budgetSignal === 'LOW' ? 'Strict/Conscious' : 'Unknown');
  parts.push(`• Budget: ${budgetStr}`);

  if (lead.rawMessage) {
    parts.push(`\n**Special Conditions & Context**:\n${lead.rawMessage}`);
  }

  return parts.join('\n');
}

/**
 * Generates a polite, professional draft reply to a lead.
 * In production, this would call an LLM with context about the lead and business tone.
 */
export function generateDraftReply(lead: LeadInput): string {
  const greeting = `Hi ${lead.customerName.split(' ')[0]},`;
  const lines: string[] = [greeting, ''];

  lines.push(
    `Thanks for reaching out about ${lead.title.toLowerCase()}. I'd be happy to help.`
  );

  if (lead.requestedServiceType) {
    lines.push(
      `I have availability for ${lead.requestedServiceType.toLowerCase()} work and can provide a quote once I know a bit more about the scope.`
    );
  } else {
    lines.push(
      'I can provide a quote once I know a bit more about what you need.'
    );
  }

  if (lead.locationText) {
    lines.push(`I do serve the ${lead.locationText} area.`);
  }

  if (lead.urgency === 'ASAP' || lead.urgency === 'HIGH') {
    lines.push(
      "I understand this is time-sensitive, so I will do my best to get back to you quickly."
    );
  }

  lines.push('');
  lines.push(
    'Would you like to schedule a quick call or share any photos of the area so I can give you a more accurate estimate?'
  );
  lines.push('');
  lines.push('Best,');
  lines.push('[Your Name]');

  return lines.join('\n');
}

/**
 * Generates plain-language pattern insights from aggregated stats.
 * In production, this would call an LLM with structured data and a prompt.
 */
export function generatePatternInsights(stats: {
  leadsBySource: Record<string, number>;
  winRateBySource: Record<string, number>;
  serviceTypeCounts: Record<string, number>;
  unpaidCount: number;
  wonCount: number;
  lostCount: number;
}): string[] {
  const insights: string[] = [];

  // Best-converting source
  const sourcesWithRate = Object.entries(stats.winRateBySource).filter(
    ([, rate]) => rate > 0
  );
  if (sourcesWithRate.length > 1) {
    sourcesWithRate.sort((a, b) => b[1] - a[1]);
    const best = sourcesWithRate[0];
    const worst = sourcesWithRate[sourcesWithRate.length - 1];
    insights.push(
      `${best[0]} leads currently convert better than ${worst[0]} leads (${best[1]}% vs ${worst[1]}%).`
    );
  }

  // Most requested service
  const serviceEntries = Object.entries(stats.serviceTypeCounts);
  if (serviceEntries.length > 0) {
    serviceEntries.sort((a, b) => b[1] - a[1]);
    insights.push(
      `${serviceEntries[0][0]} is your most requested service (${serviceEntries[0][1]} leads).`
    );
  }

  // Unpaid jobs
  if (stats.unpaidCount > 0) {
    insights.push(
      `You have ${stats.unpaidCount} unpaid job${stats.unpaidCount > 1 ? 's' : ''} requiring follow-up.`
    );
  }

  // Win/loss ratio
  const total = stats.wonCount + stats.lostCount;
  if (total > 0) {
    const winPct = Math.round((stats.wonCount / total) * 100);
    insights.push(
      `Your overall win rate is ${winPct}% (${stats.wonCount} won, ${stats.lostCount} lost).`
    );
  }

  // Busiest lead source
  const sourceEntries = Object.entries(stats.leadsBySource);
  if (sourceEntries.length > 0) {
    sourceEntries.sort((a, b) => b[1] - a[1]);
    insights.push(
      `Most leads come from ${sourceEntries[0][0]} (${sourceEntries[0][1]} total).`
    );
  }

  return insights;
}
