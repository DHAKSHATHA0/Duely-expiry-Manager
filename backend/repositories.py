from sqlalchemy.orm import Session
from sqlalchemy import desc, or_, func, and_
from models import (
    UserModel, ServiceModel, NotificationModel, ActivityModel, DashboardSnapshotModel,
    CategoryModel, SubcategoryModel, ProviderModel, PlanModel, PlanSourceModel,
    PlanBenefitModel, PlanAvailabilityModel, UserServiceModel
)
from typing import List, Optional, Dict, Any
import uuid
import logging
import os
from datetime import datetime

logger = logging.getLogger("Duely.Repositories")

class UserRepository:
    @staticmethod
    def get_by_id(db: Session, user_id: str) -> Optional[UserModel]:
        if not user_id:
            return None
        return db.query(UserModel).filter(UserModel.id == user_id).first()

    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[UserModel]:
        if not email:
            return None
        normalized = email.strip().lower()
        return db.query(UserModel).filter(func.lower(UserModel.email) == normalized).first()

    @staticmethod
    def get_by_google_id(db: Session, google_id: str) -> Optional[UserModel]:
        if not google_id:
            return None
        return db.query(UserModel).filter(UserModel.google_id == google_id).first()

    @staticmethod
    def create_user(db: Session, user_id: str, name: str, email: str, **kwargs) -> UserModel:
        user = UserModel(id=user_id, name=name, email=email, **kwargs)
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"[DB USER CREATED] User ID='{user.id}', Email='{user.email}'")
        return user

    @staticmethod
    def get_or_create_google_user(db: Session, google_id: str, email: str, name: Optional[str] = None, avatar_url: Optional[str] = None) -> UserModel:
        user = UserRepository.get_by_google_id(db, google_id) if google_id else None
        if not user and email:
            user = UserRepository.get_by_email(db, email)

        if user:
            if google_id and not user.google_id:
                user.google_id = google_id
            if not user.auth_provider or user.auth_provider == "email":
                user.auth_provider = "google"
            if name and not user.name:
                user.name = name
            if avatar_url:
                user.avatar_url = avatar_url
            db.commit()
            db.refresh(user)
            return user

        user_id = f"usr_{uuid.uuid4().hex[:8]}"
        user = UserModel(
            id=user_id,
            name=name or email.split('@')[0].title(),
            email=email,
            auth_provider="google",
            google_id=google_id,
            avatar_url=avatar_url,
            password_hash=None,
            theme="concierge",
            is_2fa_enabled=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"[DB GOOGLE USER CREATED] User ID='{user.id}', Email='{user.email}'")
        return user

    @staticmethod
    def get_user_or_create(db: Session, user_identifier: str, name: str = None, email: str = None) -> UserModel:
        if not user_identifier:
            raise ValueError("user_identifier is required")

        user = db.query(UserModel).filter(or_(UserModel.id == user_identifier, UserModel.email == user_identifier)).first()
        if user:
            return user

        if email:
            user = db.query(UserModel).filter(UserModel.email == email).first()
            if user:
                return user

        new_id = user_identifier if user_identifier.startswith("usr_") else f"usr_{uuid.uuid4().hex[:8]}"
        new_email = email or (user_identifier if "@" in user_identifier else f"{user_identifier}@duely.app")
        new_name = name or (new_email.split("@")[0].title())
        
        user = UserModel(id=new_id, name=new_name, email=new_email)
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"[DB USER CREATED] ID={user.id}, Email={user.email}")
        return user

class ServiceRepository:
    @staticmethod
    def get_user_services(db: Session, user_identifier: str) -> List[ServiceModel]:
        if not user_identifier:
            return []

        db_path = os.path.abspath("duely.db")
        logger.info(f"[DB QUERY] Searching services for user_identifier='{user_identifier}' in DB path: {db_path}")

        user = db.query(UserModel).filter(or_(UserModel.id == user_identifier, UserModel.email == user_identifier)).first()
        
        if user:
            services = db.query(ServiceModel).filter(
                or_(ServiceModel.user_id == user.id, ServiceModel.user_id == user.email, ServiceModel.user_id == user_identifier)
            ).order_by(ServiceModel.renewal_date).all()
            logger.info(f"[DB QUERY RESULT] Found {len(services)} services for user_id='{user.id}' / email='{user.email}'")
            return services

        # Direct filter by user_identifier
        services = db.query(ServiceModel).filter(ServiceModel.user_id == user_identifier).order_by(ServiceModel.renewal_date).all()
        logger.info(f"[DB QUERY RESULT] Direct match found {len(services)} services for user_identifier='{user_identifier}'")
        return services

    @staticmethod
    def get_all_services(db: Session) -> List[ServiceModel]:
        return db.query(ServiceModel).order_by(ServiceModel.renewal_date).all()

    @staticmethod
    def get_service_by_id(db: Session, service_id: str) -> Optional[ServiceModel]:
        return db.query(ServiceModel).filter(ServiceModel.id == service_id).first()

class NotificationRepository:
    @staticmethod
    def get_user_notifications(db: Session, user_identifier: str) -> List[NotificationModel]:
        if not user_identifier:
            return []
        user = db.query(UserModel).filter(or_(UserModel.id == user_identifier, UserModel.email == user_identifier)).first()
        if user:
            return db.query(NotificationModel).filter(
                or_(NotificationModel.user_id == user.id, NotificationModel.user_id == user.email, NotificationModel.user_id == user_identifier)
            ).order_by(desc(NotificationModel.created_at)).all()

        return db.query(NotificationModel).filter(NotificationModel.user_id == user_identifier).order_by(desc(NotificationModel.created_at)).all()

class ActivityRepository:
    @staticmethod
    def get_user_activities(db: Session, user_identifier: str, limit: int = 10) -> List[ActivityModel]:
        if not user_identifier:
            return []
        user = db.query(UserModel).filter(or_(UserModel.id == user_identifier, UserModel.email == user_identifier)).first()
        if user:
            return db.query(ActivityModel).filter(
                or_(ActivityModel.user_id == user.id, ActivityModel.user_id == user.email, ActivityModel.user_id == user_identifier)
            ).order_by(desc(ActivityModel.created_at)).limit(limit).all()

        return db.query(ActivityModel).filter(ActivityModel.user_id == user_identifier).order_by(desc(ActivityModel.created_at)).limit(limit).all()

class SnapshotRepository:
    @staticmethod
    def save_snapshot(db: Session, user_id: str, health_score: int, monthly_spending: float, active_services: int, expired_services: int, recommendations_json: str) -> DashboardSnapshotModel:
        snap = DashboardSnapshotModel(
            id=f"snap_{uuid.uuid4().hex[:8]}",
            user_id=user_id,
            health_score=health_score,
            monthly_spending=monthly_spending,
            active_services=active_services,
            expired_services=expired_services,
            recommendations_json=recommendations_json,
            generated_at=datetime.utcnow()
        )
        db.add(snap)
        db.commit()
        db.refresh(snap)
        return snap
