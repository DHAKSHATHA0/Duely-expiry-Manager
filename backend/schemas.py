from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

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


# ============================================================================
# PLAN DISCOVERY PLATFORM SCHEMAS
# ============================================================================

# Category Schemas
class CategoryResponse(BaseModel):
    id: str
    name: str
    display_name: str
    icon_name: Optional[str]
    description: Optional[str]
    refresh_frequency: str
    is_active: bool

    class Config:
        from_attributes = True


# Subcategory Schemas
class SubcategoryResponse(BaseModel):
    id: str
    category_id: str
    name: str
    display_name: str
    description: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True


# Provider Schemas
class ProviderResponse(BaseModel):
    id: str
    name: str
    category_id: str
    website_url: Optional[str]
    logo_url: Optional[str]
    description: Optional[str]
    country: str
    state: Optional[str]
    city: Optional[str]
    is_active: bool
    verified_at: Optional[datetime]

    class Config:
        from_attributes = True


# Benefit Schema
class BenefitResponse(BaseModel):
    id: str
    name: str
    value: Optional[str]
    unit: Optional[str]

    class Config:
        from_attributes = True


# Plan Source Schema
class PlanSourceResponse(BaseModel):
    id: str
    source_type: str
    source_url: str
    source_name: str
    last_retrieved_at: datetime
    verification_status: str
    freshness_hours: Optional[int]
    metadata_json: Optional[Dict[str, Any]]

    class Config:
        from_attributes = True


# Plan Schemas
class PlanResponse(BaseModel):
    id: str
    provider_id: str
    name: str
    description: Optional[str]
    price: float
    currency: str
    billing_cycle: str
    validity_type: str
    validity_duration_days: Optional[int]
    benefits: Optional[List[Dict[str, Any]]]
    is_active: bool
    verified_at: Optional[datetime]

    class Config:
        from_attributes = True


class PlanDetailResponse(PlanResponse):
    """Extended plan details with provider info and sources"""
    provider: Optional[ProviderResponse]
    sources: Optional[List[PlanSourceResponse]]
    benefits_list: Optional[List[BenefitResponse]]


# Discovery Schemas
class ProviderDiscoveryRequest(BaseModel):
    category: str
    subcategory: Optional[str] = None
    country: Optional[str] = "India"
    state: Optional[str] = None
    city: Optional[str] = None


class PlanDiscoveryRequest(BaseModel):
    provider_id: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    billing_cycle: Optional[str] = None
    benefits: Optional[List[str]] = None


class PlanDiscoveryResponse(BaseModel):
    plans: List[PlanDetailResponse]
    total_count: int
    filters_applied: Dict[str, Any]
    verified_count: int
    unverified_count: int
    generated_at: datetime
    freshness_status: str


# User Service Schemas
class UserServiceCreate(BaseModel):
    plan_id: Optional[str] = None
    provider_id: Optional[str] = None
    custom_price: Optional[float] = None
    billing_cycle: str
    start_date: str
    renewal_date: str
    reminder_enabled: bool = True
    reminder_interval: str = "1 Month Before"
    reminder_channels: Optional[Dict[str, bool]] = None
    metadata_json: Optional[Dict[str, Any]] = None


class UserServiceResponse(BaseModel):
    id: str
    user_id: str
    plan_id: Optional[str]
    provider_id: Optional[str]
    custom_price: Optional[float]
    billing_cycle: str
    start_date: str
    renewal_date: str
    reminder_enabled: bool
    reminder_interval: str
    is_active: bool
    plan_snapshot_json: Optional[Dict[str, Any]]

    class Config:
        from_attributes = True


# AI Chat Schemas
class AIChatRequest(BaseModel):
    query: str
    user_id: Optional[str] = None


class AIChatResponse(BaseModel):
    answer: str
    type: str
    data: Optional[Any] = None
    document_metadata: Optional[Dict[str, Any]] = None

