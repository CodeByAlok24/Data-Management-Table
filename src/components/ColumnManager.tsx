import { useState } from 'react';
import { Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleColumnVisibility, addColumn } from '@/store/slices/tableSlice';
import { Plus, GripVertical } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { reorderColumns } from '@/store/slices/tableSlice';

interface ColumnManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ColumnManager = ({ open, onOpenChange }: ColumnManagerProps) => {
  const dispatch = useAppDispatch();
  const columns = useAppSelector((state) => state.table.columns);
  const [newColumnId, setNewColumnId] = useState('');
  const [newColumnLabel, setNewColumnLabel] = useState('');

  const handleAddColumn = () => {
    if (newColumnId && newColumnLabel) {
      const columnId = newColumnId.toLowerCase().replace(/\s+/g, '_');
      dispatch(addColumn({ id: columnId, label: newColumnLabel }));
      setNewColumnId('');
      setNewColumnLabel('');
    }
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(columns);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const reorderedColumns = items.map((col, index) => ({
      ...col,
      order: index,
    }));

    dispatch(reorderColumns(reorderedColumns));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Manage Columns</DialogTitle>
          <DialogDescription>
            Show or hide columns, and add new custom fields to your table.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Column Visibility</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Drag to reorder, check to show/hide
            </p>
            
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="columns">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-2"
                  >
                    {columns.map((column, index) => (
                      <Draggable
                        key={String(column.id)} 
                        draggableId={String(column.id)} 
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center space-x-3 p-3 rounded-md border bg-card ${
                              snapshot.isDragging ? 'shadow-lg' : ''
                            }`}
                          >
                            <div
                              {...provided.dragHandleProps}
                              className="cursor-grab active:cursor-grabbing"
                            >
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                            </div>
                            
                            <Checkbox
                              id={String(column.id)}
                              checked={column.visible}
                              onCheckedChange={() =>
                                dispatch(toggleColumnVisibility(column.id))
                              }
                            />
                            
                            <Label
                              htmlFor={String(column.id)}
                              className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {column.label}
                            </Label>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <Label className="text-sm font-semibold">Add New Column</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Column label (e.g., Department)"
                  value={newColumnLabel}
                  onChange={(e) => {
                    setNewColumnLabel(e.target.value);
                    setNewColumnId(e.target.value.toLowerCase().replace(/\s+/g, '_'));
                  }}
                />
              </div>
              <Button
                onClick={handleAddColumn}
                disabled={!newColumnLabel}
                size="sm"
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

