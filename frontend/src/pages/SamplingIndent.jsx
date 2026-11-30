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
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material'
import { Refresh as RefreshIcon, Save as SaveIcon } from '@mui/icons-material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { samplingService } from '../services/samplingService'
import { merchantService } from '../services/merchantService'
import { buyerService } from '../services/buyerService'

export default function SamplingIndent() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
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
  })
  const [merchants, setMerchants] = useState([])
  const [buyers, setBuyers] = useState([])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [resetDialog, setResetDialog] = useState({ open: false })

  useEffect(() => {
    fetchMerchants()
  }, [])

  useEffect(() => {
    if (formData.merchant_id) {
      fetchBuyers(formData.merchant_id)
    }
  }, [formData.merchant_id])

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

  const handleChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value })
  }

  const handleDateChange = (field) => (date) => {
    setFormData({ ...formData, [field]: date })
  }

  const validateForm = () => {
    if (!formData.merchant_id) {
      setSnackbar({ open: true, message: 'Please select a Merchant', severity: 'error' })
      return false
    }
    if (!formData.buyer_id) {
      setSnackbar({ open: true, message: 'Please select a Buyer', severity: 'error' })
      return false
    }
    if (!formData.sample_purpose) {
      setSnackbar({ open: true, message: 'Please select a Sample Purpose', severity: 'error' })
      return false
    }
    if (!formData.style_number.trim()) {
      setSnackbar({ open: true, message: 'Please enter Style Number', severity: 'error' })
      return false
    }
    return true
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setLoading(true)
    try {
      const data = {
        request_received: formData.request_received.toISOString().split('T')[0],
        merchant_id: parseInt(formData.merchant_id),
        buyer_id: parseInt(formData.buyer_id),
        sample_purpose: formData.sample_purpose,
        style_number: formData.style_number,
        order_number: formData.order_number || null,
        product_number: formData.product_number || null,
        season: formData.season || null,
        material_details: formData.material_details || null,
        division_description: formData.division_description || null,
        sample_size: formData.sample_size || null,
        sample_quantity: formData.sample_quantity ? parseInt(formData.sample_quantity) : null,
        sample_consumed: parseInt(formData.sample_consumed) || 0,
        completion_date: formData.completion_date ? formData.completion_date.toISOString().split('T')[0] : null,
        remarks: formData.remarks || null,
        status: formData.status,
      }
      
      await samplingService.create(data)
      setSnackbar({ open: true, message: 'Sampling Indent saved successfully!', severity: 'success' })
      resetForm()
    } catch (error) {
      console.error('Error saving record:', error)
      setSnackbar({ open: true, message: error.response?.data?.detail || 'Failed to save record', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    // Check if form has data
    const hasData = 
      formData.merchant_id || 
      formData.buyer_id || 
      formData.style_number.trim() || 
      formData.order_number.trim() ||
      formData.material_details.trim() ||
      formData.division_description.trim() ||
      formData.remarks.trim()
    
    if (hasData) {
      setResetDialog({ open: true })
    } else {
      resetForm()
    }
  }

  const confirmReset = () => {
    resetForm()
    setResetDialog({ open: false })
  }

  const resetForm = () => {
    setFormData({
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
    })
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh', p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Sampling Indent Entry</Typography>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Row 1: Request Received, Merchant */}
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Request Received"
                  value={formData.request_received}
                  onChange={handleDateChange('request_received')}
                  renderInput={(params) => <TextField {...params} fullWidth required size="small" />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required size="small">
                <InputLabel>Merchant</InputLabel>
                <Select
                  value={formData.merchant_id}
                  onChange={handleChange('merchant_id')}
                  label="Merchant"
                >
                  {merchants.map((merchant) => (
                    <MenuItem key={merchant.id} value={merchant.id}>
                      {merchant.merchant_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Row 2: Buyer, Sample Purpose */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required size="small" disabled={!formData.merchant_id}>
                <InputLabel>Buyer</InputLabel>
                <Select
                  value={formData.buyer_id}
                  onChange={handleChange('buyer_id')}
                  label="Buyer"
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
              <FormControl fullWidth required size="small">
                <InputLabel>Sample Purpose</InputLabel>
                <Select
                  value={formData.sample_purpose}
                  onChange={handleChange('sample_purpose')}
                  label="Sample Purpose"
                >
                  <MenuItem value="P.P.">P.P.</MenuItem>
                  <MenuItem value="Proto Sample">Proto Sample</MenuItem>
                  <MenuItem value="Fit Sample">Fit Sample</MenuItem>
                  <MenuItem value="Size Set">Size Set</MenuItem>
                  <MenuItem value="Salesman Sample">Salesman Sample</MenuItem>
                  <MenuItem value="Photo Sample">Photo Sample</MenuItem>
                  <MenuItem value="TOP Sample">TOP Sample</MenuItem>
                  <MenuItem value="Production Sample">Production Sample</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Row 3: Style Number, Order Number, Product Number */}
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Style Number"
                value={formData.style_number}
                onChange={handleChange('style_number')}
                required
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Order Number"
                value={formData.order_number}
                onChange={handleChange('order_number')}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Product Number"
                value={formData.product_number}
                onChange={handleChange('product_number')}
                size="small"
              />
            </Grid>

            {/* Row 4: Season, Sample Size */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Season"
                value={formData.season}
                onChange={handleChange('season')}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Sample Size"
                value={formData.sample_size}
                onChange={handleChange('sample_size')}
                size="small"
              />
            </Grid>

            {/* Row 5: Sample Quantity, Sample Consumed, Completion Date */}
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Sample Quantity"
                type="number"
                value={formData.sample_quantity}
                onChange={handleChange('sample_quantity')}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Sample Consumed"
                type="number"
                value={formData.sample_consumed}
                onChange={handleChange('sample_consumed')}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Completion Date"
                  value={formData.completion_date}
                  onChange={handleDateChange('completion_date')}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </LocalizationProvider>
            </Grid>

            {/* Row 6: Material / Mock-up / Details */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Material / Mock-up / Details"
                multiline
                rows={3}
                value={formData.material_details}
                onChange={handleChange('material_details')}
                size="small"
              />
            </Grid>

            {/* Row 7: Division / Description */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Division / Description"
                multiline
                rows={3}
                value={formData.division_description}
                onChange={handleChange('division_description')}
                size="small"
              />
            </Grid>

            {/* Row 8: Remarks */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarks"
                multiline
                rows={3}
                value={formData.remarks}
                onChange={handleChange('remarks')}
                size="small"
              />
            </Grid>

            {/* Save and Reset Buttons */}
            <Grid item xs={12} sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Button 
                variant="contained" 
                startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />} 
                onClick={handleSave}
                disabled={loading}
                size="large"
              >
                Save
              </Button>
              <Button 
                variant="outlined" 
                startIcon={<RefreshIcon />} 
                onClick={handleReset}
                size="large"
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Dialog open={resetDialog.open} onClose={() => setResetDialog({ open: false })}>
        <DialogTitle>Confirm Reset</DialogTitle>
        <DialogContent>
          Are you sure you want to reset the form? All entered data will be lost.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialog({ open: false })}>Cancel</Button>
          <Button onClick={confirmReset} color="error" variant="contained">
            Reset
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
