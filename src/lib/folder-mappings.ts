// Manual mapping of folder names to Google Drive URLs
// This is needed because CSV export doesn't preserve hyperlinks
export const folderUrlMappings: Record<string, string> = {
  // Add mappings here as you discover them
  // Format: "folder name from CSV": "actual Google Drive URL"
  
  // Example mappings (you'll need to replace these with actual URLs):
  "2024-03-24 JP Morgan Chase": "https://drive.google.com/drive/folders/19uYNIWanwPoHgIFvCxyFPkV8LbxOD5Y_?usp=drive_link",
  "2024-08-23 Microsoft": "https://drive.google.com/drive/folders/19i8q2lE7tEUrkt9ktf0XKZoUujyYFOmz?usp=drive_link",
  "2024-08-23 UiPath": "https://drive.google.com/drive/folders/1A1g3Z0o0xvS-fWoc9f7XEsFFH14Vt_mG?usp=drive_link",
  "2024-12-18 Neilsons": "https://drive.google.com/drive/folders/17Cqk8Bj4zdKaxwK1AwjaFcBTYiJZPxFf?usp=drive_link",
  
  // Add more mappings as needed...
};

export function getFolderUrl(folderName: string): string | null {
  return folderUrlMappings[folderName] || null;
}

// Function to help you discover folder names from the data
export function logMissingFolderMappings(data: any[]): void {
  const folderNames = new Set<string>();
  
  data.forEach(record => {
    if (record.folderLink && record.folderLink.trim()) {
      folderNames.add(record.folderLink.trim());
    }
  });
  
  console.log('Folder names found in data:');
  folderNames.forEach(name => {
    console.log(`"${name}": "",`);
  });
}

// Function to get all folder names that need mapping
export function getUnmappedFolderNames(data: any[]): string[] {
  const folderNames = new Set<string>();
  
  data.forEach(record => {
    if (record.folderLink && record.folderLink.trim() && !record.folderLink.startsWith('http')) {
      folderNames.add(record.folderLink.trim());
    }
  });
  
  return Array.from(folderNames).sort();
}

// Function to check mapping status
export function checkMappingStatus(data: any[]): { mapped: number; unmapped: number; total: number } {
  let mapped = 0;
  let unmapped = 0;
  let total = 0;
  
  data.forEach(record => {
    if (record.folderLink && record.folderLink.trim()) {
      total++;
      if (record.folderLink.startsWith('http')) {
        mapped++;
      } else {
        unmapped++;
      }
    }
  });
  
  return { mapped, unmapped, total };
}
