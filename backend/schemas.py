from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class UserBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address_line: Optional[str] = None
    pincode: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = "India"

class UserCreate(UserBase):
    password: str

class UserLoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(UserBase):
    id: str
    theme: str
    is_2fa_enabled: bool

    class Config:
        from_attributes = True

class AuthResponse(BaseModel):
    token: str
    token_type: str = "bearer"
    user: UserResponse

class ServiceBase(BaseModel):
    user_id: Optional[str] = None
    name: str
    category: str
    provider: Optional[str] = None
    plan_name: Optional[str] = None
    price: float = 0.0
    currency: str = "₹"
    billing_cycle: str = "Monthly"
    renewal_date: str
    issue_date: Optional[str] = None
    document_number: Optional[str] = None
    reminder_enabled: bool = True
    reminder_interval: str = "1 Month Before"
    notes: Optional[str] = None

class ServiceCreate(ServiceBase):
    pass

class ServiceResponse(ServiceBase):
    id: str
    status: str

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: str
    service_id: Optional[str] = None
    title: str
    message: str
    type: str
    date: str
    is_read: bool
    is_dismissed: bool

    class Config:
        from_attributes = True

class OCRResponse(BaseModel):
    text: str
    document_type: Optional[str] = None
    document_number: Optional[str] = None
    expiry_date: Optional[str] = None
    issue_date: Optional[str] = None
    holder_name: Optional[str] = None
    confidence: float

class DashboardIntelligenceResponse(BaseModel):
    timeline: Dict[str, Any]
    dashboard_intelligence: Dict[str, Any]
    health_score: Dict[str, Any]
    daily_brief: Dict[str, Any]
    recommendations: List[Dict[str, Any]]
    generated_at: str
    cache_expires_at: str
    engine_version: str
    request_id: str

class NavigationSearchQuery(BaseModel):
    query: str
