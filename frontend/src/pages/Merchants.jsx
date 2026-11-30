import { useState, useEffect } from 'react'
import {
  Box,
  Card,
  CardContent,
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
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon, Search as SearchIcon } from '@mui/icons-material'
import { merchantService } from '../services/merchantService'

export default function Merchants() {
  const [merchants, setMerchants] = useState([])
  const [filteredMerchants, setFilteredMerchants] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [dialog, setDialog] = useState({ open: false, mode: 'create', data: null })
  const [formData, setFormData] = useState({ merchant_name: '' })
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    fetchMerchants()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase()
      const filtered = merchants.filter((merchant) =>
        Object.values(merchant).some(
          (value) =>
            value && value.toString().toLowerCase().includes(lowerSearch)
        )
      )
      setFilteredMerchants(filtered)
    } else {
      setFilteredMerchants(merchants)
    }
  }, [searchTerm, merchants])

  const fetchMerchants = async () => {
    setLoading(true)
    try {
      const response = await merchantService.getAll()
      setMerchants(response.data)
      setFilteredMerchants(response.data)
    } catch (error) {
      console.error('Failed to fetch merchants:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setDialog({ open: true, mode: 'create', data: null })
    setFormData({ merchant_name: '' })
  }

  const handleEdit = (merchant) => {
    setDialog({ open: true, mode: 'edit', data: merchant })
    setFormData({ merchant_name: merchant.merchant_name })
  }

  const handleDelete = (id) => {
    setDeleteDialog({ open: true, id })
  }

  const handleSubmit = async () => {
    try {
      if (dialog.mode === 'create') {
        await merchantService.create(formData)
      } else {
        await merchantService.update(dialog.data.id, formData)
      }
      setDialog({ open: false, mode: 'create', data: null })
      fetchMerchants()
    } catch (error) {
      console.error('Failed to save merchant:', error)
    }
  }

  const confirmDelete = async () => {
    try {
      await merchantService.delete(deleteDialog.id)
      setDeleteDialog({ open: false, id: null })
      setSnackbar({ open: true, message: 'Merchant deleted successfully!', severity: 'success' })
      fetchMerchants()
    } catch (error) {
      console.error('Failed to delete merchant:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to delete merchant', severity: 'error' })
    }
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const paginatedMerchants = filteredMerchants.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Merchants</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          Add Merchant
        </Button>
      </Box>

      {/* Search Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Search merchants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} />,
            }}
            size="small"
          />
        </CardContent>
      </Card>

      <Card>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#8B4513' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 80 }}>ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 200 }}>Merchant Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 120 }}>Created At</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedMerchants.map((merchant) => (
                <TableRow key={merchant.id}>
                  <TableCell>{merchant.id}</TableCell>
                  <TableCell>{merchant.merchant_name}</TableCell>
                  <TableCell>
                    {merchant.is_active ? 'Active' : 'Inactive'}
                  </TableCell>
                  <TableCell>
                    {new Date(merchant.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleEdit(merchant)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(merchant.id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredMerchants.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>
      <Dialog open={dialog.open} onClose={() => setDialog({ open: false, mode: 'create', data: null })}>
        <DialogTitle>{dialog.mode === 'create' ? 'Add Merchant' : 'Edit Merchant'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Merchant Name"
            value={formData.merchant_name}
            onChange={(e) => setFormData({ merchant_name: e.target.value })}
            margin="normal"
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog({ open: false, mode: 'create', data: null })}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained">
            {dialog.mode === 'create' ? 'Create' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this merchant?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
