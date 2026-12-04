
from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# Companies

class CompanyCreate(BaseModel):
    name: str
    industry: str | None = None
    website: str | None = None
    phone: str | None = None
    email: str | None = None


class CompanyUpdate(BaseModel):
    name: str | None = None
    industry: str | None = None
    website: str | None = None
    phone: str | None = None
    email: str | None = None


class CompanyOut(ORMModel):
    id: int
    name: str
    industry: str | None
    website: str | None
    phone: str | None
    email: str | None
    created_at: datetime


# Contacts

class ContactCreate(BaseModel):
    first_name: str
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    position: str | None = None
    status: str = "lead"
    notes: str | None = None
    company_id: int | None = None


class ContactUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    position: str | None = None
    status: str | None = None
    notes: str | None = None
    company_id: int | None = None


class ContactOut(ORMModel):
    id: int
    first_name: str
    last_name: str | None
    email: str | None
    phone: str | None
    position: str | None
    status: str
    notes: str | None
    company_id: int | None
    created_at: datetime


# Deals

class DealCreate(BaseModel):
    title: str
    value: float = 0
    stage: str = "new"
    expected_close: date | None = None
    notes: str | None = None
    contact_id: int | None = None
    company_id: int | None = None


class DealUpdate(BaseModel):
    title: str | None = None
    value: float | None = None
    stage: str | None = None
    expected_close: date | None = None
    notes: str | None = None
    contact_id: int | None = None
    company_id: int | None = None


class DealOut(ORMModel):
    id: int
    title: str
    value: float
    stage: str
    expected_close: date | None
    notes: str | None
    contact_id: int | None
    company_id: int | None
    created_at: datetime


# Tasks

class TaskCreate(BaseModel):
    title: str
    description: str | None = None
    due_date: date | None = None
    status: str = "pending"
    contact_id: int | None = None
    deal_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    due_date: date | None = None
    status: str | None = None
    contact_id: int | None = None
    deal_id: int | None = None


class TaskOut(ORMModel):
    id: int
    title: str
    description: str | None
    due_date: date | None
    status: str
    contact_id: int | None
    deal_id: int | None
    created_at: datetime
