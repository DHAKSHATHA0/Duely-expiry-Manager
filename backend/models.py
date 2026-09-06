from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON, Enum
from datetime import datetime
from database import Base
import enum

class UserModel(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    address_line = Column(String(255), nullable=True)
    pincode = Column(String(20), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), default="India")
    theme = Column(String(50), default="concierge")
    is_2fa_enabled = Column(Boolean, default=True)
    auth_provider = Column(String(50), default="email")
    google_id = Column(String(100), nullable=True, unique=True, index=True)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuthSessionModel(Base):
    __tablename__ = "auth_sessions"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False)
    token = Column(String(512), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ServiceModel(Base):
    __tablename__ = "services"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=True)
    name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    provider = Column(String(150), nullable=True)
    plan_name = Column(String(150), nullable=True)
    price = Column(Float, default=0.0)
    currency = Column(String(10), default="₹")
    billing_cycle = Column(String(50), default="Monthly")
    renewal_date = Column(String(20), nullable=False) # YYYY-MM-DD
    issue_date = Column(String(20), nullable=True)
    document_number = Column(String(100), nullable=True)
    reminder_enabled = Column(Boolean, default=True)
    reminder_interval = Column(String(50), default="1 Month Before")
    notes = Column(Text, nullable=True)
    status = Column(String(50), default="Active")
    created_at = Column(DateTime, default=datetime.utcnow)

class NotificationModel(Base):
    __tablename__ = "notifications"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=True)
    service_id = Column(String(64), nullable=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="reminder") # reminder, warning, expired
    date = Column(String(20), nullable=False)
    is_read = Column(Boolean, default=False)
    is_dismissed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ActivityModel(Base):
    __tablename__ = "activities"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), nullable=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=False)
    timestamp = Column(String(50), nullable=False)
    type = Column(String(50), default="addition") # upload, addition, reminder, update
    created_at = Column(DateTime, default=datetime.utcnow)

class DashboardSnapshotModel(Base):
    __tablename__ = "dashboard_snapshots"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False)
    health_score = Column(Integer, default=100)
    monthly_spending = Column(Float, default=0.0)
    active_services = Column(Integer, default=0)
    expired_services = Column(Integer, default=0)
    recommendations_json = Column(Text, nullable=True)
    generated_at = Column(DateTime, default=datetime.utcnow)


# ============================================================================
# PLAN DISCOVERY PLATFORM MODELS
# ============================================================================

class SourceTypeEnum(str, enum.Enum):
    OFFICIAL_API = "official_api"
    OFFICIAL_WEBSITE = "official_website"
    LICENSED_FEED = "licensed_feed"
    OTHER = "other"


class VerificationStatusEnum(str, enum.Enum):
    VERIFIED = "verified"
    UNVERIFIED = "unverified"
    STALE = "stale"
    FAILED = "failed"


class RefreshFrequencyEnum(str, enum.Enum):
    HOURLY = "hourly"
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"


class CategoryModel(Base):
    __tablename__ = "categories"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)  # OTT, Recharge, Insurance, etc.
    display_name = Column(String(150), nullable=False)
    icon_name = Column(String(50), nullable=True)  # lucide-react icon name
    description = Column(Text, nullable=True)
    refresh_frequency = Column(String(50), default="weekly")  # hourly, daily, weekly, monthly, quarterly
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SubcategoryModel(Base):
    __tablename__ = "subcategories"

    id = Column(String(64), primary_key=True, index=True)
    category_id = Column(String(64), ForeignKey("categories.id"), nullable=False, index=True)
    name = Column(String(100), nullable=False)  # Platform, Device Type, Insurance Type, etc.
    display_name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class ProviderModel(Base):
    __tablename__ = "providers"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)  # Netflix, Jio, HDFC, etc.
    category_id = Column(String(64), ForeignKey("categories.id"), nullable=False, index=True)
    website_url = Column(String(500), nullable=True)
    logo_url = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    country = Column(String(100), default="India")
    state = Column(String(100), nullable=True)  # NULL for national providers
    city = Column(String(100), nullable=True)   # NULL for multi-city providers
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    verified_at = Column(DateTime, nullable=True)


class PlanModel(Base):
    __tablename__ = "plans"

    id = Column(String(64), primary_key=True, index=True)
    provider_id = Column(String(64), ForeignKey("providers.id"), nullable=False, index=True)
    subcategory_id = Column(String(64), ForeignKey("subcategories.id"), nullable=True)
    name = Column(String(150), nullable=False)  # Standard, Premium, Prepaid, Basic, etc.
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)  # Current price
    currency = Column(String(10), default="₹")
    billing_cycle = Column(String(50), nullable=False)  # Monthly, Yearly, One-Time, etc.
    validity_type = Column(String(50), default="Monthly")  # Monthly, Yearly, One-Time, Custom
    validity_duration_days = Column(Integer, nullable=True)
    benefits = Column(JSON, nullable=True)  # JSON array of benefits
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    verified_at = Column(DateTime, nullable=True)


class PlanPriceModel(Base):
    __tablename__ = "plan_prices"

    id = Column(String(64), primary_key=True, index=True)
    plan_id = Column(String(64), ForeignKey("plans.id"), nullable=False, index=True)
    price = Column(Float, nullable=False)
    currency = Column(String(10), default="₹")
    effective_from = Column(DateTime, nullable=False)
    effective_to = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class PlanBenefitModel(Base):
    __tablename__ = "plan_benefits"

    id = Column(String(64), primary_key=True, index=True)
    plan_id = Column(String(64), ForeignKey("plans.id"), nullable=False, index=True)
    name = Column(String(150), nullable=False)
    value = Column(String(255), nullable=True)  # e.g., "unlimited", "500GB", "HD", etc.
    unit = Column(String(50), nullable=True)     # e.g., "GB", "Mbps", "screens", etc.
    created_at = Column(DateTime, default=datetime.utcnow)


class PlanSourceModel(Base):
    __tablename__ = "plan_sources"

    id = Column(String(64), primary_key=True, index=True)
    plan_id = Column(String(64), ForeignKey("plans.id"), nullable=False, index=True)
    source_type = Column(String(50), nullable=False)  # official_api, official_website, licensed_feed, other
    source_url = Column(String(500), nullable=False)
    source_name = Column(String(150), nullable=False)
    last_retrieved_at = Column(DateTime, nullable=False)
    verification_status = Column(String(50), default="verified")  # verified, unverified, stale, failed
    freshness_hours = Column(Integer, nullable=True)  # how old the data is
    metadata_json = Column(JSON, nullable=True)  # provider-specific attributes
    created_at = Column(DateTime, default=datetime.utcnow)


class PlanAvailabilityModel(Base):
    __tablename__ = "plan_availability"

    id = Column(String(64), primary_key=True, index=True)
    plan_id = Column(String(64), ForeignKey("plans.id"), nullable=False, index=True)
    country = Column(String(100), nullable=False)
    state = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class UserServiceModel(Base):
    """
    Enhanced service record linked to verified plans.
    Preserves user's service data independently of provider price/plan changes.
    """
    __tablename__ = "user_services"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=False, index=True)
    plan_id = Column(String(64), ForeignKey("plans.id"), nullable=True)  # Link to verified plan
    provider_id = Column(String(64), ForeignKey("providers.id"), nullable=True)  # Denormalized
    custom_price = Column(Float, nullable=True)  # NULL = use plan price; not NULL = user's custom price
    billing_cycle = Column(String(50), nullable=False)
    start_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    renewal_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    reminder_enabled = Column(Boolean, default=True)
    reminder_interval = Column(String(50), default="1 Month Before")
    reminder_channels = Column(JSON, nullable=True)  # {push: true, email: true, sms: false, whatsapp: false}
    plan_snapshot_json = Column(JSON, nullable=True)  # Historical plan data at time of purchase
    metadata_json = Column(JSON, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
