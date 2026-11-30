from app.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.merchant import Merchant
from app.models.buyer import Buyer
from app.auth.security import get_password_hash

def seed_database():
    # Create tables first
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Check if admin user already exists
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
        print("Created admin user")
    else:
        print("Admin user already exists")
    
    # Check if merchants exist
    if db.query(Merchant).count() == 0:
        merchants = [
            Merchant(merchant_name="ABC Trading Co.", is_active=True),
            Merchant(merchant_name="XYZ Exports Ltd.", is_active=True),
            Merchant(merchant_name="Global Fashion Inc.", is_active=True),
            Merchant(merchant_name="Style Hub International", is_active=True),
        ]
        db.add_all(merchants)
        db.commit()
        print("Created sample merchants")
    else:
        merchants = db.query(Merchant).all()
        print("Merchants already exist")
    
    # Check if buyers exist
    if db.query(Buyer).count() == 0:
        buyers = [
            Buyer(buyer_name="H&M", merchant_id=merchants[0].id, is_active=True),
            Buyer(buyer_name="Zara", merchant_id=merchants[0].id, is_active=True),
            Buyer(buyer_name="Nike", merchant_id=merchants[1].id, is_active=True),
            Buyer(buyer_name="Adidas", merchant_id=merchants[1].id, is_active=True),
            Buyer(buyer_name="Uniqlo", merchant_id=merchants[2].id, is_active=True),
            Buyer(buyer_name="Gap", merchant_id=merchants[3].id, is_active=True),
        ]
        db.add_all(buyers)
        print("Created sample buyers")
    else:
        print("Buyers already exist")
    
    db.commit()
    db.close()
    print("Database seeded successfully!")

if __name__ == "__main__":
    seed_database()
