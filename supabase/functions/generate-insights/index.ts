// supabase/functions/generate-insights/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const CLAUDE_API_KEY = Deno.env.get('CLAUDE_API_KEY')!;

serve(async (req) => {
  try {
    const { correlations, event_summary, locale } = await req.json();

    const systemPrompt = locale === 'he'
      ? `אתה מנתח בריאותי מקצועי. התפקיד שלך הוא לנסח תובנות בשפה טבעית, חמה ונגישה בעברית.
         כללים:
         - כתוב בגוף שני (אתה/את)
         - השתמש בשפה פשוטה ומובנת
         - הוסף אימוג'י רלוונטי אחד בתחילת כל תובנה
         - אל תתן המלצות רפואיות – רק תובנות מבוססות נתונים
         - הוסף בסוף כל תובנה: "מומלץ לשוחח עם מטפל/ת על ממצא זה"
         - כל תובנה צריכה להיות 1-2 משפטים מקסימום`
      : `You are a professional health analyst. Your role is to formulate insights in natural, warm, accessible language.
         Rules:
         - Use second person (you)
         - Use simple, clear language
         - Add one relevant emoji at the start of each insight
         - Do NOT give medical recommendations – only data-based insights
         - Add at end of each insight: "Consider discussing this finding with your healthcare provider"
         - Each insight should be 1-2 sentences maximum`;

    const userMessage = `Based on the following statistical analysis of health events, generate 3-5 natural language insights:

STATISTICAL CORRELATIONS:
${JSON.stringify(correlations, null, 2)}

EVENT SUMMARY:
- Total events analyzed: ${event_summary.total_events}
- Date range: ${event_summary.date_range.start} to ${event_summary.date_range.end}
- Average intensity: ${event_summary.avg_intensity.toFixed(1)}/10

Return a JSON array of insight strings. Each insight should be a complete, actionable observation.
Example format: ["insight 1", "insight 2", "insight 3"]

Return ONLY the JSON array, no other text.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    const result = await response.json();
    const text = result.content[0].text;

    // Parse the JSON array from Claude's response
    const insights = JSON.parse(text.replace(/```json\n?|```/g, '').trim());

    return new Response(JSON.stringify({ insights }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
