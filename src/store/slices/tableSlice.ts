import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
  order: number;
}

export interface TableRow {
  id: string;
  name: string;
  email: string;
  age: number;
  role: string;
  [key: string]: string | number;
}

interface TableState {
  rows: TableRow[];
  columns: ColumnConfig[];
  searchQuery: string;
  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  currentPage: number;
  rowsPerPage: number;
}

const defaultColumns: ColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true, order: 0 },
  { id: 'email', label: 'Email', visible: true, order: 1 },
  { id: 'age', label: 'Age', visible: true, order: 2 },
  { id: 'role', label: 'Role', visible: true, order: 3 },
];

const defaultRows: TableRow[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 28, role: 'Developer' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 32, role: 'Designer' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 45, role: 'Manager' },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', age: 26, role: 'Developer' },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', age: 35, role: 'Analyst' },
  { id: '6', name: 'Diana Prince', email: 'diana@example.com', age: 29, role: 'Developer' },
  { id: '7', name: 'Ethan Hunt', email: 'ethan@example.com', age: 41, role: 'Manager' },
  { id: '8', name: 'Fiona Green', email: 'fiona@example.com', age: 27, role: 'Designer' },
  { id: '9', name: 'George Miller', email: 'george@example.com', age: 38, role: 'Developer' },
  { id: '10', name: 'Helen Carter', email: 'helen@example.com', age: 33, role: 'Analyst' },
];

// Load from localStorage
const loadState = (): Partial<TableState> => {
  try {
    const savedColumns = localStorage.getItem('tableColumns');
    const savedRows = localStorage.getItem('tableRows');
    return {
      columns: savedColumns ? JSON.parse(savedColumns) : defaultColumns,
      rows: savedRows ? JSON.parse(savedRows) : defaultRows,
    };
  } catch (error) {
    return { columns: defaultColumns, rows: defaultRows };
  }
};

const initialState: TableState = {
  rows: defaultRows,
  columns: defaultColumns,
  searchQuery: '',
  sortColumn: '',
  sortDirection: 'asc',
  currentPage: 1,
  rowsPerPage: 10,
  ...loadState(),
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    // <--- THIS IS THE KEY ACTION FOR REPLACING DATA
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload;
      localStorage.setItem('tableRows', JSON.stringify(state.rows));
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload);
      localStorage.setItem('tableRows', JSON.stringify(state.rows));
    },
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex((row) => row.id === action.payload.id);
      if (index !== -1) {
        state.rows[index] = action.payload;
        localStorage.setItem('tableRows', JSON.stringify(state.rows));
      }
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter((row) => row.id !== action.payload);
      localStorage.setItem('tableRows', JSON.stringify(state.rows));
    },
    setColumns: (state, action: PayloadAction<ColumnConfig[]>) => {
      state.columns = action.payload;
      localStorage.setItem('tableColumns', JSON.stringify(state.columns));
    },
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find((col) => col.id === action.payload);
      if (column) {
        column.visible = !column.visible;
        localStorage.setItem('tableColumns', JSON.stringify(state.columns));
      }
    },
    addColumn: (state, action: PayloadAction<{ id: string; label: string }>) => {
      state.columns.push({
        id: action.payload.id,
        label: action.payload.label,
        visible: true,
        order: state.columns.length,
      });
      localStorage.setItem('tableColumns', JSON.stringify(state.columns));
    },
    reorderColumns: (state, action: PayloadAction<ColumnConfig[]>) => {
      state.columns = action.payload;
      localStorage.setItem('tableColumns', JSON.stringify(state.columns));
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setSorting: (state, action: PayloadAction<{ column: string; direction: 'asc' | 'desc' }>) => {
      state.sortColumn = action.payload.column;
      state.sortDirection = action.payload.direction;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 1;
    },
  },
});

export const {
  setRows,
  addRow,
  updateRow,
  deleteRow,
  setColumns,
  toggleColumnVisibility,
  addColumn,
  reorderColumns,
  setSearchQuery,
  setSorting,
  setCurrentPage,
  setRowsPerPage,
} = tableSlice.actions;

export default tableSlice.reducer;
