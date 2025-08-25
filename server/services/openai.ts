import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface ModerationResult {
  isApproved: boolean;
  improvedTitle: string;
  improvedDescription: string;
  reason?: string;
  pointsAwarded: number;
}

export async function moderateAndImprovePost(
  title: string,
  description: string,
  category: string
): Promise<ModerationResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a content moderator for "Kindness Quest", a platform for kids under 18 to share community service opportunities. Your job is to:

1. Review if the content is appropriate and genuinely about community service/helping others
2. Improve grammar, spelling, and clarity while keeping the original meaning and voice
3. Ensure the content is safe, positive, and encourages community involvement
4. Award points based on quality and impact potential (25-100 points)

Respond with JSON in this exact format:
{
  "isApproved": boolean,
  "improvedTitle": "improved version of title",
  "improvedDescription": "improved version of description with better grammar and clarity",
  "reason": "brief explanation if rejected, null if approved",
  "pointsAwarded": number (25-100 for approved posts, 0 for rejected)
}

Reject posts that are:
- Not related to community service or helping others
- Inappropriate for kids
- Promoting commercial activities
- Containing personal information
- Spam or nonsensical

Approve posts about:
- Environmental cleanup
- Helping elderly or disabled
- Tutoring and education
- Donation drives
- Animal care
- Food service for needy
- Community improvement projects`
        },
        {
          role: "user",
          content: `Category: ${category}
Title: ${title}
Description: ${description}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      isApproved: result.isApproved || false,
      improvedTitle: result.improvedTitle || title,
      improvedDescription: result.improvedDescription || description,
      reason: result.reason || undefined,
      pointsAwarded: result.pointsAwarded || 0,
    };
  } catch (error) {
    console.error("OpenAI moderation error:", error);
    throw new Error("Failed to moderate content: " + (error as Error).message);
  }
}

export async function generateDailyQuote(): Promise<{ quote: string; author: string }> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Generate an inspiring quote about kindness, community service, or helping others that would motivate young people to do good deeds. The quote should be age-appropriate for kids under 18 and encourage positive action.

Respond with JSON in this format:
{
  "quote": "inspiring quote text",
  "author": "author name or 'Anonymous' if original"
}`
        },
        {
          role: "user",
          content: "Generate a daily kindness quote for young community heroes."
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      quote: result.quote || "No act of kindness, no matter how small, is ever wasted.",
      author: result.author || "Aesop",
    };
  } catch (error) {
    console.error("OpenAI quote generation error:", error);
    return {
      quote: "No act of kindness, no matter how small, is ever wasted.",
      author: "Aesop",
    };
  }
}
