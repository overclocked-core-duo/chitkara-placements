'use client';

import * as React from 'react';
import { PlacementRecord } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ExternalLink, Calendar, MapPin, Users, DollarSign, FileText, MessageSquare } from 'lucide-react';

interface PlacementDetailModalProps {
  record: PlacementRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PlacementDetailModal({ record, isOpen, onClose }: PlacementDetailModalProps) {
  if (!record) return null;

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <span className="font-bold">{record.companyName}</span>
            <Badge variant={record.placementType === 'Internship' ? 'secondary' : 'default'}>
              {record.placementType}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Detailed placement information and statistics
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-muted-foreground">Role:</span>
                  <span className="font-medium">{record.jobTitle || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{record.location || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formatDate(record.date || '')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-muted-foreground">Process Stage:</span>
                  <Badge variant="outline">{record.processStage || 'N/A'}</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-muted-foreground">Academic Year:</span>
                  <span className="font-medium">{record.academicYear || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{record.studentName || 'N/A'}</span>
                </div>
                {record.folderLink && (
                  <div className="flex items-center gap-2">
                    {record.folderLink.startsWith('http') ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(record.folderLink, '_blank')}
                        className="h-8"
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        View Folder
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-muted-foreground">Folder:</span>
                        <span className="text-sm font-medium bg-muted px-2 py-1 rounded">
                          {record.folderLink}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          (Folder name - URL not mapped)
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Compensation Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Compensation Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-muted-foreground">CTC Range (LPA)</div>
                  <div className="text-lg font-semibold">
                    {record.packageLPA > 0 ? formatCurrency(record.packageLPA) : 'N/A'}
                    {record.ctcLPAEnd && record.ctcLPAEnd > record.packageLPA && (
                      <span className="text-muted-foreground"> - {formatCurrency(record.ctcLPAEnd)}</span>
                    )}
                  </div>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-muted-foreground">Intern Stipend Range (Monthly)</div>
                  <div className="text-lg font-semibold">
                    {record.internStipendStart > 0 ? formatCurrency(record.internStipendStart * 1000) : 'N/A'}
                    {record.internStipendEnd && record.internStipendEnd > record.internStipendStart && (
                      <span className="text-muted-foreground"> - {formatCurrency(record.internStipendEnd * 1000)}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-muted-foreground">Total CTC Sum</div>
                  <div className="text-lg font-semibold">
                    {record.ctcSum > 0 ? formatCurrency(record.ctcSum) : 'N/A'}
                  </div>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-muted-foreground">UCA CTC Sum</div>
                  <div className="text-lg font-semibold">
                    {record.ctcSumUCA > 0 ? formatCurrency(record.ctcSumUCA) : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Placement Statistics */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="h-5 w-5" />
              Placement Statistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="text-sm font-medium text-muted-foreground">Total Students Placed</div>
                <div className="text-2xl font-bold text-primary">
                  {record.studentPlacedTotal || 0}
                </div>
              </div>
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="text-sm font-medium text-muted-foreground">UCA Students Placed</div>
                <div className="text-2xl font-bold text-primary">
                  {record.studentPlacedUCA || 0}
                </div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          {record.remarks && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Remarks
                </h3>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {record.remarks}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
