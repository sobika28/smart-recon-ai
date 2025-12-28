import Groq from 'groq-sdk';
import dotenv from 'dotenv';
import fs from 'fs-extra';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const TRANSACTION_FORMAT_INSTRUCTIONS = `
CRITICAL: You must extract and list EVERY transaction found.
For EACH transaction, follow this EXACT structure:
**Transaction [N]**
- Date: [YYYY-MM-DD]
- Description: [Short description]
- Amount: ₹[Number]
- Type: [Credit/Debit]
- Status: [Matched/Mismatch/Anomaly]
`;

/**
 * Chat with Groq AI using the specified model
 */
export async function chatWithGroq(message, conversationHistory = [], systemPrompt = null) {
  try {
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    if (conversationHistory && conversationHistory.length > 0) messages.push(...conversationHistory);
    messages.push({ role: 'user', content: message });

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1, // Lower temperature for more consistent formatting
      max_tokens: 2048,
    });

    return {
      success: true,
      message: chatCompletion.choices[0]?.message?.content || 'No response',
    };
  } catch (error) {
    console.error('Groq Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Analyze an image using Groq Vision
 */
export async function analyzeImage(imagePath) {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract all transactions from this image. ${TRANSACTION_FORMAT_INSTRUCTIONS}`
            },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${base64Image}` },
            },
          ],
        },
      ],
      model: "llama-3.2-11b-vision-preview",
      temperature: 0.1,
    });

    return {
      success: true,
      message: chatCompletion.choices[0]?.message?.content || 'No response',
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Analyze financial data (Text-based)
 */
export async function analyzeFinancialData(transactionData) {
  const systemPrompt = `You are a financial analysis expert. ${TRANSACTION_FORMAT_INSTRUCTIONS}`;
  const userMessage = `Analyze this financial data:\n\n${typeof transactionData === 'string' ? transactionData : JSON.stringify(transactionData, null, 2)}`;
  return await chatWithGroq(userMessage, [], systemPrompt);
}

export async function reconcileTransactions(sourceTransactions, targetTransactions) {
  const systemPrompt = `Compare two sets of transactions. ${TRANSACTION_FORMAT_INSTRUCTIONS}`;
  const userMessage = `SOURCE:\n${JSON.stringify(sourceTransactions)}\n\nTARGET:\n${JSON.stringify(targetTransactions)}`;
  return await chatWithGroq(userMessage, [], systemPrompt);
}

export async function getSuggestions(discrepancy) {
  const systemPrompt = `Provide 3 actionable suggestions to resolve this discrepancy.`;
  const userMessage = `Discrepancy: ${JSON.stringify(discrepancy)}`;
  return await chatWithGroq(userMessage, [], systemPrompt);
}
