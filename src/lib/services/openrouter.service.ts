import { LeadInsight } from '@/lib/utils/lead-insight';

export async function generateLeadInsight(lead: {
  title: string;
  customerName: string;
  requestedServiceType: string;
  locationText: string;
  estimatedValue?: number | null;
  rawMessage: string;
}): Promise<LeadInsight> {
  const fallback: LeadInsight = {
    reason: "AI summary available but could not be structured",
    need: "Needs manual review",
    angle: "Review original message and draft manually",
    confidence: "low"
  };

  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
  if (!OPENROUTER_API_KEY) {
    console.error('OPENROUTER_API_KEY is not defined');
    return fallback;
  }

  const MODEL = "openrouter/free";

  const prompt = `You are an AI assistant analyzing a lead for a home service business.

Analyze the following lead data:
Title: ${lead.title}
Customer: ${lead.customerName}
Service Type: ${lead.requestedServiceType}
Location: ${lead.locationText}
Estimated Value: ${lead.estimatedValue ?? 'Not provided'}
Message: ${lead.rawMessage}

Based on this information, provide a structured insight with:
- reason: Why this lead matters (max 2 sentences)
- need: The exact need or problem to solve
- angle: How to approach the customer in outreach
- confidence: The confidence level of this assessment
`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "user", content: prompt }],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "lead_insight",
            strict: true,
            schema: {
              type: "object",
              properties: {
                reason: {
                  type: "string",
                  description: "Why this lead matters (max 2 sentences)"
                },
                need: {
                  type: "string",
                  description: "The exact need or problem to solve"
                },
                angle: {
                  type: "string",
                  description: "How to approach the customer in outreach"
                },
                confidence: {
                  type: "string",
                  enum: ["low", "medium", "high"],
                  description: "The confidence level of this assessment"
                }
              },
              required: ["reason", "need", "angle", "confidence"],
              additionalProperties: false
            }
          }
        }
      })
    });

    if (!response.ok) {
        console.error(`OpenRouter API error: ${response.status} ${response.statusText}`);
        const errorText = await response.text();
        console.error('OpenRouter error details:', errorText);
        return fallback;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error('No content returned from OpenRouter');
      return fallback;
    }

    const parsed = JSON.parse(content);
    
    // Explicit Validation
    if (!parsed.reason || !parsed.need || !parsed.angle) {
        console.error('OpenRouter returned JSON but missing required string fields', parsed);
        return fallback;
    }
    
    let confidence = parsed.confidence;
    if (!['low', 'medium', 'high'].includes(confidence)) {
        confidence = 'low'; // fallback confidence if invalid
    }

    return {
        reason: String(parsed.reason).trim(),
        need: String(parsed.need).trim(),
        angle: String(parsed.angle).trim(),
        confidence,
    };

  } catch (error) {
    console.error("Error generating lead insight from OpenRouter:", error);
    return fallback;
  }
}
