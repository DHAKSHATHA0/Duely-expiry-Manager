from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from datetime import datetime
from database import Base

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
