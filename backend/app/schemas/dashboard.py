from pydantic import BaseModel
from typing import Dict, Any

class DashboardSummary(BaseModel):
    total_requests: int
    today_requests: int
    pending_samples: int
    in_progress_samples: int
    completed_samples: int
    overdue_samples: int

class MonthlyData(BaseModel):
    month: str
    count: int

class MerchantWiseData(BaseModel):
    merchant_name: str
    count: int

class BuyerWiseData(BaseModel):
    buyer_name: str
    count: int

class StatusWiseData(BaseModel):
    status: str
    count: int
