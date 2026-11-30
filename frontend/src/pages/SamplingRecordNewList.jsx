import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
} from '@mui/material'
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as VisibilityIcon } from '@mui/icons-material'
import { samplingRecordNewService } from '../services/samplingRecordNewService'
import { useNavigate } from 'react-router-dom'

export default function SamplingRecordNewList() {
  const navigate = useNavigate()
  const [records, setRecords] = useState([])
  const [filteredRecords, setFilteredRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    fetchRecords()
  }, [])

  useEffect(() => {
    filterRecords()
  }, [records, searchTerm])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const response = await samplingRecordNewService.getAll({ skip: 0, limit: 100 })
      if (response.data && response.data.data) {
        setRecords(response.data.data)
      } else if (response.data && Array.isArray(response.data)) {
        setRecords(response.data)
      } else {
        setRecords([])
      }
    } catch (error) {
      console.error('Failed to fetch records:', error)
      setSnackbar({ open: true, message: 'Failed to load records', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const filterRecords = () => {
    if (!searchTerm) {
      setFilteredRecords(records)
      return
    }
    const lowerSearch = searchTerm.toLowerCase()
    const filtered = records.filter((record) =>
      record.record_number.toLowerCase().includes(lowerSearch) ||
      (record.indent_number && record.indent_number.toLowerCase().includes(lowerSearch)) ||
      (record.merchant_name && record.merchant_name.toLowerCase().includes(lowerSearch)) ||
      (record.buyer_name && record.buyer_name.toLowerCase().includes(lowerSearch))
    )
    setFilteredRecords(filtered)
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleCreate = () => {
    navigate('/sampling-records-new/new')
  }

  const handleView = (id) => {
    navigate(`/sampling-records-new/${id}`)
  }

  const handleEdit = (id) => {
    navigate(`/sampling-records-new/${id}/edit`)
  }

  const handleDelete = (id) => {
    setDeleteDialog({ open: true, id })
  }

  const confirmDelete = async () => {
    try {
      await samplingRecordNewService.delete(deleteDialog.id)
      setDeleteDialog({ open: false, id: null })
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

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Sampling Records</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          New Record
        </Button>
      </Box>

      <Card>
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Search by Record Number, Indent Number, Merchant, or Buyer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
          />
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#8B4513' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Record Number</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Indent Number</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Record Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Merchant</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Buyer</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Items</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Remarks</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{record.record_number}</TableCell>
                  <TableCell>{record.indent_number || '-'}</TableCell>
                  <TableCell>{record.record_date}</TableCell>
                  <TableCell>{record.merchant_name || '-'}</TableCell>
                  <TableCell>{record.buyer_name || '-'}</TableCell>
                  <TableCell>{record.item_count || 0}</TableCell>
                  <TableCell>{record.status.toUpperCase()}</TableCell>
                  <TableCell>{record.general_remarks || '-'}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleView(record.id)} size="small">
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton onClick={() => handleEdit(record.id)} size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(record.id)} size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedRecords.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    No records found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[25, 50, 100]}
          component="div"
          count={filteredRecords.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this sampling record?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  )
}
