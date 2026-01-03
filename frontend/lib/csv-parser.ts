import { Transaction } from '@/types';

interface CSVRow {
  Date: string;
  Amount: string;
  'Payee (收款方)': string;
  'Category (原始)': string;
  Account: string;
  Description: string;
}

function parseCSVText(csvText: string): Transaction[] {
    
    // Parse CSV
    const lines = csvText.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    const transactions: Transaction[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Handle CSV parsing with potential commas in quoted fields
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      if (values.length < headers.length) continue;
      
      const row: Partial<CSVRow> = {};
      headers.forEach((header, index) => {
        row[header as keyof CSVRow] = values[index] || '';
      });
      
      const amount = parseFloat(row.Amount || '0');
      const date = row.Date || '';
      const description = row.Description || row['Payee (收款方)'] || '';
      const payee = row['Payee (收款方)'] || '';
      const category = row['Category (原始)'] || '';
      const account = row.Account || '';
      
      // Determine transaction type based on amount sign
      const type: 'income' | 'expense' = amount >= 0 ? 'income' : 'expense';
      const absoluteAmount = Math.abs(amount);
      
      transactions.push({
        id: `csv-${i}`,
        date,
        description: description || payee,
        amount: absoluteAmount,
        type,
        category: category || undefined,
        payee: payee || undefined,
        account: account || undefined,
      });
    }
    
    return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

// Client-side: fetch from public folder
export async function parseBillsCSV(): Promise<Transaction[]> {
  try {
    const response = await fetch('/data/bills.csv');
    const csvText = await response.text();
    return parseCSVText(csvText);
  } catch (error) {
    console.error('Error parsing CSV:', error);
    return [];
  }
}

// Server-side: read from file system
export async function parseBillsCSVServer(): Promise<Transaction[]> {
  try {
    const fs = await import('fs');
    const path = await import('path');
    const filePath = path.join(process.cwd(), 'public', 'data', 'bills.csv');
    const csvText = fs.readFileSync(filePath, 'utf-8');
    return parseCSVText(csvText);
  } catch (error) {
    console.error('Error parsing CSV:', error);
    return [];
  }
}

