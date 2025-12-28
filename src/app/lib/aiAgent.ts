/**
 * Smart Recon AI Agent
 */

export interface Transaction {
  id?: string;
  date?: string;
  description?: string;
  amount?: number;
  type?: string;
  source?: string;
  [key: string]: any;
}

export interface Issue {
  type: string;
  severity: string;
  message: string;
  details?: any;
}

export interface AgentResult {
  transactions: Transaction[];
  issues: Issue[];
  summary: string;
}

const API_BASE_URL = 'http://localhost:3000';

/**
 * Text-based Analysis
 */
export async function runAIAgent(inputText: string): Promise<AgentResult> {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactionData: { rawText: inputText, source: 'user_input' } })
  });
  const data = await response.json();
  if (!data.success) throw new Error(data.error);
  return parseAIResponse(data.message);
}

/**
 * Image-based Vision Analysis
 */
export async function runVisionAgent(file: File): Promise<AgentResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/api/upload-analyze`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();
  if (!data.success) throw new Error(data.error);
  return parseAIResponse(data.message);
}

/**
 * Parse AI Text Response
 */
function parseAIResponse(aiMessage: string): AgentResult {
  console.log('Parsing AI Message:', aiMessage);
  const transactions: Transaction[] = [];
  const issues: Issue[] = [];

  // PRIMARY PARSER: Looking for structured **Transaction [N]** blocks
  // Capture everything until the NEXT **Transaction or end of string
  const transactionPattern = /\*\*Transaction\s+(?:\[?\d+]?)\*\*\s*([\s\S]+?)(?=\n\s*\*\*Transaction|\n\s*\n\s*\n|$)/gi;
  let matches = Array.from(aiMessage.matchAll(transactionPattern));

  // FALLBACK PARSER: If primary fails, split by common bullets
  if (matches.length === 0) {
    console.warn('Primary parser failed, attempting fallback split...');
    const fallbackPattern = /(?:\n|^)(?:-|\d+\.|\*)\s+([\s\S]+?)(?=\n\s*(?:-|\d+\.|\*)|$)/gi;
    matches = Array.from(aiMessage.matchAll(fallbackPattern));
  }

  matches.forEach((match, idx) => {
    const full = match[1].trim();
    const lines = full.split('\n');

    // Precise Extraction using Labels
    const amountLabelMatch = full.match(/(?:Amount|Price):\s*(?:₹|Rs\.?|INR)?\s*(\d{1,}(?:,\d{3})*(?:\.\d{1,2})?)/i);
    const amountFallbackMatch = full.match(/(?:₹|Rs\.?|INR)\s*(\d{1,}(?:,\d{3})*(?:\.\d{1,2})?)/i);
    const amountStr = (amountLabelMatch ? amountLabelMatch[1] : (amountFallbackMatch ? amountFallbackMatch[1] : '0'));
    const amount = parseFloat(amountStr.replace(/,/g, '')) || 0;

    const typeLabelMatch = full.match(/(?:Type|Category):\s*(\w+)/i);
    let type = typeLabelMatch ? typeLabelMatch[1] : 'Other';

    const descLabelMatch = full.match(/Description:\s*(.+)/i);
    const description = descLabelMatch ? descLabelMatch[1].trim() : lines[0].trim().replace(/^-?\s*(Date:\s*[\d\w/,-]+\s*)?/, '');

    const dateLabelMatch = full.match(/(?:Date|On):\s*([\d\w/,-]+)/i);
    const date = dateLabelMatch ? dateLabelMatch[1] : (full.match(/(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})|(\d{4}-\d{2}-\d{2})/i)?.[0] || 'N/A');

    // Normalization of Type for Chart Compatibility
    const lowerFull = full.toLowerCase();
    const lowerType = type.toLowerCase();

    if (lowerType.includes('credit') || lowerType.includes('received') || lowerType.includes('income') || lowerFull.includes('received')) {
      type = 'Credit';
    } else if (lowerType.includes('debit') || lowerType.includes('sent') || lowerType.includes('paid') || lowerType.includes('expense') || lowerFull.includes('sent') || lowerFull.includes('paid')) {
      type = 'Debit';
    }

    if (amount >= 0) {
      transactions.push({
        id: `txn-${idx + 1}`,
        description: description.substring(0, 50).replace(/^-?\s*/, ''),
        amount,
        date,
        type,
        source: 'AI Analysis'
      });
    }
  });

  console.log('Extracted Transactions:', transactions);

  if (aiMessage.toLowerCase().includes('duplicate')) issues.push({ type: 'Possible Duplicate', severity: 'Medium', message: 'Check for repeated entries' });
  if (aiMessage.toLowerCase().includes('mismatch')) issues.push({ type: 'Mismatch', severity: 'High', message: 'Amount or date mismatch detected' });

  return { transactions, issues, summary: aiMessage };
}
