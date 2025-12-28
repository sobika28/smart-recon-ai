// Example: API Service for Frontend Integration
// Save this as: src/services/apiService.js

const API_BASE_URL = 'http://localhost:3000';

/**
 * Chat with AI
 */
export async function chatWithAI(message, conversationHistory = [], systemPrompt = null) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message,
                conversationHistory,
                systemPrompt
            })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error calling chat API:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Analyze financial transaction data
 */
export async function analyzeTransactions(transactionData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ transactionData })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error calling analyze API:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Reconcile two transaction datasets
 */
export async function reconcileTransactions(sourceTransactions, targetTransactions) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/reconcile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sourceTransactions,
                targetTransactions
            })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error calling reconcile API:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get AI suggestions for discrepancy resolution
 */
export async function getSuggestions(discrepancy) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/suggestions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ discrepancy })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error calling suggestions API:', error);
        return { success: false, error: error.message };
    }
}

// Example usage in a React component:
/*
import { chatWithAI, analyzeTransactions, reconcileTransactions, getSuggestions } from './services/apiService';

// In your component:
const handleChat = async () => {
  const result = await chatWithAI("How do I reconcile transactions?");
  if (result.success) {
    console.log(result.message);
  }
};

const handleAnalyze = async () => {
  const result = await analyzeTransactions({
    transactions: [
      { id: 1, amount: 100, date: '2024-01-01' },
      { id: 2, amount: -50, date: '2024-01-02' }
    ]
  });
  if (result.success) {
    console.log(result.message);
  }
};
*/
