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
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  CircularProgress,
  IconButton,
} from '@mui/material'
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon, Save as SaveIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { samplingRecordNewService } from '../services/samplingRecordNewService'
import { samplingIndentService } from '../services/samplingIndentService'
import { merchantService } from '../services/merchantService'
import { buyerService } from '../services/buyerService'
import { useNavigate, useParams } from 'react-router-dom'

export default function SamplingRecordNewForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id

  const [headerData, setHeaderData] = useState({
    indent_id: '',
    record_date: new Date(),
    merchant_id: '',
    buyer_id: '',
    general_remarks: '',
    status: 'draft',
  })

  const [items, setItems] = useState([])
  const [indents, setIndents] = useState([])
  const [merchants, setMerchants] = useState([])
  const [buyers, setBuyers] = useState([])
  const [loading, setLoading] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [itemDialog, setItemDialog] = useState({ open: false, mode: 'create', index: null })
  const [itemFormData, setItemFormData] = useState({
    request_received: new Date(),
    merchant_id: '',
    buyer_id: '',
    sample_purpose: 'P.P.',
    style_number: '',
    order_number: '',
    product_number: '',
    season: '',
    material_details: '',
    division_description: '',
    sample_size: '',
    sample_quantity: '',
    sample_consumed: 0,
    completion_date: null,
    remarks: '',
    status: 'pending',
    tracking_notes: '',
  })

  useEffect(() => {
    fetchIndents()
    fetchMerchants()
    if (isEdit) {
      fetchRecord()
    }
  }, [id])

  useEffect(() => {
    if (itemFormData.merchant_id) {
      fetchBuyers(itemFormData.merchant_id)
    }
  }, [itemFormData.merchant_id])

  const fetchIndents = async () => {
    try {
      const response = await samplingIndentService.getAll({ skip: 0, limit: 100 })
      if (response.data && response.data.data) {
        setIndents(response.data.data.filter(i => i.status === 'approved' || i.status === 'submitted'))
      }
    } catch (error) {
      console.error('Failed to fetch indents:', error)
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

  const fetchBuyers = async (merchantId) => {
    try {
      const response = await buyerService.getByMerchant(merchantId)
      setBuyers(response.data)
    } catch (error) {
      console.error('Failed to fetch buyers:', error)
    }
  }

  const fetchRecord = async () => {
    setLoading(true)
    try {
      const response = await samplingRecordNewService.getById(id)
      const record = response.data
      setHeaderData({
        indent_id: record.indent_id,
        record_date: new Date(record.record_date),
        merchant_id: record.merchant_id,
        buyer_id: record.buyer_id,
        general_remarks: record.general_remarks || '',
        status: record.status,
      })
      setItems(record.items || [])
    } catch (error) {
      console.error('Failed to fetch record:', error)
      setSnackbar({ open: true, message: 'Failed to load record', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleIndentSelect = async (indentId) => {
    setHeaderData({ ...headerData, indent_id })
    if (!indentId) {
      setItems([])
      return
    }

    setLoading(true)
    try {
      const response = await samplingIndentService.getById(indentId)
      const indent = response.data
      
      // Load items from indent
      const loadedItems = indent.items.map(item => ({
        ...item,
        indent_item_id: item.id,
        sample_consumed: item.sample_consumed || 0,
        completion_date: item.completion_date || null,
        remarks: item.remarks || '',
        status: item.status,
        tracking_notes: '',
      }))
      
      setItems(loadedItems)
      
      // Set merchant and buyer from indent's first item
      if (indent.items.length > 0) {
        setHeaderData(prev => ({
          ...prev,
          merchant_id: indent.items[0].merchant_id,
          buyer_id: indent.items[0].buyer_id,
        }))
        if (indent.items[0].merchant_id) {
          fetchBuyers(indent.items[0].merchant_id)
        }
      }
    } catch (error) {
      console.error('Failed to load indent items:', error)
      setSnackbar({ open: true, message: 'Failed to load indent items', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleEditItem = (index) => {
    const item = items[index]
    setItemFormData({
      request_received: new Date(item.request_received),
      merchant_id: item.merchant_id,
      buyer_id: item.buyer_id,
      sample_purpose: item.sample_purpose,
      style_number: item.style_number,
      order_number: item.order_number || '',
      product_number: item.product_number || '',
      season: item.season || '',
      material_details: item.material_details || '',
      division_description: item.division_description || '',
      sample_size: item.sample_size || '',
      sample_quantity: item.sample_quantity || '',
      sample_consumed: item.sample_consumed || 0,
      completion_date: item.completion_date ? new Date(item.completion_date) : null,
      remarks: item.remarks || '',
      status: item.status,
      tracking_notes: item.tracking_notes || '',
    })
    if (item.merchant_id) {
      fetchBuyers(item.merchant_id)
    }
    setItemDialog({ open: true, mode: 'edit', index })
  }

  const handleSaveItem = () => {
    const updatedItem = {
      ...itemFormData,
      request_received: itemFormData.request_received.toISOString().split('T')[0],
      completion_date: itemFormData.completion_date ? itemFormData.completion_date.toISOString().split('T')[0] : null,
    }

    const newItems = [...items]
    newItems[itemDialog.index] = { ...updatedItem, serial_number: items[itemDialog.index].serial_number }
    setItems(newItems)

    setItemDialog({ open: false, mode: 'create', index: null })
  }

  const handleSave = async () => {
    if (items.length === 0) {
      setSnackbar({ open: true, message: 'Please select an indent with items or add items', severity: 'error' })
      return
    }

    if (!headerData.indent_id) {
      setSnackbar({ open: true, message: 'Please select a Sampling Indent', severity: 'error' })
      return
    }

    setLoading(true)
    try {
      const data = {
        indent_id: parseInt(headerData.indent_id),
        record_date: headerData.record_date.toISOString().split('T')[0],
        merchant_id: parseInt(headerData.merchant_id),
        buyer_id: parseInt(headerData.buyer_id),
        general_remarks: headerData.general_remarks || null,
        status: headerData.status,
        items: items.map(item => ({
          ...item,
          merchant_id: parseInt(item.merchant_id),
          buyer_id: parseInt(item.buyer_id),
          sample_quantity: item.sample_quantity ? parseInt(item.sample_quantity) : null,
          sample_consumed: parseInt(item.sample_consumed) || 0,
          indent_item_id: item.indent_item_id,
        })),
      }

      if (isEdit) {
        await samplingRecordNewService.update(id, data)
        setSnackbar({ open: true, message: 'Record updated successfully!', severity: 'success' })
      } else {
        await samplingRecordNewService.create(data)
        setSnackbar({ open: true, message: 'Record created successfully!', severity: 'success' })
        navigate('/sampling-records-new')
      }
    } catch (error) {
      console.error('Failed to save record:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to save record', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleItemChange = (field) => (event) => {
    setItemFormData({ ...itemFormData, [field]: event.target.value })
  }

  const handleItemDateChange = (field) => (date) => {
    setItemFormData({ ...itemFormData, [field]: date })
  }

  if (loading && isEdit) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', p: 3 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate('/sampling-records-new')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">
          {isEdit ? 'Edit Sampling Record' : 'New Sampling Record'}
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Record Header</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Select Sampling Indent</InputLabel>
                <Select
                  value={headerData.indent_id}
                  label="Select Sampling Indent"
                  onChange={(e) => handleIndentSelect(e.target.value)}
                  disabled={isEdit}
                >
                  {indents.map((indent) => (
                    <MenuItem key={indent.id} value={indent.id}>
                      {indent.indent_number} - {indent.indent_date} ({indent.item_count} items)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Record Date"
                  value={headerData.record_date}
                  onChange={(date) => setHeaderData({ ...headerData, record_date: date })}
                  renderInput={(params) => <TextField {...params} fullWidth required size="small" />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Merchant</InputLabel>
                <Select
                  value={headerData.merchant_id}
                  label="Merchant"
                  onChange={(e) => setHeaderData({ ...headerData, merchant_id: e.target.value })}
                  disabled={isEdit}
                >
                  {merchants.map((merchant) => (
                    <MenuItem key={merchant.id} value={merchant.id}>
                      {merchant.merchant_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Buyer</InputLabel>
                <Select
                  value={headerData.buyer_id}
                  label="Buyer"
                  onChange={(e) => setHeaderData({ ...headerData, buyer_id: e.target.value })}
                  disabled={isEdit}
                >
                  {buyers.map((buyer) => (
                    <MenuItem key={buyer.id} value={buyer.id}>
                      {buyer.buyer_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={headerData.status}
                  label="Status"
                  onChange={(e) => setHeaderData({ ...headerData, status: e.target.value })}
                >
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="submitted">Submitted</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="General Remarks"
                multiline
                rows={3}
                value={headerData.general_remarks}
                onChange={(e) => setHeaderData({ ...headerData, general_remarks: e.target.value })}
                size="small"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Record Items (Loaded from Indent)</Typography>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#8B4513' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Serial No.</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Request Received</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Merchant</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Buyer</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sample Purpose</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Style Number</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Order Number</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Product Number</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Season</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sample Size</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sample Quantity</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Sample Consumed</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Completion Date</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Material/Mock-up/Details</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Division/Description</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Remarks</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.serial_number}</TableCell>
                    <TableCell>{item.request_received}</TableCell>
                    <TableCell>{merchants.find(m => m.id === item.merchant_id)?.merchant_name || '-'}</TableCell>
                    <TableCell>{buyers.find(b => b.id === item.buyer_id)?.buyer_name || '-'}</TableCell>
                    <TableCell>{item.sample_purpose}</TableCell>
                    <TableCell>{item.style_number}</TableCell>
                    <TableCell>{item.order_number || '-'}</TableCell>
                    <TableCell>{item.product_number || '-'}</TableCell>
                    <TableCell>{item.season || '-'}</TableCell>
                    <TableCell>{item.sample_size || '-'}</TableCell>
                    <TableCell>{item.sample_quantity || '-'}</TableCell>
                    <TableCell>{item.sample_consumed || '-'}</TableCell>
                    <TableCell>{item.completion_date || '-'}</TableCell>
                    <TableCell>{item.material_details || '-'}</TableCell>
                    <TableCell>{item.division_description || '-'}</TableCell>
                    <TableCell>{item.remarks || '-'}</TableCell>
                    <TableCell>{item.status.toUpperCase()}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEditItem(index)} size="small">
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {items.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={18} align="center">
                      Select a Sampling Indent to load items automatically
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Save Record'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={itemDialog.open} onClose={() => setItemDialog({ open: false, mode: 'create', index: null })} maxWidth="md" fullWidth>
        <DialogTitle>Edit Item</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Sample Consumed"
                  type="number"
                  value={itemFormData.sample_consumed}
                  onChange={handleItemChange('sample_consumed')}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Completion Date"
                    value={itemFormData.completion_date}
                    onChange={handleItemDateChange('completion_date')}
                    renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Remarks"
                  multiline
                  rows={2}
                  value={itemFormData.remarks}
                  onChange={handleItemChange('remarks')}
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Tracking Notes"
                  multiline
                  rows={2}
                  value={itemFormData.tracking_notes}
                  onChange={handleItemChange('tracking_notes')}
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={itemFormData.status}
                    label="Status"
                    onChange={handleItemChange('status')}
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setItemDialog({ open: false, mode: 'create', index: null })}>
            Cancel
          </Button>
          <Button onClick={handleSaveItem} variant="contained">
            Update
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
