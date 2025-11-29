
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { analyzeForMisinformation } from "@/ai/flows/detect-trending-misinformation";
import { performTranslation, type TextTranslationInput } from "@/ai/flows/translate-text";
import { summarizeText } from "@/ai/flows/summarize-text";


const analysisSchema = z.object({
  content: z.string().min(20, { message: "Please enter at least 20 characters."}),
});

export async function processTextForMisinformation(prevState: any, formData: FormData) {
  const validatedForm = analysisSchema.safeParse({
    content: formData.get('text'),
  });

  if (!validatedForm.success) {
    const errorMessage = validatedForm.error.flatten().fieldErrors.content?.[0];
     return {
      status: "error_validation",
      error: errorMessage,
    };
  }

  const contentToAnalyze = validatedForm.data.content;

  try {
    const analysisResult = await analyzeForMisinformation({
      textContent: contentToAnalyze,
    });
    
    revalidatePath('/');

    return {
      status: 'success',
      result: analysisResult,
      originalContent: contentToAnalyze,
    };
  } catch (error: any) {
    console.error("Error in processTextForMisinformation:", error);
    
    const apiErrorMessage = error.message && error.message.includes('503') 
      ? "The model is currently overloaded. Please try again later."
      : error.message || "An unknown error occurred while analyzing the text.";

    return {
      status: 'error_api',
      error: apiErrorMessage,
      originalContent: contentToAnalyze,
    };
  }
}

export async function translateContent(input: TextTranslationInput) {
    if (!input.originalText) {
        return { translatedContent: '' };
    }
    try {
        const result = await performTranslation(input);
        return result;
    } catch (error) {
        console.error("Error in translateContent:", error);
        return { translatedContent: input.originalText };
    }
}


export async function getSummary(text: string) {
    if (!text) {
        return { summary: '' };
    }
    try {
        const result = await summarizeText({ textToSummarize: text });
        return result;
    } catch (error) {
        console.error("Error in getSummary:", error);
        // Return a truncated version of the original text as a fallback
        return { summary: text.substring(0, 150) + '...' };
    }
}
