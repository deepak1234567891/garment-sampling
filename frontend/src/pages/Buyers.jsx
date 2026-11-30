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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon, Search as SearchIcon } from '@mui/icons-material'
import { buyerService } from '../services/buyerService'
import { merchantService } from '../services/merchantService'

export default function Buyers() {
  const [buyers, setBuyers] = useState([])
  const [filteredBuyers, setFilteredBuyers] = useState([])
  const [merchants, setMerchants] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [dialog, setDialog] = useState({ open: false, mode: 'create', data: null })
  const [formData, setFormData] = useState({ buyer_name: '', merchant_id: '' })
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    fetchBuyers()
    fetchMerchants()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase()
      const filtered = buyers.filter((buyer) =>
        Object.values(buyer).some(
          (value) =>
            value && value.toString().toLowerCase().includes(lowerSearch)
        )
      )
      setFilteredBuyers(filtered)
    } else {
      setFilteredBuyers(buyers)
    }
  }, [searchTerm, buyers])

  const fetchBuyers = async () => {
    setLoading(true)
    try {
      const response = await buyerService.getAll()
      setBuyers(response.data)
      setFilteredBuyers(response.data)
    } catch (error) {
      console.error('Failed to fetch buyers:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMerchants = async () => {
    try {
      const response = await merchantService.getAll()
      setMerchants(response.data)
    } catch (error) {
      console.error('Failed to fetch merchants:', error)
    }
  }

  const handleCreate = () => {
    setDialog({ open: true, mode: 'create', data: null })
    setFormData({ buyer_name: '', merchant_id: '' })
  }

  const handleEdit = (buyer) => {
    setDialog({ open: true, mode: 'edit', data: buyer })
    setFormData({ buyer_name: buyer.buyer_name, merchant_id: buyer.merchant_id })
  }

  const handleDelete = (id) => {
    setDeleteDialog({ open: true, id })
  }

  const handleSubmit = async () => {
    try {
      if (dialog.mode === 'create') {
        await buyerService.create(formData)
      } else {
        await buyerService.update(dialog.data.id, formData)
      }
      setDialog({ open: false, mode: 'create', data: null })
      fetchBuyers()
    } catch (error) {
      console.error('Failed to save buyer:', error)
    }
  }

  const confirmDelete = async () => {
    try {
      await buyerService.delete(deleteDialog.id)
      setDeleteDialog({ open: false, id: null })
      setSnackbar({ open: true, message: 'Buyer deleted successfully!', severity: 'success' })
      fetchBuyers()
    } catch (error) {
      console.error('Failed to delete buyer:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to delete buyer', severity: 'error' })
    }
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const paginatedBuyers = filteredBuyers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Buyers</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          Add Buyer
        </Button>
      </Box>

      {/* Search Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Search buyers..."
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
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 200 }}>Buyer Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 200 }}>Merchant</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 120 }}>Created At</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 100 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedBuyers.map((buyer) => (
                <TableRow key={buyer.id}>
                  <TableCell>{buyer.id}</TableCell>
                  <TableCell>{buyer.buyer_name}</TableCell>
                  <TableCell>
                    {merchants.find((m) => m.id === buyer.merchant_id)?.merchant_name || '-'}
                  </TableCell>
                  <TableCell>{buyer.is_active ? 'Active' : 'Inactive'}</TableCell>
                  <TableCell>{new Date(buyer.created_at).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleEdit(buyer)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(buyer.id)} color="error">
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
          count={filteredBuyers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>
      <Dialog open={dialog.open} onClose={() => setDialog({ open: false, mode: 'create', data: null })}>
        <DialogTitle>{dialog.mode === 'create' ? 'Add Buyer' : 'Edit Buyer'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Buyer Name"
            value={formData.buyer_name}
            onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
            margin="normal"
            required
          />
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Merchant</InputLabel>
            <Select
              value={formData.merchant_id}
              onChange={(e) => setFormData({ ...formData, merchant_id: e.target.value })}
              label="Merchant"
            >
              {merchants.map((merchant) => (
                <MenuItem key={merchant.id} value={merchant.id}>
                  {merchant.merchant_name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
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
        <DialogContent>Are you sure you want to delete this buyer?</DialogContent>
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
