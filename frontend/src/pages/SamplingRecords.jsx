import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  Snackbar,
  Alert,
  CircularProgress,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { Visibility as VisibilityIcon, Edit as EditIcon, Search as SearchIcon, Refresh as RefreshIcon, Delete as DeleteIcon } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { samplingService } from '../services/samplingService'
import { merchantService } from '../services/merchantService'
import { buyerService } from '../services/buyerService'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default function SamplingRecords() {
  const [records, setRecords] = useState([])
  const [filteredRecords, setFilteredRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [viewDialog, setViewDialog] = useState({ open: false, record: null })
  const [editDialog, setEditDialog] = useState({ open: false, record: null })
  const [deleteDialog, setDeleteDialog] = useState({ open: false, record: null })
  const [editFormData, setEditFormData] = useState({
    sample_consumed: 0,
    completion_date: null,
    remarks: '',
    status: 'pending',
  })

  useEffect(() => {
    fetchRecords()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase()
      const filtered = records.filter((record) =>
        Object.values(record).some(
          (value) =>
            value && value.toString().toLowerCase().includes(lowerSearch)
        )
      )
      setFilteredRecords(filtered)
    } else {
      setFilteredRecords(records)
    }
  }, [searchTerm, records])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const response = await samplingService.getAll({ limit: 100 })
      if (response.data && response.data.data) {
        setRecords(response.data.data)
        setFilteredRecords(response.data.data)
      } else if (response.data && Array.isArray(response.data)) {
        setRecords(response.data)
        setFilteredRecords(response.data)
      } else {
        setRecords([])
        setFilteredRecords([])
      }
    } catch (error) {
      console.error('Failed to fetch records:', error)
      setSnackbar({ open: true, message: 'Failed to load records', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const exportToExcel = () => {
    const dataToExport = filteredRecords.map((record, index) => ({
      'Serial No.': String(record.serial_number).padStart(4, '0'),
      'Request Date': record.request_received,
      'Merchant': record.merchant_name || '-',
      'Buyer': record.buyer_name || '-',
      'Purpose': record.sample_purpose,
      'Style': record.style_number,
      'Order No.': record.order_number || '-',
      'Product No.': record.product_number || '-',
      'Season': record.season || '-',
      'Size': record.sample_size || '-',
      'Qty': record.sample_quantity || '-',
      'Consumed': record.sample_consumed || '-',
      'Completion': record.completion_date || '-',
      'Material/Mock-up/Details': record.material_details || '-',
      'Division/Description': record.division_description || '-',
      'Remarks': record.remarks || '-',
      'Status': record.status.toUpperCase(),
    }))

    const ws = XLSX.utils.json_to_sheet(dataToExport)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Sampling Records')
    XLSX.writeFile(wb, 'sampling_records.xlsx')
    setSnackbar({ open: true, message: 'Excel exported successfully!', severity: 'success' })
  }

  const exportToPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4')
    doc.setFontSize(16)
    doc.text('Sampling Records', 14, 15)
    doc.setFontSize(10)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 22)

    const tableData = filteredRecords.map((record, index) => [
      String(record.serial_number).padStart(4, '0'),
      record.request_received,
      record.merchant_name || '-',
      record.buyer_name || '-',
      record.sample_purpose,
      record.style_number,
      record.order_number || '-',
      record.product_number || '-',
      record.season || '-',
      record.sample_size || '-',
      record.sample_quantity || '-',
      record.sample_consumed || '-',
      record.completion_date || '-',
      record.material_details || '-',
      record.division_description || '-',
      record.remarks || '-',
      record.status.toUpperCase(),
    ])

    doc.autoTable({
      head: [['Serial No.', 'Request Date', 'Merchant', 'Buyer', 'Purpose', 'Style', 'Order No.', 'Product No.', 'Season', 'Size', 'Qty', 'Consumed', 'Completion', 'Material/Mock-up/Details', 'Division/Description', 'Remarks', 'Status']],
      body: tableData,
      startY: 28,
      styles: { fontSize: 7 },
      headStyles: { fillColor: [139, 69, 19] },
    })

    doc.save('sampling_records.pdf')
    setSnackbar({ open: true, message: 'PDF exported successfully!', severity: 'success' })
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success'
      case 'in_progress': return 'info'
      case 'pending': return 'warning'
      case 'on_hold': return 'default'
      case 'overdue': return 'error'
      default: return 'default'
    }
  }

  const handleView = (record) => {
    setViewDialog({ open: true, record })
  }

  const handleEdit = (record) => {
    setEditFormData({
      sample_consumed: record.sample_consumed || 0,
      completion_date: record.completion_date ? new Date(record.completion_date) : null,
      remarks: record.remarks || '',
      status: record.status || 'pending',
    })
    setEditDialog({ open: true, record })
  }

  const handleEditSave = async () => {
    try {
      const data = {
        sample_consumed: parseInt(editFormData.sample_consumed) || 0,
        completion_date: editFormData.completion_date ? editFormData.completion_date.toISOString().split('T')[0] : null,
        remarks: editFormData.remarks || null,
        status: editFormData.status,
      }
      await samplingService.update(editDialog.record.id, data)
      setEditDialog({ open: false, record: null })
      setSnackbar({ open: true, message: 'Record updated successfully!', severity: 'success' })
      fetchRecords()
    } catch (error) {
      console.error('Failed to update record:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to update record', severity: 'error' })
    }
  }

  const handleEditChange = (field) => (event) => {
    setEditFormData({ ...editFormData, [field]: event.target.value })
  }

  const handleEditDateChange = (date) => {
    setEditFormData({ ...editFormData, completion_date: date })
  }

  const handleDelete = (record) => {
    setDeleteDialog({ open: true, record })
  }

  const confirmDelete = async () => {
    try {
      await samplingService.delete(deleteDialog.record.id)
      setDeleteDialog({ open: false, record: null })
      setSnackbar({ open: true, message: 'Record deleted successfully!', severity: 'success' })
      fetchRecords()
    } catch (error) {
      console.error('Failed to delete record:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to delete record', severity: 'error' })
    }
  }

  const paginatedRecords = filteredRecords.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Sampling Records</Typography>

      {/* Search Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Search records by style number, merchant, buyer, order number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} />,
            }}
            size="small"
          />
        </CardContent>
      </Card>

      {/* Export Buttons */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button variant="outlined" onClick={exportToExcel}>
          Export Excel
        </Button>
        <Button variant="outlined" onClick={exportToPDF}>
          Export PDF
        </Button>
      </Box>

      {/* Data Table */}
      <Card>
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#8B4513' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 80 }}>Serial No.</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Request Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 150 }}>Merchant</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 150 }}>Buyer</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 80 }}>Purpose</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Style</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Order No.</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Product No.</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 80 }}>Season</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 80 }}>Size</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 60 }}>Qty</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 60 }}>Consumed</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Completion</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 150 }}>Material/Mock-up/Details</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 150 }}>Division/Description</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 150 }}>Remarks</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRecords.map((record) => (
                <TableRow key={record.id} hover>
                  <TableCell>{String(record.serial_number).padStart(4, '0')}</TableCell>
                  <TableCell>{record.request_received}</TableCell>
                  <TableCell>{record.merchant_name || '-'}</TableCell>
                  <TableCell>{record.buyer_name || '-'}</TableCell>
                  <TableCell>{record.sample_purpose}</TableCell>
                  <TableCell>{record.style_number}</TableCell>
                  <TableCell>{record.order_number || '-'}</TableCell>
                  <TableCell>{record.product_number || '-'}</TableCell>
                  <TableCell>{record.season || '-'}</TableCell>
                  <TableCell>{record.sample_size || '-'}</TableCell>
                  <TableCell>{record.sample_quantity || '-'}</TableCell>
                  <TableCell>{record.sample_consumed || '-'}</TableCell>
                  <TableCell>{record.completion_date || '-'}</TableCell>
                  <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{record.material_details || '-'}</TableCell>
                  <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{record.division_description || '-'}</TableCell>
                  <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{record.remarks || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={record.status?.toUpperCase() || 'PENDING'}
                      size="small"
                      color={getStatusColor(record.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" title="View" onClick={() => handleView(record)}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" title="Edit" onClick={() => handleEdit(record)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" title="Delete" onClick={() => handleDelete(record)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedRecords.length === 0 && (
                <TableRow>
                  <TableCell colSpan={18} align="center" sx={{ py: 4 }}>
                    {loading ? <CircularProgress /> : 'No records found'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={filteredRecords.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>

      {/* View Dialog */}
      <Dialog open={viewDialog.open} onClose={() => setViewDialog({ open: false, record: null })} maxWidth="md" fullWidth>
        <DialogTitle>Sampling Record Details</DialogTitle>
        <DialogContent>
          {viewDialog.record && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Serial No.</Typography>
                <Typography variant="body1">{String(viewDialog.record.serial_number).padStart(4, '0')}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Request Received</Typography>
                <Typography variant="body1">{viewDialog.record.request_received}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Merchant</Typography>
                <Typography variant="body1">{viewDialog.record.merchant_name || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Buyer</Typography>
                <Typography variant="body1">{viewDialog.record.buyer_name || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Sample Purpose</Typography>
                <Typography variant="body1">{viewDialog.record.sample_purpose}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Style Number</Typography>
                <Typography variant="body1">{viewDialog.record.style_number}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Order Number</Typography>
                <Typography variant="body1">{viewDialog.record.order_number || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Product Number</Typography>
                <Typography variant="body1">{viewDialog.record.product_number || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Season</Typography>
                <Typography variant="body1">{viewDialog.record.season || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Sample Size</Typography>
                <Typography variant="body1">{viewDialog.record.sample_size || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Sample Quantity</Typography>
                <Typography variant="body1">{viewDialog.record.sample_quantity || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Sample Consumed</Typography>
                <Typography variant="body1">{viewDialog.record.sample_consumed || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Completion Date</Typography>
                <Typography variant="body1">{viewDialog.record.completion_date || '-'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Material/Mock-up/Details</Typography>
                <Typography variant="body1">{viewDialog.record.material_details || '-'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Division/Description</Typography>
                <Typography variant="body1">{viewDialog.record.division_description || '-'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">Remarks</Typography>
                <Typography variant="body1">{viewDialog.record.remarks || '-'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                <Chip 
                  label={viewDialog.record.status?.toUpperCase() || 'PENDING'} 
                  size="small" 
                  color={getStatusColor(viewDialog.record.status)}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog({ open: false, record: null })}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onClose={() => setEditDialog({ open: false, record: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Sampling Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Sample Consumed"
                type="number"
                value={editFormData.sample_consumed}
                onChange={handleEditChange('sample_consumed')}
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Completion Date"
                  value={editFormData.completion_date}
                  onChange={handleEditDateChange}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarks"
                multiline
                rows={3}
                value={editFormData.remarks}
                onChange={handleEditChange('remarks')}
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={editFormData.status}
                  label="Status"
                  onChange={handleEditChange('status')}
                >
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="on_hold">On Hold</MenuItem>
                  <MenuItem value="overdue">Overdue</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog({ open: false, record: null })}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, record: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this sampling record? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, record: null })}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
