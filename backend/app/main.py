from contextlib import asynccontextmanager
from datetime import datetime, timezone
import secrets
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from .config import settings
from .database import Base, engine, get_db, SessionLocal
from .models import Institution, Transaction, AuditEvent
from .schemas import InstitutionOut, TransactionCreate, TransactionOut, AuditOut
from .seed import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield

app = FastAPI(title=settings.app_name, version="0.1.0", description="H-Interconnect simulated network API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"name": settings.app_name, "environment": settings.environment, "mode": "sandbox", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()}

@app.get("/api/v1/overview")
def overview(db: Session = Depends(get_db)):
    txs = db.query(Transaction).all()
    total = len(txs)
    successful = sum(t.status == "Successful" for t in txs)
    pending = sum(t.status == "Pending" for t in txs)
    failed = sum(t.status == "Failed" for t in txs)
    institutions = db.query(Institution).count()
    return {
        "total_transactions": total,
        "successful": successful,
        "pending": pending,
        "failed": failed,
        "success_rate": round((successful / total) * 100, 1) if total else 0,
        "connected_institutions": institutions,
        "sandbox": True,
    }

@app.get("/api/v1/institutions", response_model=list[InstitutionOut])
def list_institutions(db: Session = Depends(get_db)):
    return db.query(Institution).order_by(Institution.name).all()

@app.get("/api/v1/transactions", response_model=list[TransactionOut])
def list_transactions(
    status: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    query = db.query(Transaction)
    if status and status != "All":
        if status not in {"Successful", "Pending", "Failed"}:
            raise HTTPException(400, "Unsupported status filter")
        query = query.filter(Transaction.status == status)
    if search:
        term = f"%{search}%"
        query = query.filter((Transaction.reference.ilike(term)) | (Transaction.source.ilike(term)) | (Transaction.destination.ilike(term)))
    return query.order_by(desc(Transaction.id)).all()

@app.post("/api/v1/transactions", response_model=TransactionOut, status_code=201)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    if payload.source.strip().lower() == payload.destination.strip().lower():
        raise HTTPException(400, "Source and destination must differ")
    if payload.status not in {"Successful", "Pending", "Failed"}:
        raise HTTPException(400, "Unsupported transaction status")
    last_id = db.query(Transaction).count() + 8422
    reference = f"HIC-{last_id:06d}"
    while db.query(Transaction).filter(Transaction.reference == reference).first():
        last_id += 1
        reference = f"HIC-{last_id:06d}"
    tx = Transaction(reference=reference, source=payload.source.strip(), destination=payload.destination.strip(), amount=payload.amount, status=payload.status)
    db.add(tx)
    db.flush()
    db.add(AuditEvent(transaction_id=tx.id, event_type="TRANSACTION_CREATED", description="Sandbox transaction created through API"))
    db.commit()
    db.refresh(tx)
    return tx

@app.get("/api/v1/transactions/{reference}", response_model=TransactionOut)
def get_transaction(reference: str, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.reference == reference).first()
    if not tx:
        raise HTTPException(404, "Transaction not found")
    return tx

@app.get("/api/v1/audit-events", response_model=list[AuditOut])
def audit_events(db: Session = Depends(get_db)):
    return db.query(AuditEvent).order_by(desc(AuditEvent.id)).limit(100).all()
