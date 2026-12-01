from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.user import UserCreate, UserResponse, Token, LoginRequest
from app.repositories.user_repository import UserRepository
from app.auth.security import verify_password, create_access_token
from app.auth.dependencies import get_current_active_user
from app.models.user import User
from datetime import timedelta
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user: UserCreate, db: Session = Depends(get_db)):
    user_repo = UserRepository(db)
    
    if user_repo.get_by_username(user.username):
        raise HTTPException(status_code=400, detail="Username already registered")
    
    if user_repo.get_by_email(user.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    return user_repo.create(user)

@router.post("/login", response_model=Token)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Login endpoint accepting JSON instead of form data"""
    logger.info(f"Login attempt for username: {login_data.username}")
    logger.info(f"Password received: {login_data.password}")
    user_repo = UserRepository(db)
    user = user_repo.get_by_username(login_data.username)

    logger.info(f"User found: {user is not None}")
    if not user:
        logger.error("User not found")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    logger.info(f"User details - username: {user.username}, is_active: {user.is_active}, role: {user.role}")
    logger.info(f"Stored password hash: {user.password_hash[:20]}...")
    logger.info(f"Verifying password for user: {user.username}")
    if not verify_password(login_data.password, user.password_hash):
        logger.error("Incorrect password")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
        )

    logger.info("Creating access token")
    access_token = create_access_token(data={"sub": user.username})
    logger.info("Login successful")
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login-json", response_model=Token)
def login_json(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Simple JSON login endpoint for easier testing"""
    logger.info(f"JSON Login attempt for username: {login_data.username}")
    user_repo = UserRepository(db)
    user = user_repo.get_by_username(login_data.username)

    if not user:
        logger.error("User not found")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    if not verify_password(login_data.password, user.password_hash):
        logger.error("Incorrect password")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
        )

    access_token = create_access_token(data={"sub": user.username})
    logger.info("JSON Login successful")
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/test-login")
def test_login(username: str, password: str, db: Session = Depends(get_db)):
    """Debug endpoint to test login via GET request"""
    logger.info(f"Test login for username: {username}")
    user_repo = UserRepository(db)
    user = user_repo.get_by_username(username)

    if not user:
        return {"error": "User not found", "username": username}

    if not verify_password(password, user.password_hash):
        return {"error": "Incorrect password", "username": username, "stored_hash": user.password_hash[:20]}

    access_token = create_access_token(data={"sub": user.username})
    return {"success": True, "username": username, "access_token": access_token, "token_type": "bearer"}

@router.get("/verify-password")
def verify_password_debug(username: str, password: str, db: Session = Depends(get_db)):
    """Debug endpoint to verify password hash"""
    from app.auth.security import get_password_hash
    user_repo = UserRepository(db)
    user = user_repo.get_by_username(username)

    if not user:
        return {"error": "User not found"}

    stored_hash = user.password_hash
    is_valid = verify_password(password, stored_hash)
    new_hash = get_password_hash(password)

    return {
        "username": username,
        "password_tested": password,
        "stored_hash": stored_hash,
        "is_valid": is_valid,
        "new_hash_for_tested_password": new_hash,
        "hashes_match": stored_hash == new_hash
    }

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_active_user)):
    return current_user
