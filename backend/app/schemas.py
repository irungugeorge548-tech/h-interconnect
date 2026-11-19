from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class InstitutionOut(BaseModel):
    id: int
    code: str
    name: str
    institution_type: str
    status: str
    model_config = ConfigDict(from_attributes=True)

class TransactionCreate(BaseModel):
    source: str = Field(min_length=2, max_length=120)
    destination: str = Field(min_length=2, max_length=120)
    amount: int = Field(gt=0, le=10_000_000)
    status: str = "Pending"

class TransactionOut(BaseModel):
    id: int
    reference: str
    source: str
    destination: str
    amount: int
    currency: str
    status: str
    environment: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class AuditOut(BaseModel):
    id: int
    transaction_id: int | None
    event_type: str
    description: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
