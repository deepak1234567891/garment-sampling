# Garment Sampling Management System - Backend

FastAPI backend for the Garment Sampling Management System.

## Setup Instructions

1. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Update the database URL and secret key

3. **Create MySQL Database**
   ```bash
   mysql -u root -p < ../database/schema.sql
   mysql -u root -p < ../database/seed_data.sql
   ```

4. **Run Alembic Migrations** (Optional - tables are auto-created on startup)
   ```bash
   alembic upgrade head
   ```

5. **Start the Server**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

6. **Access API Documentation**
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

## API Endpoints

### Authentication
- POST /auth/register - Register new user
- POST /auth/login - Login user
- GET /auth/me - Get current user

### Sampling Records
- POST /sampling/ - Create sampling record
- GET /sampling/ - List sampling records (with filters)
- GET /sampling/{id} - Get single sampling record
- PUT /sampling/{id} - Update sampling record
- DELETE /sampling/{id} - Delete sampling record (Manager only)

### Merchants
- POST /merchants/ - Create merchant (Manager only)
- GET /merchants/ - List merchants
- GET /merchants/{id} - Get merchant
- PUT /merchants/{id} - Update merchant (Manager only)
- DELETE /merchants/{id} - Delete merchant (Manager only)

### Buyers
- POST /buyers/ - Create buyer (Manager only)
- GET /buyers/ - List buyers
- GET /buyers/{id} - Get buyer
- PUT /buyers/{id} - Update buyer (Manager only)
- DELETE /buyers/{id} - Delete buyer (Manager only)

### Dashboard
- GET /dashboard/summary - Dashboard summary statistics
- GET /dashboard/monthly - Monthly sampling data
- GET /dashboard/merchant-wise - Merchant-wise statistics
- GET /dashboard/buyer-wise - Buyer-wise statistics
- GET /dashboard/status-wise - Status-wise statistics

## Default Credentials

- **Username:** admin
- **Password:** admin123
- **Role:** Manager
