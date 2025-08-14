export interface PlacementRecord {
  id: number;
  studentName: string; // Will contain student count or "Multiple students"
  companyName: string;
  jobTitle: string;
  packageLPA: number; // CTC in LPA
  placementType: 'Internship' | 'Full-Time';
  academicYear: string;
  // Additional fields that might be useful
  location?: string;
  processStage?: string;
  remarks?: string;
  // Additional fields from Google Sheets for detailed view
  date?: string;
  ctcLPAEnd?: number;
  internStipendStart?: number;
  internStipendEnd?: number;
  studentPlacedTotal?: number;
  studentPlacedUCA?: number;
  ctcSum?: number;
  ctcSumUCA?: number;
  folderLink?: string;
}

export type SortConfig = {
  key: keyof PlacementRecord;
  direction: 'ascending' | 'descending';
} | null;

export interface Column<T> {
  accessorKey: keyof T;
  header: string;
  sortable?: boolean;
  cell?: (item: T) => React.ReactNode;
}
