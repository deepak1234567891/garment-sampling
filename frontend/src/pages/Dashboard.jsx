import { useEffect, useState } from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from '@mui/material'
import {
  Assignment as TotalIcon,
  Today as TodayIcon,
  Pending as PendingIcon,
  Autorenew as InProgressIcon,
  CheckCircle as CompletedIcon,
  Warning as OverdueIcon,
} from '@mui/icons-material'
import { dashboardService } from '../services/dashboardService'
import { BarChart } from '@mui/x-charts/BarChart'
import { PieChart } from '@mui/x-charts/PieChart'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [monthlyData, setMonthlyData] = useState([])
  const [merchantData, setMerchantData] = useState([])
  const [statusData, setStatusData] = useState([])
  const [loading, setLoading] = useState(true)

  console.log('Dashboard component mounted')

  useEffect(() => {
    console.log('useEffect triggered')
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    console.log('fetchDashboardData called')
    try {
      const [summaryRes, monthlyRes, merchantRes, statusRes] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getMonthly(),
        dashboardService.getMerchantWise(),
        dashboardService.getStatusWise(),
      ])
      console.log('Summary response:', summaryRes)
      console.log('Monthly response:', monthlyRes)
      console.log('Merchant response:', merchantRes)
      console.log('Status response:', statusRes)
      setSummary(summaryRes.data)
      setMonthlyData(monthlyRes.data || [])
      setMerchantData(merchantRes.data || [])
      setStatusData(statusRes.data || [])
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
      console.error('Error details:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }

  const cards = [
    { title: 'Total Requests', value: summary?.total_requests || 0, icon: <TotalIcon />, color: '#1a237e' },
    { title: "Today's Requests", value: summary?.today_requests || 0, icon: <TodayIcon />, color: '#2196f3' },
    { title: 'Pending Samples', value: summary?.pending_samples || 0, icon: <PendingIcon />, color: '#ff9800' },
    { title: 'In Progress', value: summary?.in_progress_samples || 0, icon: <InProgressIcon />, color: '#03a9f4' },
    { title: 'Completed', value: summary?.completed_samples || 0, icon: <CompletedIcon />, color: '#4caf50' },
    { title: 'Overdue', value: summary?.overdue_samples || 0, icon: <OverdueIcon />, color: '#f44336' },
  ]

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={4} key={card.title}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="h3" sx={{ color: card.color, fontWeight: 'bold' }}>
                      {card.value}
                    </Typography>
                  </Box>
                  <Box sx={{ fontSize: 48, color: card.color }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Monthly Report */}
      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Sampling Report
              </Typography>
              {monthlyData.length > 0 ? (
                <Box sx={{ height: 300, width: '100%' }}>
                  <BarChart
                    xAxis={[{ scaleType: 'band', data: monthlyData.map((d) => d.month) }]}
                    series={[{ data: monthlyData.map((d) => d.count), label: 'Samples' }]}
                    height={300}
                  />
                </Box>
              ) : (
                <Typography color="text.secondary">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Merchant-wise Report */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Merchant-wise Report
              </Typography>
              {merchantData.length > 0 ? (
                <Box sx={{ height: 300, width: '100%' }}>
                  <BarChart
                    xAxis={[{ scaleType: 'band', data: merchantData.map((d) => d.merchant_name) }]}
                    series={[{ data: merchantData.map((d) => d.count), label: 'Samples' }]}
                    height={300}
                  />
                </Box>
              ) : (
                <Typography color="text.secondary">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Status-wise Report */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Status-wise Report
              </Typography>
              {statusData.length > 0 ? (
                <Box sx={{ height: 300, width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <PieChart
                    series={[
                      {
                        data: statusData.map((item) => ({
                          id: item.status,
                          value: item.count,
                          label: item.status.replace('_', ' '),
                        })),
                      },
                    ]}
                    height={300}
                  />
                </Box>
              ) : (
                <Typography color="text.secondary">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
