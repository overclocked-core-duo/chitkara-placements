export interface PlacementRecord {
  id: number;
  studentName: string;
  companyName: string;
  jobTitle: string;
  packageLPA: number;
  placementType: 'Internship' | 'Full-Time';
  academicYear: string;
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
