import { PlacementRecord } from '@/lib/types';

const GOOGLE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1_EJEu2OlKOMiBZh-lKfhvbK2BQjOZw5ahNNxUOucfLk/export?format=csv&gid=0';

// Helper to convert header to camelCase
const toCamelCase = (str: string): string => {
  // Specific mapping for known headers with special characters
  if (str === 'CTC (LPA - Start)') return 'ctcLPAStart';
  if (str === 'CTC (LPA - End)') return 'ctcLPAEnd';
  if (str === 'Intern Stipend (per Month in Thousands - Start)') return 'internStipendStart';
  if (str === 'Intern Stipend (per Month in Thousands - End)') return 'internStipendEnd';
  if (str === 'Student Placed Total (Rough Data)') return 'studentPlacedTotal';
  if (str === 'Student Placed in UCA (Confirmed)') return 'studentPlacedUCA';
  if (str === 'CTC Sum (Taken Average at End)') return 'ctcSum';
  if (str === 'CTC Sum UCA (Taken Average at End)') return 'ctcSumUCA';
  if (str === 'Remarks (Every Company Has 90% Luck Factor)') return 'remarks';
  // Generic camelCase conversion for other headers
  return str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
};

const parseCsvToJson = (csv: string): PlacementRecord[] => {
  const lines = csv.trim().split(/\r\n|\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(header => toCamelCase(header.trim()));
  
  return lines.slice(1).map((line, index) => {
    const values = line.split(',');
    const record: Partial<PlacementRecord> = { id: index };

    headers.forEach((header, i) => {
      const value = values[i]?.trim();
      if (header === 'companyName') {
        record.companyName = value;
      } else if (header === 'role') {
        record.jobTitle = value;
      } else if (header === 'ctcLPAStart') {
        record[header] = parseFloat(value) || 0;
      } else if (header === 'studentPlacedTotalRoughData') {
 record.studentName = value; // Using this as a placeholder for student count
      }
    });

 return record as PlacementRecord;
  }).filter(record => record.studentName); // Filter out empty rows
};

export async function fetchAndParseSheet(): Promise<{ data: PlacementRecord[]; error?: string }> {
  try {
    const response = await fetch(GOOGLE_SHEET_URL, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });
    if (!response.ok) {
      return { data: [], error: `Failed to fetch sheet: ${response.statusText}` };
    }
    const csvText = await response.text();
    const data = parseCsvToJson(csvText);
    return { data };
  } catch (error) {
    console.error('Error fetching or parsing sheet:', error);
    return { data: [], error: error instanceof Error ? error.message : 'An unknown error occurred' };
  }
}
