import { PlacementRecord } from '@/lib/types';
import { getFolderUrl } from './folder-mappings';

// Fixed Google Sheets URL format for CSV export
const GOOGLE_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1_EJEu2OlKOMiBZh-lKfhvbK2BQjOZw5ahNNxUOucfLk/export?format=csv&gid=0';

// Helper to convert header to camelCase
const toCamelCase = (str: string): string => {
  // Specific mapping for known headers with special characters
  if (str === 'Company Name') return 'companyName';
  if (str === 'Date') return 'date';
  if (str === 'Process Stage') return 'processStage';
  if (str === 'Role') return 'role';
  if (str === 'Location') return 'location';
  if (str === 'CTC (LPA - Start)') return 'ctcLPAStart';
  if (str === 'CTC (LPA - End)') return 'ctcLPAEnd';
  if (str === 'Intern Stipend (per Month in Thousands - Start)') return 'internStipendStart';
  if (str === 'Intern Stipend (per Month in Thousands - End)') return 'internStipendEnd';
  if (str === 'Student Placed Total (Rough Data)') return 'studentPlacedTotal';
  if (str === 'Student Placed in UCA (Confirmed)') return 'studentPlacedUCA';
  if (str === 'CTC Sum (Taken Average at End)') return 'ctcSum';
  if (str === 'CTC Sum UCA (Taken Average at End)') return 'ctcSumUCA';
  if (str === 'Remarks (Every Company Has 90% Luck Factor)') return 'remarks';
  if (str === 'Folder Link') return 'folderLink';
  // Generic camelCase conversion for other headers
  return str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
};

// Helper function to parse CSV with proper handling of quoted fields
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
};

// Function to extract hyperlinks from the Google Sheets page
async function extractHyperlinksFromSheet(): Promise<Map<string, string>> {
  try {
    const response = await fetch(
      'https://docs.google.com/spreadsheets/d/1_EJEu2OlKOMiBZh-lKfhvbK2BQjOZw5ahNNxUOucfLk/edit#gid=0',
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PlacementTracker/1.0)',
        },
      }
    );
    
    if (!response.ok) {
      console.warn('Could not fetch sheet for hyperlinks');
      return new Map();
    }
    
    const html = await response.text();
    const hyperlinkMap = new Map<string, string>();
    
    // Extract Google Drive folder URLs
    const driveUrlRegex = /https:\/\/drive\.google\.com\/drive\/folders\/[^"\\]+/g;
    const matches = html.match(driveUrlRegex);
    
    if (matches) {
      // For now, we'll create a simple mapping
      // In a real implementation, you'd need to match these with the folder names
      console.log('Found Google Drive URLs:', matches.length);
      matches.forEach((url, index) => {
        // Clean up the URL (remove escape characters)
        const cleanUrl = url.replace(/\\u003d/g, '=').replace(/\\/g, '');
        hyperlinkMap.set(`folder_${index}`, cleanUrl);
      });
    }
    
    return hyperlinkMap;
  } catch (error) {
    console.warn('Error extracting hyperlinks:', error);
    return new Map();
  }
}

const parseCsvToJson = async (csv: string): Promise<PlacementRecord[]> => {
  const lines = csv.trim().split(/\r\n|\n/);
  console.log('Total lines in CSV:', lines.length);
  
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map(header => toCamelCase(header.trim()));
  console.log('Parsed headers:', headers);
  
  // Try to extract hyperlinks
  const hyperlinkMap = await extractHyperlinksFromSheet();
  
  const records = lines.slice(1).map((line, index) => {
    const values = parseCSVLine(line);
    
    const record: Partial<PlacementRecord> = { id: index + 1 };

    headers.forEach((header, i) => {
      const value = values[i]?.trim() || '';
      
      switch (header) {
        case 'companyName':
          record.companyName = value;
          break;
        case 'date':
          // Extract year from date for academicYear
          const yearMatch = value.match(/(\d{4})/);
          if (yearMatch) {
            record.academicYear = yearMatch[1];
          }
          record.date = value;
          break;
        case 'role':
          record.jobTitle = value;
          break;
        case 'location':
          record.location = value;
          break;
        case 'ctcLPAStart':
          record.packageLPA = parseFloat(value) || 0;
          break;
        case 'ctcLPAEnd':
          record.ctcLPAEnd = parseFloat(value) || 0;
          break;
        case 'internStipendStart':
          record.internStipendStart = parseFloat(value) || 0;
          break;
        case 'internStipendEnd':
          record.internStipendEnd = parseFloat(value) || 0;
          break;
        case 'studentPlacedTotal':
          // Use this as a placeholder for student count
          const studentCount = parseInt(value) || 0;
          record.studentPlacedTotal = studentCount;
          if (studentCount > 0) {
            record.studentName = `${studentCount} students placed`;
          }
          break;
        case 'studentPlacedUCA':
          record.studentPlacedUCA = parseInt(value) || 0;
          break;
        case 'ctcSum':
          record.ctcSum = parseFloat(value) || 0;
          break;
        case 'ctcSumUCA':
          record.ctcSumUCA = parseFloat(value) || 0;
          break;
        case 'processStage':
          record.processStage = value;
          // Determine placement type based on process stage and role
          if (value.toLowerCase().includes('intern') || 
              record.jobTitle?.toLowerCase().includes('intern')) {
            record.placementType = 'Internship';
          } else {
            record.placementType = 'Full-Time';
          }
          break;
        case 'remarks':
          record.remarks = value;
          break;
        case 'folderLink':
          // Use the mapping to get the actual URL
          const folderUrl = getFolderUrl(value);
          record.folderLink = folderUrl || value; // Use URL if available, otherwise keep the folder name
          break;
      }
    });

    // Set defaults if not found
    if (!record.placementType) {
      record.placementType = 'Full-Time';
    }
    if (!record.academicYear) {
      record.academicYear = '2024-25';
    }
    if (!record.studentName) {
      record.studentName = 'Multiple students';
    }

    return record as PlacementRecord;
  }).filter(record => {
    // Only filter out completely empty company names
    const hasCompany = record.companyName && record.companyName.trim() !== '';
    return hasCompany;
  });
  
  console.log('Final filtered records count:', records.length);
  return records;
};

// Client-side fetch function (for use in components)
export async function fetchAndParseSheetClient(): Promise<{ data: PlacementRecord[]; error?: string }> {
  try {
    console.log('Client-side: Fetching from URL:', GOOGLE_SHEET_URL);
    
    const response = await fetch(GOOGLE_SHEET_URL, {
      headers: {
        'Accept': 'text/csv,text/plain,*/*',
      },
    });
    
    if (!response.ok) {
      console.error('Client-side: Response not ok:', response.status, response.statusText);
      return { data: [], error: `Failed to fetch sheet: ${response.status} ${response.statusText}` };
    }
    
    const csvText = await response.text();
    console.log('Client-side: CSV content length:', csvText.length);
    
    const data = await parseCsvToJson(csvText);
    console.log('Client-side: Parsed data count:', data.length);
    
    return { data };
  } catch (error) {
    console.error('Client-side: Error fetching or parsing sheet:', error);
    return { data: [], error: error instanceof Error ? error.message : 'An unknown error occurred' };
  }
}

export async function fetchAndParseSheet(): Promise<{ data: PlacementRecord[]; error?: string }> {
  try {
    console.log('Fetching from URL:', GOOGLE_SHEET_URL);
    
    const response = await fetch(GOOGLE_SHEET_URL, {
      next: { revalidate: 3600 }, // Revalidate every hour
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PlacementTracker/1.0)',
        'Accept': 'text/csv,text/plain,*/*',
      },
    });
    
    if (!response.ok) {
      console.error('Response not ok:', response.status, response.statusText);
      return { data: [], error: `Failed to fetch sheet: ${response.status} ${response.statusText}` };
    }
    
    const csvText = await response.text();
    console.log('CSV content length:', csvText.length);
    
    const data = await parseCsvToJson(csvText);
    console.log('Parsed data count:', data.length);
    
    return { data };
  } catch (error) {
    console.error('Error fetching or parsing sheet:', error);
    return { data: [], error: error instanceof Error ? error.message : 'An unknown error occurred' };
  }
}
