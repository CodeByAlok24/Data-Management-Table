import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setRows, addColumn } from '@/store/slices/tableSlice';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import { TableRow } from '@/store/slices/tableSlice';

interface CSVImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CSVImportDialog = ({ open, onOpenChange }: CSVImportDialogProps) => {
  const dispatch = useAppDispatch();
  const columns = useAppSelector((state) => state.table.columns);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      setError('Please select a valid CSV file');
      return;
    }

    setFile(selectedFile);
    setError(null);

    Papa.parse(selectedFile, {
      header: true,
      preview: 5,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`CSV Parse Error: ${results.errors[0].message}`);
          return;
        }
        setPreviewData(results.data);
      },
      error: (error) => {
        setError(`Failed to parse CSV: ${error.message}`);
      },
    });
  };

  const handleImport = () => {
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`CSV Parse Error: ${results.errors[0].message}`);
          return;
        }

        const data = results.data as any[];
        
        if (data.length === 0) {
          setError('CSV file is empty');
          return;
        }

        // Get headers from CSV
        const headers = Object.keys(data[0]);
        
        // Add new columns if they don't exist
        const existingColumnIds = columns.map((col) => col.id);
        headers.forEach((header) => {
          const columnId = header.toLowerCase().replace(/\s+/g, '_');
          if (!existingColumnIds.includes(columnId)) {
            dispatch(addColumn({ id: columnId, label: header }));
          }
        });

        // Transform data to match our row structure
        const transformedRows: TableRow[] = data.map((row, index) => {
          const transformedRow: TableRow = {
            id: `imported-${Date.now()}-${index}`,
            name: '',
            email: '',
            age: 0,
            role: '',
          };

          headers.forEach((header) => {
            const columnId = header.toLowerCase().replace(/\s+/g, '_');
            const value = row[header];
            
            // Try to parse numbers
            if (columnId === 'age' || !isNaN(Number(value))) {
              transformedRow[columnId] = Number(value) || 0;
            } else {
              transformedRow[columnId] = value || '';
            }
          });

          return transformedRow;
        });

        // This REPLACES, not appends!
        dispatch(setRows(transformedRows));
        onOpenChange(false);
        resetState();
      },
      error: (error) => {
        setError(`Failed to import CSV: ${error.message}`);
      },
    });
  };

  const resetState = () => {
    setFile(null);
    setError(null);
    setPreviewData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file to import data into the table. The file should have headers in the first row.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-8 hover:border-primary/50 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
              id="csv-upload"
            />
            <label
              htmlFor="csv-upload"
              className="flex flex-col items-center cursor-pointer"
            >
              <div className="rounded-full bg-primary/10 p-4 mb-4">
                {file ? (
                  <FileText className="h-8 w-8 text-primary" />
                ) : (
                  <Upload className="h-8 w-8 text-primary" />
                )}
              </div>
              <p className="text-sm font-medium mb-1">
                {file ? file.name : 'Click to upload CSV file'}
              </p>
              <p className="text-xs text-muted-foreground">
                CSV files with headers in the first row
              </p>
            </label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {previewData && previewData.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Preview (first 5 rows):</p>
              <div className="rounded-md border overflow-auto max-h-[200px]">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      {Object.keys(previewData[0]).map((key) => (
                        <th key={key} className="px-3 py-2 text-left font-medium">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index} className="border-t">
                        {Object.values(row).map((value: any, i) => (
                          <td key={i} className="px-3 py-2">
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleImport} disabled={!file || !!error}>
            Import Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CSVImportDialog;