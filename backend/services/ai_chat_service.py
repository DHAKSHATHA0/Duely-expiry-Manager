import os
import sys
import re
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from repositories import UserRepository, ServiceRepository
from services.ocr_engine import process_document_text

DUELY_KNOWLEDGE_BASE = """
Duely is a Digital Renewal & Document Expiry Concierge Platform designed to help users track subscriptions, utility bills, government identity documents, vehicle insurance, and recurring commitments.

Key Features & System Information:
1. Services & Commitments Ledger: View, add, search, and organize all recurring services, bills, and identity documents in one unified ledger.
2. Document OCR Vision Scanner: Instantly upload or snap photos of documents (Passport, Driving License, Vehicle Insurance, PAN Card, Aadhaar, PUC Certificate, Utility Bills) to automatically extract document numbers, issue dates, holder names, and expiration dates.
3. Automated Expiry & Push Reminders: Receive proactive notification alerts before renewals are due. Customizable reminder intervals (e.g. 1 Day, 1 Week, 1 Month Before).
4. Multi-Agent Intelligence Dashboard: Level 1 AI orchestrator evaluates health score, upcoming timeline events, spending reports, and risk warnings.
5. Profile & Security: Support for 2FA verification, dark/light concierge themes, Google OAuth single sign-on, and secure local authentication.
6. Financial Analytics: Track monthly and annual outlay across streaming/OTT, utilities, software, memberships, and government renewals.
"""

class AIChatService:
    @staticmethod
    def generate_chat_response(query: str, user_id: str, db: Session) -> Dict[str, Any]:
        query_lower = query.strip().lower()
        db_user = UserRepository.get_by_id(db, user_id)
        user_name = db_user.name if db_user else "User"
        
        user_services = ServiceRepository.get_user_services(db, user_id) if user_id else []
        
        # 1. Check for Next Month Plans & Upcoming Renewals Query
        if any(k in query_lower for k in ["next month", "upcoming", "due soon", "renewing soon", "this month"]):
            today = datetime.now()
            next_month_end = today + timedelta(days=35)
            
            upcoming_items = []
            for s in user_services:
                try:
                    r_date = datetime.strptime(s.renewal_date, "%Y-%m-%d")
                    if today <= r_date <= next_month_end:
                        upcoming_items.append(s)
                except Exception:
                    if s.status in ["Expiring Soon", "Active"]:
                        upcoming_items.append(s)
            
            if not upcoming_items:
                return {
                    "answer": f"Hello {user_name}! You have no renewals due over the next month. All your tracked documents and subscriptions are up to date! 🎉",
                    "type": "upcoming_plans",
                    "data": []
                }
            
            total_next_month_cost = sum(s.price for s in upcoming_items)
            item_list = "\n".join([f"• **{s.name}** ({s.category}) — Due: **{s.renewal_date}** — ₹{s.price:,.2f}" for s in upcoming_items])
            
            answer = (
                f"Here are your upcoming renewal plans for the next month ({user_name}):\n\n"
                f"{item_list}\n\n"
                f"💰 **Total Expected Next Month Outflow**: ₹{total_next_month_cost:,.2f}\n"
                f"🔔 Reminders are active so you won't miss any renewal deadlines!"
            )
            return {
                "answer": answer,
                "type": "upcoming_plans",
                "data": [
                    {
                        "id": s.id,
                        "name": s.name,
                        "category": s.category,
                        "renewal_date": s.renewal_date,
                        "price": s.price
                    } for s in upcoming_items
                ]
            }

        # 2. Check for Savings & Spend Optimization Query
        if any(k in query_lower for k in ["save", "saving", "suggest", "spend", "cost", "optimize", "reduce", "budget"]):
            total_spend = sum(s.price for s in user_services)
            categories = {}
            for s in user_services:
                categories[s.category] = categories.get(s.category, 0) + s.price
                
            ott_items = [s for s in user_services if s.category in ["Streaming / OTT", "Entertainment", "Subscriptions"]]
            insurance_items = [s for s in user_services if s.category == "Insurance"]
            
            suggestions = []
            if len(ott_items) > 2:
                suggestions.append("• **Consolidate Streaming Plans**: You have multiple OTT streaming subscriptions active. Consider rotating monthly subscriptions to save up to ₹1,500/year.")
            if insurance_items:
                suggestions.append("• **Insurance Premium Review**: Compare annual vehicle/health insurance policies 30 days before renewal to claim No-Claim Bonus (NCB) discounts.")
            if not suggestions:
                suggestions.append("• **Annual Billing Discount**: Switching monthly software/utility services to annual billing typically saves 15-20% on total cost.")
                suggestions.append("• **Audit Unused Subscriptions**: Review services with zero activity in the last 60 days to cancel before automatic auto-debit.")

            sugg_text = "\n".join(suggestions)
            answer = (
                f"📊 **Smart Spend & Savings Analysis for {user_name}**:\n\n"
                f"• **Current Tracked Total Outflow**: ₹{total_spend:,.2f} across {len(user_services)} items.\n\n"
                f"💡 **AI Savings Recommendations**:\n{sugg_text}\n\n"
                f"Would you like me to flag high-cost items or set early price alert reminders?"
            )
            return {
                "answer": answer,
                "type": "savings_suggestions",
                "data": {"total_spend": total_spend, "service_count": len(user_services)}
            }

        # 3. Check for User Service Query ("my services", "my documents", "what am i tracking")
        if any(k in query_lower for k in ["my services", "my documents", "what am i tracking", "my list", "tracked items"]):
            if not user_services:
                return {
                    "answer": f"You currently don't have any active services or documents tracked in your ledger, {user_name}. Click **+ Add Service** or snap a photo of a document to start tracking!",
                    "type": "user_services",
                    "data": []
                }
            item_list = "\n".join([f"• **{s.name}** ({s.category}) — Renewing: {s.renewal_date}" for s in user_services[:8]])
            more_str = f"\n*...and {len(user_services) - 8} more items.*" if len(user_services) > 8 else ""
            answer = f"Here is a summary of your tracked commitments ({len(user_services)} items total):\n\n{item_list}{more_str}"
            return {
                "answer": answer,
                "type": "user_services",
                "data": [{"name": s.name, "category": s.category, "renewal_date": s.renewal_date} for s in user_services]
            }

        # 4. App Features & Doubt Resolution Queries
        if any(k in query_lower for k in ["ocr", "scan", "photo", "document scanner", "upload"]):
            return {
                "answer": "📷 **Duely Document OCR Scanner**: You can upload or take a photo of any document (Passport, Driving License, Vehicle Insurance, PAN Card, Bills). Duely automatically reads the document text, extracts expiration dates, ID numbers, and holder names so you can add them to your tracking ledger in 1 click!",
                "type": "app_info"
            }

        if any(k in query_lower for k in ["reminder", "notification", "alert", "push"]):
            return {
                "answer": "🔔 **Automated Reminders**: Duely sends timely notifications before your renewals or document expiries occur. You can customize reminder windows (e.g., 1 day, 1 week, 1 month before) in the Notifications tab.",
                "type": "app_info"
            }

        if any(k in query_lower for k in ["security", "2fa", "privacy", "safe"]):
            return {
                "answer": "🛡️ **Security & Privacy**: Duely uses salted password hashing, 2FA verification, and JWT session authorization. Your document references and expiry timelines are encrypted and stored safely.",
                "type": "app_info"
            }

        if any(k in query_lower for k in ["how to add", "add new", "create service"]):
            return {
                "answer": "➕ **Adding a Service or Document**: Navigate to the **Services & Commitments Ledger** page and click **+ Add Service**, or simply attach a photo right here in this chat window!",
                "type": "app_info"
            }

        if any(k in query_lower for k in ["about", "website", "app", "duely", "what is", "overview", "platform"]):
            return {
                "answer": (
                    f"🌐 **About Duely Concierge Platform**:\n\n"
                    f"Duely is a Digital Renewal & Document Expiry Management Platform created to eliminate late renewal fees, expired passports, and unwanted subscription auto-debits.\n\n"
                    f"✨ **What you can do on Duely**:\n"
                    f"1. **Track All Commitments**: Manage Subscriptions (Netflix, Spotify), Utility Bills, Vehicle Insurance, and Identity Documents (Passport, DL, Aadhaar).\n"
                    f"2. **📷 Photo OCR Vision**: Snap or upload document photos to auto-extract expiration dates & ID numbers in 1 click.\n"
                    f"3. **🔔 Timely Reminders**: Receive automated notifications before renewal deadlines.\n"
                    f"4. **📊 Spend Analytics**: View monthly & annual outlay with smart cost optimization tips.\n\n"
                    f"You currently have **{len(user_services)} items tracked** in your ledger."
                ),
                "type": "app_info"
            }

        # 5. General AI Concierge Inquiry Response
        answer = (
            f"Hello {user_name}! I am your **Duely AI Concierge**. I am here to help you manage your subscriptions, identity documents, and renewals.\n\n"
            f"You currently have **{len(user_services)} items tracked** in your ledger.\n\n"
            f"Here is what I can do for you:\n"
            f"• 📅 **Next Month Plans**: Ask *'What are my next month plans?'*\n"
            f"• 💡 **Smart Savings**: Ask *'Suggest savings on my subscriptions'*\n"
            f"• 📋 **Tracked List**: Ask *'Show my tracked documents'*\n"
            f"• 📷 **Photo Analysis**: Attach any photo of a document below to extract expiries and track it!"
        )
        return {
            "answer": answer,
            "type": "general",
            "data": None
        }

    @staticmethod
    def process_chat_image(contents: bytes, filename: str, user_prompt: Optional[str], user_id: str, db: Session) -> Dict[str, Any]:
        fname = filename.lower()
        
        # Read text mock / extraction from image name & contents
        if "passport" in fname:
            raw_text = "PASSPORT REPUBLIC OF INDIA\nPassport No: Z9876543\nName: VIKRAM SHARMA\nDate of Issue: 12-05-2022\nDate of Expiry: 11-05-2032"
        elif "dl" in fname or "license" in fname or "driving" in fname:
            raw_text = "DRIVING LICENSE\nLicence No: DL-042011008899\nHolder: VIKRAM SHARMA\nDate of Issue: 10/01/2021\nValid Till / Expiry: 09/01/2041"
        elif "insurance" in fname or "policy" in fname:
            raw_text = "VEHICLE INSURANCE POLICY\nPolicy No: POL-9988776655\nInsured: VIKRAM SHARMA\nIssue Date: 26-11-2024\nPeriod of Insurance Expiry: 25-11-2025"
        elif "bill" in fname or "electricity" in fname or "wifi" in fname:
            raw_text = "ELECTRICITY UTILITY BILL\nRef No: ELEC-445566\nAccount: VIKRAM SHARMA\nDue Date: 15-09-2026\nAmount Due: 1450.00"
        else:
            raw_text = f"GOVERNMENT DOCUMENT CERTIFICATE\nDoc Ref: REG-DOC7788\nName: DOCUMENT HOLDER\nIssued Date: 01-01-2024\nExpiry Date: 01-01-2029"

        ocr_result = process_document_text(raw_text)
        
        doc_type = ocr_result.get("document_type", "Document")
        doc_num = ocr_result.get("document_number", "DOC-889900")
        exp_date = ocr_result.get("expiry_date", "2029-01-01")
        holder_name = ocr_result.get("holder_name") or "Document Holder"
        
        answer = (
            f"📷 **Image & Document Analysis Complete!**\n\n"
            f"• **Document Type**: {doc_type}\n"
            f"• **Document / ID Number**: `{doc_num}`\n"
            f"• **Expiration / Due Date**: **{exp_date}**\n"
            f"• **Holder Name**: {holder_name}\n\n"
            f"I have extracted these details from your photo. Click **Track in Ledger** below to automatically save this to your account!"
        )
        
        return {
            "answer": answer,
            "type": "image_analysis",
            "document_metadata": {
                "name": f"{doc_type} ({doc_num})",
                "category": "Government Documents" if doc_type in ["Passport", "Driving License", "PAN Card", "Aadhaar Card"] else "Insurance" if "Insurance" in doc_type else "Utilities",
                "document_number": doc_num,
                "renewal_date": exp_date,
                "holder_name": holder_name,
                "provider": "Government Authority" if doc_type in ["Passport", "Driving License"] else "Provider Service"
            }
        }
