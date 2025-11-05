"use client";
import React, { useState, useMemo, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  TextField, IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Checkbox, FormControlLabel, Box, TablePagination, Chip, Switch, FormGroup,
  Alert, Snackbar, TableSortLabel, Typography, Tooltip, Menu, MenuItem, Card
} from '@mui/material';
import {
  Plus, Upload, Download, Settings, Trash2, Edit, Save, X,
  Moon, Sun, Search, Check, XCircle,
  ChartColumnBig
} from 'lucide-react';

// Initial sample data
const initialData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', age: 28, role: 'Developer', department: 'Engineering', location: 'New York' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 34, role: 'Designer', department: 'Design', location: 'San Francisco' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 45, role: 'Manager', department: 'Operations', location: 'Chicago' },
  { id: 4, name: 'Alice Williams', email: 'alice@example.com', age: 29, role: 'Developer', department: 'Engineering', location: 'Austin' },
  { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', age: 52, role: 'Director', department: 'Executive', location: 'Boston' },
  { id: 6, name: 'Diana Prince', email: 'diana@example.com', age: 31, role: 'Designer', department: 'Design', location: 'Seattle' },
  { id: 7, name: 'Edward Norton', email: 'edward@example.com', age: 38, role: 'Developer', department: 'Engineering', location: 'Portland' },
  { id: 8, name: 'Fiona Green', email: 'fiona@example.com', age: 27, role: 'Analyst', department: 'Analytics', location: 'Denver' },
  { id: 9, name: 'George Miller', email: 'george@example.com', age: 41, role: 'Manager', department: 'Sales', location: 'Miami' },
  { id: 10, name: 'Hannah Davis', email: 'hannah@example.com', age: 33, role: 'Developer', department: 'Engineering', location: 'Atlanta' },
  { id: 11, name: 'Ian Cooper', email: 'ian@example.com', age: 36, role: 'Designer', department: 'Design', location: 'Philadelphia' },
  { id: 12, name: 'Julia Roberts', email: 'julia@example.com', age: 29, role: 'Analyst', department: 'Analytics', location: 'Phoenix' },
];

const allColumns = [
  { id: 'name', label: 'Name', required: true },
  { id: 'email', label: 'Email', required: true },
  { id: 'age', label: 'Age', required: true },
  { id: 'role', label: 'Role', required: true },
  { id: 'department', label: 'Department', required: false },
  { id: 'location', label: 'Location', required: false },
];

function DataTableManager() {
  // State management
  const [data, setData] = useState(initialData);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [darkMode, setDarkMode] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(['name', 'email', 'age', 'role']);
  const [manageColumnsOpen, setManageColumnsOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [mounted, setMounted] = useState(false);

  // Load saved preferences only on client
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const savedColumns = localStorage.getItem('visibleColumns');
      const savedTheme = localStorage.getItem('darkMode');
      if (savedColumns) setVisibleColumns(JSON.parse(savedColumns));
      if (savedTheme) setDarkMode(savedTheme === 'true');
    }
  }, []);

  // Save preferences
  useEffect(() => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.setItem('visibleColumns', JSON.stringify(visibleColumns));
      localStorage.setItem('darkMode', darkMode.toString());
    }
  }, [visibleColumns, darkMode, mounted]);

  // Filtering and sorting
  const filteredData = useMemo(() => {
    return data.filter(row =>
      Object.values(row).some(val =>
        String(val).toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [data, searchQuery]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData].sort((a, b) => {
      const aVal = a[orderBy];
      const bVal = b[orderBy];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return order === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      if (aStr < bStr) return order === 'asc' ? -1 : 1;
      if (aStr > bStr) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredData, orderBy, order]);

  const paginatedData = useMemo(() => {
    return sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);

  // Handlers
  const handleSort = (columnId) => {
    const isAsc = orderBy === columnId && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(columnId);
  };

  const handleColumnToggle = (columnId) => {
    setVisibleColumns(prev =>
      prev.includes(columnId)
        ? prev.filter(id => id !== columnId)
        : [...prev, columnId]
    );
  };

  const handleEdit = (row) => {
    setEditingRow(row.id);
    setEditedData({ ...row });
  };

  const handleSave = () => {
    if (editedData.age && (isNaN(editedData.age) || editedData.age < 0)) {
      setSnackbar({ open: true, message: 'Age must be a valid positive number', severity: 'error' });
      return;
    }
    setData(prev => prev.map(row => row.id === editingRow ? editedData : row));
    setEditingRow(null);
    setSnackbar({ open: true, message: 'Changes saved successfully', severity: 'success' });
  };

  const handleDelete = (id) => {
    setData(prev => prev.filter(row => row.id !== id));
    setDeleteConfirm(null);
    setSnackbar({ open: true, message: 'Row deleted successfully', severity: 'success' });
  };

  const handleImportCSV = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        const imported = lines.slice(1).map((line, idx) => {
          const values = line.split(',').map(v => v.trim());
          const row = { id: Date.now() + idx };
          headers.forEach((header, i) => {
            row[header] = header === 'age' ? parseInt(values[i]) || 0 : values[i];
          });
          return row;
        });

        setData(prev => [...prev, ...imported]);
        setSnackbar({ open: true, message: `Imported ${imported.length} rows`, severity: 'success' });
      } catch (error) {
        setSnackbar({ open: true, message: 'Error parsing CSV file', severity: 'error' });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleExportCSV = () => {
    const headers = visibleColumns.map(col => 
      allColumns.find(c => c.id === col)?.label || col
    ).join(',');
    
    const rows = sortedData.map(row =>
      visibleColumns.map(col => row[col] || '').join(',')
    ).join('\n');
    
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `table-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'CSV exported successfully', severity: 'success' });
  };

  const theme = {
    bg: darkMode ? '#1a1a1a' : '#f5f5f5',
    paper: darkMode ? '#2d2d2d' : '#ffffff',
    text: darkMode ? '#ffffff' : '#000000',
    border: darkMode ? '#404040' : '#e0e0e0',
    hover: darkMode ? '#3a3a3a' : '#f0f0f0',
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: theme.bg, color: theme.text, p: 3 }}>
      <Card sx={{ bgcolor: theme.paper, p: 3, mb: 3, boxShadow: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: theme.text }}>
            <ChartColumnBig size={30}/> Data Table Manager
          </Typography>
          <IconButton onClick={() => setDarkMode(!darkMode)} sx={{ color: theme.text }}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </IconButton>
        </Box>

        {/* Toolbar */}
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
          <TextField
            size="small"
            placeholder="Search all fields..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <Search size={18} style={{ marginRight: 8, opacity: 0.7 }} />,
            }}
            sx={{ 
              flex: 1, 
              minWidth: 200,
              '& .MuiOutlinedInput-root': { 
                bgcolor: theme.hover,
                '& fieldset': { borderColor: theme.border },
                '&:hover fieldset': { borderColor: theme.border },
                '& input': { color: theme.text }
              }
            }}
          />
          
          <Button
            variant="outlined"
            startIcon={<Settings size={18} />}
            onClick={() => setManageColumnsOpen(true)}
            sx={{ color: theme.text, borderColor: theme.border }}
          >
            Manage Columns
          </Button>
          
          <input
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            id="csv-upload"
            onChange={handleImportCSV}
          />
          <label htmlFor="csv-upload">
            <Button 
              variant="outlined" 
              component="span" 
              startIcon={<Download size={18} />}
              sx={{ color: theme.text, borderColor: theme.border }}
            >
              Import CSV
            </Button>
          </label>
          
          <Button
            variant="outlined"
            startIcon={<Upload size={18} />}
            onClick={handleExportCSV}
            sx={{ color: theme.text, borderColor: theme.border }}
          >
            Export CSV
          </Button>
        </Box>

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Chip label={`${data.length} Total Rows`} color="primary" />
          <Chip label={`${filteredData.length} Filtered`} color="secondary" />
          <Chip label={`${visibleColumns.length} Visible Columns`} />
        </Box>

        {/* Table */}
        <TableContainer component={Paper} sx={{ bgcolor: theme.paper, border: `1px solid ${theme.border}` }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: theme.hover }}>
                {visibleColumns.map(colId => {
                  const col = allColumns.find(c => c.id === colId);
                  return (
                    <TableCell key={colId} sx={{ fontWeight: 600, color: theme.text }}>
                      <TableSortLabel
                        active={orderBy === colId}
                        direction={orderBy === colId ? order : 'asc'}
                        onClick={() => handleSort(colId)}
                        sx={{ 
                          color: theme.text,
                          '&:hover': { color: theme.text },
                          '&.Mui-active': { color: theme.text }
                        }}
                      >
                        {col?.label}
                      </TableSortLabel>
                    </TableCell>
                  );
                })}
                <TableCell sx={{ fontWeight: 600, color: theme.text }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map(row => (
                <TableRow 
                  key={row.id} 
                  sx={{ 
                    '&:hover': { bgcolor: theme.hover },
                    bgcolor: editingRow === row.id ? theme.hover : 'transparent'
                  }}
                >
                  {visibleColumns.map(colId => (
                    <TableCell key={colId} sx={{ color: theme.text }}>
                      {editingRow === row.id ? (
                        <TextField
                          size="small"
                          value={editedData[colId] || ''}
                          onChange={(e) => setEditedData({ ...editedData, [colId]: e.target.value })}
                          type={colId === 'age' ? 'number' : 'text'}
                          fullWidth
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              '& input': { color: theme.text },
                              '& fieldset': { borderColor: theme.border }
                            }
                          }}
                        />
                      ) : (
                        row[colId]
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    {editingRow === row.id ? (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton size="small" onClick={handleSave} sx={{ color: '#4caf50' }}>
                          <Check size={18} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setEditingRow(null)} sx={{ color: '#f44336' }}>
                          <X size={18} />
                        </IconButton>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Edit">
                          <IconButton size="small" onClick={() => handleEdit(row)} sx={{ color: theme.text }}>
                            <Edit size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => setDeleteConfirm(row.id)} sx={{ color: '#f44336' }}>
                            <Trash2 size={18} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={sortedData.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          sx={{ 
            color: theme.text,
            '& .MuiTablePagination-selectIcon': { color: theme.text },
            '& .MuiTablePagination-actions button': { color: theme.text }
          }}
        />
      </Card>

      {/* Manage Columns Dialog */}
      <Dialog 
        open={manageColumnsOpen} 
        onClose={() => setManageColumnsOpen(false)}
        PaperProps={{ sx: { bgcolor: theme.paper, minWidth: 400 } }}
      >
        <DialogTitle sx={{ color: theme.text }}>Manage Columns</DialogTitle>
        <DialogContent>
          <FormGroup>
            {allColumns.map(col => (
              <FormControlLabel
                key={col.id}
                control={
                  <Checkbox
                    checked={visibleColumns.includes(col.id)}
                    onChange={() => handleColumnToggle(col.id)}
                    disabled={col.required}
                  />
                }
                label={`${col.label} ${col.required ? '(Required)' : ''}`}
                sx={{ color: theme.text }}
              />
            ))}
          </FormGroup>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setManageColumnsOpen(false)} sx={{ color: theme.text }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog 
        open={!!deleteConfirm} 
        onClose={() => setDeleteConfirm(null)}
        PaperProps={{ sx: { bgcolor: theme.paper } }}
      >
        <DialogTitle sx={{ color: theme.text }}>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: theme.text }}>
            Are you sure you want to delete this row? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)} sx={{ color: theme.text }}>
            Cancel
          </Button>
          <Button onClick={() => handleDelete(deleteConfirm)} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default DataTableManager;