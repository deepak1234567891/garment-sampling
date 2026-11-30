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
import { samplingIndentService } from '../services/samplingIndentService'
import { useNavigate } from 'react-router-dom'

export default function SamplingIndentList() {
  const navigate = useNavigate()
  const [indents, setIndents] = useState([])
  const [filteredIndents, setFilteredIndents] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(25)
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null })
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    fetchIndents()
  }, [])

  useEffect(() => {
    filterIndents()
  }, [indents, searchTerm])

  const fetchIndents = async () => {
    setLoading(true)
    try {
      const response = await samplingIndentService.getAll({ skip: 0, limit: 100 })
      if (response.data && response.data.data) {
        setIndents(response.data.data)
      } else if (response.data && Array.isArray(response.data)) {
        setIndents(response.data)
      } else {
        setIndents([])
      }
    } catch (error) {
      console.error('Failed to fetch indents:', error)
      setSnackbar({ open: true, message: 'Failed to load indents', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const filterIndents = () => {
    if (!searchTerm) {
      setFilteredIndents(indents)
      return
    }
    const lowerSearch = searchTerm.toLowerCase()
    const filtered = indents.filter((indent) =>
      indent.indent_number.toLowerCase().includes(lowerSearch) ||
      (indent.creator_name && indent.creator_name.toLowerCase().includes(lowerSearch))
    )
    setFilteredIndents(filtered)
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleCreate = () => {
    navigate('/sampling-indents/new')
  }

  const handleView = (id) => {
    navigate(`/sampling-indents/${id}`)
  }

  const handleEdit = (id) => {
    navigate(`/sampling-indents/${id}/edit`)
  }

  const handleDelete = (id) => {
    setDeleteDialog({ open: true, id })
  }

  const confirmDelete = async () => {
    try {
      await samplingIndentService.delete(deleteDialog.id)
      setDeleteDialog({ open: false, id: null })
      setSnackbar({ open: true, message: 'Indent deleted successfully!', severity: 'success' })
      fetchIndents()
    } catch (error) {
      console.error('Failed to delete indent:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to delete indent', severity: 'error' })
    }
  }

  const paginatedIndents = filteredIndents.slice(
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
        <Typography variant="h4">Sampling Indents</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          New Indent
        </Button>
      </Box>

      <Card>
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder="Search by Indent Number or Created By..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
          />
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#8B4513' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Indent Number</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Indent Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Created By</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Items</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Remarks</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedIndents.map((indent) => (
                <TableRow key={indent.id}>
                  <TableCell>{indent.indent_number}</TableCell>
                  <TableCell>{indent.indent_date}</TableCell>
                  <TableCell>{indent.creator_name || '-'}</TableCell>
                  <TableCell>{indent.item_count || 0}</TableCell>
                  <TableCell>{indent.status.toUpperCase()}</TableCell>
                  <TableCell>{indent.general_remarks || '-'}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleView(indent.id)} size="small">
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton onClick={() => handleEdit(indent.id)} size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(indent.id)} size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedIndents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No indents found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[25, 50, 100]}
          component="div"
          count={filteredIndents.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this sampling indent?</DialogContent>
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
