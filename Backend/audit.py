from sqlalchemy.orm import Session
from app.db import models

def log_action(db: Session, user_id: str, action: str, entity_type: str, entity_id: str, details: dict, ip_address: str = ""):
    """Log an auditable action."""
    log = models.AuditLog(
        user_id=user_id, action=action, entity_type=entity_type,
        entity_id=entity_id, details=details, ip_address=ip_address,
    )
    db.add(log)
    db.commit()
