from sqlalchemy.orm import Session
from .models import Institution, Transaction, AuditEvent

INSTITUTIONS = [
    ("EQ", "Equity Bank", "Bank", "Connected"),
    ("KCB", "KCB Bank", "Bank", "Connected"),
    ("MPESA", "M-Pesa", "PSP", "Connected"),
    ("HPESA", "H-Pesa", "PSP", "Sandbox"),
    ("TKASH", "T-Kash", "PSP", "Connected"),
]

TRANSACTIONS = [
    ("HIC-008421", "Equity Bank", "H-Pesa", 4500, "Successful", "12:42 PM"),
    ("HIC-008420", "H-Pesa", "KCB Bank", 2800, "Successful", "12:39 PM"),
    ("HIC-008419", "M-Pesa", "H-Pesa", 1250, "Pending", "12:35 PM"),
    ("HIC-008418", "Equity Bank", "KCB Bank", 8000, "Successful", "12:31 PM"),
    ("HIC-008417", "T-Kash", "H-Pesa", 3200, "Failed", "12:26 PM"),
    ("HIC-008416", "KCB Bank", "M-Pesa", 1750, "Successful", "12:20 PM"),
]

def seed_database(db: Session):
    if db.query(Institution).count() == 0:
        for code, name, kind, status in INSTITUTIONS:
            db.add(Institution(code=code, name=name, institution_type=kind, status=status))
    if db.query(Transaction).count() == 0:
        for ref, src, dst, amount, status, _ in TRANSACTIONS:
            tx = Transaction(reference=ref, source=src, destination=dst, amount=amount, status=status)
            db.add(tx)
            db.flush()
            db.add(AuditEvent(transaction_id=tx.id, event_type="SEED_RECORD", description="Illustrative sandbox record created"))
    db.commit()
