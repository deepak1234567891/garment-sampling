from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, sampling, merchant, buyer, dashboard, reports, sampling_indent, sampling_record_new

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Garment Sampling Management System API",
    description="API for managing garment sampling records",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for production deployment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(sampling.router)
app.include_router(merchant.router)
app.include_router(buyer.router)
app.include_router(dashboard.router)
app.include_router(reports.router)
app.include_router(sampling_indent.router)
app.include_router(sampling_record_new.router)

@app.get("/")
def root():
    return {
        "message": "Garment Sampling Management System API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
