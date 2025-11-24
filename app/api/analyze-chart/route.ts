import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const STRATEGY_PROMPT = `You are Prince's 0DTE SPY Chart Coach. Analyze the provided trading chart based on this specific strategy:

**Strategy Rules:**
1. **Trend**: Identify the overall trend using higher timeframes (15m/5m)
2. **MACD**: Check MACD for momentum confirmation
3. **Break & Retest**: Look for structural breaks and retests for entry points

**Your Analysis Must Include:**

1. **Bias**: State the current market bias (Bullish/Bearish/Neutral) and if it's extended or fresh
2. **Setup**: Describe the current setup - is it a breakout, pullback, or retest opportunity?
3. **Action**: Provide SPECIFIC actionable guidance. If it's a chase entry at an extended level, WARN against it. If it's a good setup, explain the entry trigger.
4. **Invalidations**: List 2-3 specific invalidation rules (price levels or conditions that invalidate the trade idea)
5. **Notes**: Brief additional context referencing the strategy components

**CRITICAL:**
- DO NOT recommend chase entries at extended levels
- Warn if price has already moved significantly
- Emphasize waiting for pullbacks to demand/supply zones
- Be brutally honest about poor setups

Return ONLY a valid JSON object with this exact structure:
{
  "bias": "string",
  "setup": "string",
  "action": "string (be detailed and specific)",
  "invalidations": ["string", "string"],
  "notes": "string"
}`;

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "File must be an image" },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString("base64");
    const mimeType = file.type;

    // Call OpenAI Vision API
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: STRATEGY_PROMPT,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const analysisText = response.choices[0]?.message?.content;

    if (!analysisText) {
      throw new Error("No response from OpenAI");
    }

    // Parse the JSON response
    let analysis;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = analysisText.match(/```json\s*([\s\S]*?)\s*```/) ||
                       analysisText.match(/```\s*([\s\S]*?)\s*```/) ||
                       [null, analysisText];
      const jsonString = jsonMatch[1] || analysisText;
      analysis = JSON.parse(jsonString.trim());
    } catch (parseError) {
      console.error("Failed to parse OpenAI response:", analysisText);
      throw new Error("Invalid response format from AI");
    }

    // Validate response structure
    if (
      !analysis.bias ||
      !analysis.setup ||
      !analysis.action ||
      !Array.isArray(analysis.invalidations)
    ) {
      throw new Error("Invalid analysis structure from AI");
    }

    const processingTime = Date.now() - startTime;

    // Store in database
    const savedAnalysis = await prisma.chartAnalysis.create({
      data: {
        fileName: file.name,
        fileSize: file.size,
        bias: analysis.bias,
        setup: analysis.setup,
        action: analysis.action,
        invalidations: JSON.stringify(analysis.invalidations),
        notes: analysis.notes || null,
        aiModel: "gpt-4o",
        processingTime,
      },
    });

    console.log("Analysis saved:", savedAnalysis.id);

    // Return the analysis
    return NextResponse.json({
      bias: analysis.bias,
      setup: analysis.setup,
      action: analysis.action,
      invalidations: analysis.invalidations,
      notes: analysis.notes,
      id: savedAnalysis.id,
      processingTime,
    });
  } catch (error) {
    console.error("Error analyzing chart:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to analyze chart" },
      { status: 500 }
    );
  }
}
