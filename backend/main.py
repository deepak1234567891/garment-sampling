from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.routers import auth, sampling, merchant, buyer, dashboard, reports, sampling_indent, sampling_record_new
from app.models.user import User
from app.auth.security import get_password_hash

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed default admin user if not exists
def seed_admin_user():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.username == "admin").first()
        if not admin:
            admin_user = User(
                employee_id="EMP001",
                full_name="System Administrator",
                username="admin",
                email="admin@garment.com",
                password_hash=get_password_hash("admin123"),
                role="MANAGER",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("Created default admin user")
        else:
            print("Admin user already exists")
    except Exception as e:
        print(f"Error seeding admin user: {e}")
        db.rollback()
    finally:
        db.close()

seed_admin_user()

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

@app.get("/seed-admin")
def seed_admin_endpoint():
    """Debug endpoint to manually seed admin user"""
    from app.database import SessionLocal
    from app.models.user import User
    from app.auth.security import get_password_hash

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.username == "admin").first()
        if not admin:
            admin_user = User(
                employee_id="EMP001",
                full_name="System Administrator",
                username="admin",
                email="admin@garment.com",
                password_hash=get_password_hash("admin123"),
                role="MANAGER",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            return {"status": "success", "message": "Admin user created"}
        else:
            # Reset password to ensure it's correct
            admin.password_hash = get_password_hash("admin123")
            db.commit()
            return {"status": "reset", "message": "Admin password reset"}
    except Exception as e:
        db.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        db.close()

@app.get("/check-admin")
def check_admin():
    """Check admin user details"""
    from app.database import SessionLocal
    from app.models.user import User

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.username == "admin").first()
        if admin:
            return {
                "username": admin.username,
                "is_active": admin.is_active,
                "role": admin.role,
                "password_hash_prefix": admin.password_hash[:20] if admin.password_hash else None
            }
        else:
            return {"error": "Admin not found"}
    finally:
        db.close()
