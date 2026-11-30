from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

class UserBase(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=50)
    full_name: str = Field(..., min_length=1, max_length=100)
    username: str = Field(..., min_length=1, max_length=50)
    email: EmailStr
    role: str = Field(default="employee", pattern="^(manager|employee)$")

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserUpdate(BaseModel):
    full_name: str = Field(None, min_length=1, max_length=100)
    email: EmailStr = None
    role: str = Field(None, pattern="^(manager|employee)$")
    is_active: bool = None

class UserResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str = None

class LoginRequest(BaseModel):
    username: str
    password: str
