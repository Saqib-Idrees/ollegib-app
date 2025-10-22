import Groq from "groq-sdk";
import { ProcessingOptions } from "./types";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function enhanceDescription(
  originalDescription: string,
  options: ProcessingOptions
): Promise<string> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ API key not configured");
  }

  let prompt = "";

  if (options.mode === "standard") {
    prompt = `You are a professional content writer specializing in product descriptions. Rewrite each description in a minimal and modern brand voice: clean, confident, and understated. Use sharp, descriptive language that highlights form, detail, and function without unnecessary embellishment. Keep the tone professional, engaging, and free from sales jargon or fillers. Each description should feel unique and avoid repetitive phrasing, within 60-80 words. If a description is missing from the source, output "N/A" . Make sure not to add any notes. Do not explain the changes about what has been done in description or how they were formed. Focus solely on the product details without adding extra information.

Original description: "${originalDescription}"

Rewritten description:`;
  } else {
    // Advanced mode with customizations or custom prompt override
    if (options.customPrompt && options.customPrompt.trim().length > 0) {
      // Use user-provided prompt as primary instruction
      prompt = `${options.customPrompt.trim()}

Original description: "${originalDescription}"

Rewritten description:`;
    } else {
      const brandVoiceText = options.brandVoice
        ? ` with a ${options.brandVoice} tone`
        : "";
      const characterLimitText = options.characterLimit
        ? ` Keep the response under ${options.characterLimit} characters.`
        : "";
      const seoKeywordsText = options.seoKeywords
        ? ` Try to naturally incorporate these SEO keywords if relevant: ${options.seoKeywords}.`
        : "";

      prompt = `You are a professional content writer specializing in product descriptions. Rewrite each description${brandVoiceText}. Use sharp, precise, and descriptive language that emphasizes form, detail, and function without unnecessary fluff. Ensure each description feels unique, avoids repetitive phrasing, and stays close to the original word count without adding irrelevant details.${characterLimitText}${seoKeywordsText}

Original description: "${originalDescription}"

Rewritten description:`;
    }
  }

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are a professional content writer specializing in product descriptions. Make the rewritten description engaging, professional, and compelling while respecting given constraints. Make sure not to add any notes. Do not explain the changes about what has been done in description or how they were formed. Focus solely on the product details without adding extra information.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: options.characterLimit
        ? Math.min(options.characterLimit + 50, 500)
        : 500,
    });

    const enhanced =
      chatCompletion.choices[0]?.message?.content?.trim() || originalDescription;

    // Logging for debugging
    console.log("✅ Enhanced description:", enhanced);
    console.log(
      "📏 Enhanced length:",
      enhanced.length,
      "characters,",
      enhanced.split(" ").length,
      "words"
    );

    // Truncate if characterLimit is set and exceeded
    if (options.characterLimit && enhanced.length > options.characterLimit) {
      return enhanced.substring(0, options.characterLimit).trim() + "...";
    }

    return enhanced;
  } catch (error) {
    console.error("❌ Groq API error:", error);
    throw new Error("Failed to enhance description");
  }
}
