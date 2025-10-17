import { Download, Upload, Settings, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchQuery } from '@/store/slices/tableSlice';
import Papa from 'papaparse';
import { saveAs } from 'file-saver';

interface TableToolbarProps {
  onManageColumns: () => void;
  onImportCSV: () => void;
}

export const TableToolbar = ({ onManageColumns, onImportCSV }: TableToolbarProps) => {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.table.searchQuery);
  const rows = useAppSelector((state) => state.table.rows);
  const columns = useAppSelector((state) => state.table.columns);

  const handleExportCSV = () => {
    const visibleColumns = columns.filter((col) => col.visible);
    
    // Prepare data with only visible columns
    const exportData = rows.map((row) => {
      const exportRow: Record<string, any> = {};
      visibleColumns.forEach((col) => {
        exportRow[col.label] = row[col.id];
      });
      return exportRow;
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `data-export-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="p-6 border-b border-border bg-gradient-to-r from-card to-card/50">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm w-full group">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input
            type="text"
            placeholder="Search all fields..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="pl-10 transition-smooth focus:shadow-md"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={onImportCSV}
            className="gap-2 transition-smooth hover:shadow-md hover:border-primary/50"
          >
            <Upload className="h-4 w-4" />
            Import CSV
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="gap-2 transition-smooth hover:shadow-md hover:border-primary/50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onManageColumns}
            className="gap-2 transition-smooth hover:shadow-md hover:border-primary/50"
          >
            <Settings className="h-4 w-4" />
            Manage Columns
          </Button>
        </div>
      </div>
    </div>
  );
};
