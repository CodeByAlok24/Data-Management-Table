import { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { DataTable } from './DataTable';
import { TableToolbar } from './TableToolbar';
import { ColumnManager } from './ColumnManager';
import { CSVImportDialog } from './CSVImportDialog';
import { ThemeToggle } from './ThemeToggle';

export const DataTableManager = () => {
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const columns = useAppSelector((state) => state.table.columns);
  const rows = useAppSelector((state) => state.table.rows);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto py-10 px-4 max-w-7xl">
        <div className="mb-10 flex items-center justify-between animate-fade-in">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-foreground tracking-tight">
              Data Table Manager
            </h1>
            <p className="text-muted-foreground text-lg">
              Manage your data with powerful tools and features
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="bg-card rounded-xl shadow-xl border border-border overflow-hidden animate-fade-in">
          <TableToolbar
            onManageColumns={() => setShowColumnManager(true)}
            onImportCSV={() => setShowImportDialog(true)}
          />
          <DataTable />
        </div>

        <ColumnManager
          open={showColumnManager}
          onOpenChange={setShowColumnManager}
        />

        <CSVImportDialog
          open={showImportDialog}
          onOpenChange={setShowImportDialog}
        />
      </div>
    </div>
  );
};
