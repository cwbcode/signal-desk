export type LeadInsight = {
  reason: string;
  need: string;
  angle: string;
  confidence: 'low' | 'medium' | 'high';
};

function truncate(text: string, length: number = 150): string {
  if (!text) return '';
  const cleaned = text.replace(/^[-*•:\s]+/, '').trim();
  if (cleaned.length <= length) return cleaned;
  return cleaned.substring(0, length).trim() + '...';
}

export function normalizeLeadInsightFromSummary(rawSummary: string | null): LeadInsight {
  const fallback: LeadInsight = {
    reason: rawSummary ? "AI summary available but could not be structured" : "No summary available",
    need: "Needs manual review",
    angle: "Review original message and draft manually",
    confidence: "low"
  };

  if (!rawSummary || !rawSummary.trim()) {
    return fallback;
  }

  const text = rawSummary.trim();

  // 1. Attempt JSON extraction if the AI returned code blocks
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.reason || parsed.need || parsed.angle) {
        return {
          reason: truncate(parsed.reason || fallback.reason, 200),
          need: truncate(parsed.need || fallback.need, 150),
          angle: truncate(parsed.angle || fallback.angle, 150),
          confidence: ['low', 'medium', 'high'].includes(parsed.confidence) ? parsed.confidence : 'medium'
        };
      }
    }
  } catch (e) {
    // Normalization silences errors and proceeds to fallback handlers
  }

  // 2. Attempt RegExp pattern matching for conversational or listed formats
  // Identifies lines starting with "Reason:", "Likely need:", etc.
  const reasonMatch = text.match(/(?:reason|why it matters|why this matters|why this lead matters)[\s\S]*?[:\n]\s*([\s\S]*?)(?=\n-?\s*(?:need|likely need|angle|outreach|suggested|confidence)|$)/i);
  const needMatch = text.match(/(?:need|likely need|wants)[\s\S]*?[:\n]\s*([\s\S]*?)(?=\n-?\s*(?:reason|why|angle|outreach|suggested|confidence)|$)/i);
  const angleMatch = text.match(/(?:angle|outreach|outreach angle|suggested angle)[\s\S]*?[:\n]\s*([\s\S]*?)(?=\n-?\s*(?:reason|why|need|likely|confidence)|$)/i);
  const confMatch = text.match(/(?:confidence)[\s\S]*?[:\n]\s*(low|medium|high)/i);

  const parsedReason = reasonMatch ? truncate(reasonMatch[1], 200) : '';
  const parsedNeed = needMatch ? truncate(needMatch[1], 150) : '';
  const parsedAngle = angleMatch ? truncate(angleMatch[1], 150) : '';
  
  const extractedCount = [parsedReason, parsedNeed, parsedAngle].filter(Boolean).length;

  // We require at least 2 distinct structured fields to consider the extraction successful.
  if (extractedCount >= 2) {
    return {
      reason: parsedReason || fallback.reason,
      need: parsedNeed || fallback.need,
      angle: parsedAngle || fallback.angle,
      confidence: confMatch ? (confMatch[1].toLowerCase() as 'low' | 'medium' | 'high') : 'medium'
    };
  }

  // 3. Absolute Fallback: The text is too messy or freeform to confidently categorize.
  // The system enforces the rule: DO NOT use the full raw summary text as the main reason fallback.
  return fallback;
}
