import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger.js';

/**
 * Gemini AI client singleton.
 * Uses the Gemini 2.0 Flash model with JSON output mode.
 */
const apiKey = process.env['GEMINI_API_KEY'] || '';

if (!apiKey) {
  logger.warn('GEMINI_API_KEY is not set — AI analysis will fail');
}

const genAI = new GoogleGenerativeAI(apiKey);

export const geminiModel = genAI.getGenerativeModel({
  model: 'gemini-3.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    temperature: 0.2,
  },
});

export default genAI;
