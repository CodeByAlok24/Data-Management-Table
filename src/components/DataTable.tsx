import { useState, useMemo } from 'react';
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {setSorting,setCurrentPage,updateRow,deleteRow,TableRow as TableRowType } from '@/store/slices/tableSlice';
import { ArrowUpDown, ArrowUp, ArrowDown, Edit2, Trash2, Check, X, Search } from 'lucide-react';
import {AlertDialog,AlertDialogAction,AlertDialogCancel,AlertDialogContent,AlertDialogDescription,AlertDialogFooter,AlertDialogHeader,AlertDialogTitle,} from '@/components/ui/alert-dialog';
import { Pagination } from './Pagination';

export const DataTable = () => {
  const dispatch = useAppDispatch();
  const {rows,columns,searchQuery,sortColumn,sortDirection,currentPage,rowsPerPage} = useAppSelector((state) => state.table);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editedRow, setEditedRow] = useState<TableRowType | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);

  
  const visibleColumns = useMemo(
    () => columns.filter((col) => col.visible).sort((a, b) => a.order - b.order),
    [columns]
  );

  const filteredRows = useMemo(() => {
    if (!searchQuery) return rows;
    
    return rows.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [rows, searchQuery]);

  const sortedRows = useMemo(() => {
    if (!sortColumn) return filteredRows;

    return [...filteredRows].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      
      if (sortDirection === 'asc') {
        return aStr < bStr ? -1 : aStr > bStr ? 1 : 0;
      } else {
        return bStr < aStr ? -1 : bStr > aStr ? 1 : 0;
      }
    });
  }, [filteredRows, sortColumn, sortDirection]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return sortedRows.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedRows, currentPage, rowsPerPage]);

  const totalPages = Math.ceil(sortedRows.length / rowsPerPage);

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      dispatch(
        setSorting({
          column: columnId,
          direction: sortDirection === 'asc' ? 'desc' : 'asc',
        })
      );
    } else {
      dispatch(setSorting({ column: columnId, direction: 'asc' }));
    }
  };

  const handleEdit = (row: TableRowType) => {
    setEditingRowId(row.id);
    setEditedRow({ ...row });
  };

  const handleSave = () => {
    if (editedRow) {
      dispatch(updateRow(editedRow));
      setEditingRowId(null);
      setEditedRow(null);
    }
  };

  const handleCancel = () => {
    setEditingRowId(null);
    setEditedRow(null);
  };

  const handleDelete = (rowId: string) => {
    setRowToDelete(rowId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
      setRowToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  const getSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-table-header hover:bg-table-header border-b">
              {visibleColumns.map((column) => (
                <TableHead key={column.id} className="font-semibold">
                  <Button
                    variant="ghost"
                    onClick={() => handleSort(column.id)}
                    className="h-8 px-2 lg:px-3 hover:bg-table-row-hover transition-smooth font-medium"
                  >
                    {column.label}
                    {getSortIcon(column.id)}
                  </Button>
                </TableHead>
              ))}
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length + 1}
                  className="text-center py-12 text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                      <Search className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="font-medium">No data found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-table-row-hover transition-smooth border-b group"
                >
                  {visibleColumns.map((column) => (
                    <TableCell key={column.id} className="py-4">
                      {editingRowId === row.id ? (
                        <Input
                          value={editedRow?.[column.id] || ''}
                          onChange={(e) =>
                            setEditedRow({
                              ...editedRow!,
                              [column.id]: column.id === 'age' ? Number(e.target.value) : e.target.value,
                            })
                          }
                          type={column.id === 'age' ? 'number' : 'text'}
                          className="h-9 transition-smooth"
                        />
                      ) : (
                        <span className="text-sm">{row[column.id]}</span>
                      )}
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    {editingRowId === row.id ? (
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleSave}
                          className="h-8 w-8 p-0 text-primary hover:text-primary hover:bg-primary/10 transition-smooth"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCancel}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-accent transition-smooth"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-smooth">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(row)}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-smooth"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(row.id)}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-smooth"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedRows.length}
        onPageChange={(page) => dispatch(setCurrentPage(page))}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the row
              from the table.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="transition-smooth">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-smooth">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
