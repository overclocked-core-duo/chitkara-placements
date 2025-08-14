'use client';

import * as React from 'react';
import {
  Bot,
  Filter,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { fetchPlacementData, getAIInsights } from '@/app/actions';
import { fetchAndParseSheetClient } from '@/lib/sheets';
import { getUnmappedFolderNames, checkMappingStatus } from '@/lib/folder-mappings';
import type { PlacementRecord, SortConfig, Column } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/data-table';
import { PlacementDetailModal } from '@/components/placement-detail-modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from './ui/scroll-area';

const columns: Column<PlacementRecord>[] = [
  { accessorKey: 'companyName', header: 'Company', sortable: true },
  { accessorKey: 'jobTitle', header: 'Role', sortable: true },
  { accessorKey: 'location', header: 'Location', sortable: true },
  {
    accessorKey: 'packageLPA',
    header: 'CTC (LPA)',
    sortable: true,
    cell: (item) => item.packageLPA > 0 ? `₹${item.packageLPA.toFixed(2)}` : 'N/A',
  },
  { accessorKey: 'placementType', header: 'Type', sortable: true },
  { accessorKey: 'academicYear', header: 'Year', sortable: true },
  { accessorKey: 'studentName', header: 'Students Placed', sortable: true },
];

export default function PlacementDashboard() {
  const [data, setData] = React.useState<PlacementRecord[]>([]);
  const [status, setStatus] = React.useState< 'loading' | 'live' | 'cached' | 'error' >('loading');
  const [lastUpdated, setLastUpdated] = React.useState<string | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filters, setFilters] = React.useState<{ company: string; type: string; year: string; location: string; }>({ company: 'all', type: 'all', year: 'all', location: 'all' });
  const [sortConfig, setSortConfig] = React.useState<SortConfig>(null);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const [aiInsights, setAiInsights] = React.useState<string | null>(null);
  const [isInsightsLoading, setIsInsightsLoading] = React.useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = React.useState(false);

  // Detail modal state
  const [selectedRecord, setSelectedRecord] = React.useState<PlacementRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = React.useState(false);

  const { toast } = useToast();

  const loadData = React.useCallback(async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      // Load from cache first for initial render speed
      if (!isManualRefresh) {
        try {
            const cachedData = localStorage.getItem('placementData');
            const cachedTimestamp = localStorage.getItem('lastUpdated');
            if (cachedData && cachedTimestamp) {
                setData(JSON.parse(cachedData));
                setLastUpdated(new Date(cachedTimestamp).toLocaleString());
                setStatus('cached');
            }
        } catch (e) {
            console.error("Failed to load from cache", e);
            localStorage.clear(); // Clear potentially corrupted cache
        }
      }

      try {
        let result = await fetchPlacementData();
        
        // If server-side fetch fails, try client-side fetch
        if (result.error) {
          console.log('Server-side fetch failed, trying client-side fetch');
          result = await fetchAndParseSheetClient();
          if (result.error) throw new Error(result.error);
        }
        
        console.log('Fetched data:', result.data);
        
        setData(result.data!);
        const timestamp = new Date().toLocaleString();
        setLastUpdated(timestamp);
        setStatus('live');

        localStorage.setItem('placementData', JSON.stringify(result.data));
        localStorage.setItem('lastUpdated', new Date().toISOString());
        
        // Debug: Log unmapped folder names
        const unmappedFolders = getUnmappedFolderNames(result.data!);
        const mappingStatus = checkMappingStatus(result.data!);
        
        if (unmappedFolders.length > 0) {
          console.log('📁 Unmapped folder names that need URLs:');
          unmappedFolders.forEach(folder => {
            console.log(`"${folder}": "",`);
          });
          console.log(`📊 Folder mapping status: ${mappingStatus.mapped}/${mappingStatus.total} mapped`);
        }
        
        if (isManualRefresh) {
            toast({
                title: 'Success',
                description: 'Data refreshed successfully.',
            });
        }
      } catch (error) {
        console.error('Failed to fetch live data:', error);
        if (!localStorage.getItem('placementData')) {
            setStatus('error');
            toast({
              variant: 'destructive',
              title: 'Error',
              description: 'Could not fetch any data. Please check your connection.',
            });
        } else {
            setStatus('cached');
            if (isManualRefresh) {
                toast({
                  variant: 'destructive',
                  title: 'Offline',
                  description: 'Could not refresh data. Displaying cached version.',
                });
            }
        }
      } finally {
        if (isManualRefresh) setIsRefreshing(false);
      }
    }, [toast]
  );

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSort = (key: keyof PlacementRecord) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const handleRowClick = (record: PlacementRecord) => {
    setSelectedRecord(record);
    setIsDetailModalOpen(true);
  };
  
  const uniqueFilterValues = React.useMemo(() => {
    const companies = [...new Set(data.map(d => d.companyName))].sort();
    const types = [...new Set(data.map(d => d.placementType))].sort();
    const years = [...new Set(data.map(d => d.academicYear))].sort((a,b) => b.localeCompare(a));
    const locations = [...new Set(data.map(d => d.location).filter(Boolean))].sort();
    return { companies, types, years, locations };
  }, [data]);

  const filteredAndSortedData = React.useMemo(() => {
    let filtered = data.filter(item => {
      const searchMatch =
        searchTerm === '' ||
        Object.values(item).some(val =>
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        );
      const companyMatch = filters.company === 'all' || item.companyName === filters.company;
      const typeMatch = filters.type === 'all' || item.placementType === filters.type;
      const yearMatch = filters.year === 'all' || item.academicYear === filters.year;
      const locationMatch = filters.location === 'all' || item.location === filters.location;

      return searchMatch && companyMatch && typeMatch && yearMatch && locationMatch;
    });

    if (sortConfig !== null) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchTerm, filters, sortConfig]);

  const handleGenerateInsights = async () => {
    setIsInsightsLoading(true);
    setAiInsights(null);
    const result = await getAIInsights(filteredAndSortedData);
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'AI Insight Error',
        description: result.error,
      });
    } else {
      setAiInsights(result.insights!);
      setIsInsightsOpen(true);
    }
    setIsInsightsLoading(false);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle className="font-headline">Placement Data</CardTitle>
                <CardDescription className="mt-1">
                  Explore placement statistics from the university. Click on any row to view detailed information.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {status !== 'loading' && (
                    <Badge variant={status === 'live' ? 'default' : 'secondary'} className="gap-2">
                        {status === 'live' ? <Wifi className="h-4 w-4 text-green-500" /> : <WifiOff className="h-4 w-4 text-red-500" />}
                        {status === 'live' ? 'Live Data' : 'Cached Data'}
                    </Badge>
                )}
                <Button variant="outline" size="icon" onClick={() => loadData(true)} disabled={isRefreshing}>
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
              </div>
          </div>
          {lastUpdated && (
            <p className="text-xs text-muted-foreground pt-2">Last updated: {lastUpdated}</p>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filters.company} onValueChange={value => setFilters(f => ({ ...f, company: value }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter by Company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Companies</SelectItem>
                  {uniqueFilterValues.companies.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
               <Select value={filters.type} onValueChange={value => setFilters(f => ({ ...f, type: value }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter by Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {uniqueFilterValues.types.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
               <Select value={filters.year} onValueChange={value => setFilters(f => ({ ...f, year: value }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter by Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {uniqueFilterValues.years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
               <Select value={filters.location} onValueChange={value => setFilters(f => ({ ...f, location: value }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter by Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {uniqueFilterValues.locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <DataTable
              columns={columns}
              data={filteredAndSortedData}
              sortConfig={sortConfig}
              onSort={handleSort}
              isLoading={status === 'loading' && !isRefreshing}
              onRowClick={handleRowClick}
            />
          </div>
        </CardContent>
        <CardFooter>
             <Button onClick={handleGenerateInsights} disabled={isInsightsLoading || filteredAndSortedData.length === 0}>
                {isInsightsLoading ? (
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Bot className="mr-2 h-4 w-4" />
                )}
                Get AI Insights on {filteredAndSortedData.length > 0 && filters.company === 'all' ? 'All' : ''} {filteredAndSortedData.length} records
             </Button>
        </CardFooter>
      </Card>

      {/* Detail Modal */}
      <PlacementDetailModal
        record={selectedRecord}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedRecord(null);
        }}
      />

      {/* AI Insights Modal */}
      <Dialog open={isInsightsOpen} onOpenChange={setIsInsightsOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              Placement Data Insights
            </DialogTitle>
            <DialogDescription>
              AI-generated summary based on the current filters.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-6">
            <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap">
              {aiInsights}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
