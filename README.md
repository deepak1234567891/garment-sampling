# Garment Sampling Management System

A complete, professional Garment Sampling Management System for garment manufacturing companies.

## Tech Stack

### Frontend
- React.js
- Material UI (MUI)
- React Router DOM
- Axios
- Vite

### Backend
- Python FastAPI
- SQLAlchemy ORM
- JWT Authentication
- Pydantic Validation

### Database
- MySQL

## Project Structure

```
garment-sampling/
├── backend/
│   ├── app/
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── routers/        # API routes
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access layer
│   │   ├── auth/           # Authentication
│   │   └── utils/          # Utilities
│   ├── alembic/            # Database migrations
│   ├── main.py             # FastAPI application
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── layouts/        # Layout components
│   │   ├── services/       # API services
│   │   ├── context/        # React context
│   │   ├── routes/         # Route components
│   │   └── theme/          # Material UI theme
│   ├── package.json
│   └── vite.config.js
└── database/
    ├── schema.sql          # Database schema
    └── seed_data.sql       # Seed data
```

## Local Development Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+

### Database Setup

1. Install MySQL 8.0+ if not already installed
2. Create the database:
```bash
mysql -u root -p
```
Then run:
```sql
CREATE DATABASE garment_sampling_db;
```

3. Update the backend `.env` file with your MySQL credentials:
```
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/garment_sampling_db
SECRET_KEY=your-secret-key-here
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
cp .env.example .env
```

5. Update `.env` with your database credentials:
```
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/garment_sampling_db
SECRET_KEY=your-secret-key-here
```

6. Start the server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API documentation available at: http://localhost:8000/docs

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Application will be available at: http://localhost:5173

## Production Deployment

### Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
DATABASE_URL=mysql+pymysql://MYSQL_USER:MYSQL_PASSWORD@MYSQL_HOST:MYSQL_PORT/MYSQL_DATABASE
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_URL=https://your-frontend-url.com
```

### Frontend Deployment (Vercel)

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Deploy to Vercel:
- Install Vercel CLI: `npm i -g vercel`
- Run: `vercel`
- Follow the prompts to deploy

3. Configure environment variables in Vercel dashboard if needed

### Backend Deployment (Render/Railway)

**Using Render:**

1. Push code to GitHub
2. Create a new Web Service on Render
3. Connect your GitHub repository
4. Configure build and start commands:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables in Render dashboard
6. Deploy

**Using Railway:**

1. Push code to GitHub
2. Create a new project on Railway
3. Add a PostgreSQL or MySQL service
4. Add your GitHub repository
5. Configure environment variables
6. Deploy

### Database Deployment

**Option 1: Render MySQL**
- Add a MySQL service to your Render project
- Copy the connection string to your environment variables

**Option 2: PlanetScale**
- Create a free PlanetScale account
- Create a new database
- Copy the connection string to your environment variables

**Option 3: AWS RDS**
- Create an RDS MySQL instance
- Configure security groups
- Copy the connection string to your environment variables

## Default Credentials

- **Username:** admin
- **Password:** admin123
- **Role:** Manager

## Features

### Dashboard
- Total sampling requests
- Today's requests
- Pending samples
- In-progress samples
- Completed samples
- Overdue samples

### Sampling Indent Entry
- Automatic serial number generation
- Date picker for request received
- Merchant and buyer selection
- Sample purpose dropdown (P.P. / C.S.)
- Style, order, product number fields
- Material and division details
- Sample size and quantity tracking
- Completion date
- Remarks field

### Sampling Records
- View all sampling records
- Search functionality
- Pagination
- Edit and delete records
- Status chips with color coding
- Export to Excel and PDF

### Master Data Management
- Manage merchants with search and pagination
- Manage buyers linked to merchants with search and pagination
- Soft delete functionality

### User Roles
- **Manager:** Full access including delete operations
- **Employee:** Create and view records, limited edit access

## API Endpoints

### Authentication
- POST /auth/login
- POST /auth/register
- GET /auth/me

### Sampling Records
- POST /sampling/
- GET /sampling/
- GET /sampling/{id}
- PUT /sampling/{id}
- DELETE /sampling/{id}

### Merchants
- GET /merchants/
- POST /merchants/
- GET /merchants/{id}
- PUT /merchants/{id}
- DELETE /merchants/{id}

### Buyers
- GET /buyers/
- POST /buyers/
- GET /buyers/{id}
- PUT /buyers/{id}
- DELETE /buyers/{id}

### Dashboard
- GET /dashboard/summary
- GET /dashboard/monthly
- GET /dashboard/merchant-wise
- GET /dashboard/buyer-wise
- GET /dashboard/status-wise

## License

MIT License
