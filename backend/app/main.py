
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine, get_db
from . import models, schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MiniCRM API",
    description="Customer Relationship Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://minicrm-xi-two.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "MiniCRM API is running", "version": "1.0.0"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}


# DASHBOARD

@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    return {
        "contacts": db.query(models.Contact).count(),
        "companies": db.query(models.Company).count(),
        "deals": db.query(models.Deal).count(),
        "tasks": db.query(models.Task).count(),
        "pipeline_value": db.query(
            func.coalesce(func.sum(models.Deal.value), 0)
        ).scalar(),
        "open_deals": db.query(models.Deal).filter(
            models.Deal.stage != "won",
            models.Deal.stage != "lost"
        ).count()
    }


# COMPANIES

@app.post("/api/companies", response_model=schemas.CompanyOut)
def create_company(data: schemas.CompanyCreate, db: Session = Depends(get_db)):
    company = models.Company(**data.model_dump())
    db.add(company)
    db.commit()
    db.refresh(company)
    return company


@app.get("/api/companies", response_model=list[schemas.CompanyOut])
def list_companies(db: Session = Depends(get_db)):
    return db.query(models.Company).order_by(
        models.Company.id.desc()
    ).all()


@app.get("/api/companies/{company_id}", response_model=schemas.CompanyOut)
def get_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(
        models.Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(404, "Company not found")

    return company


@app.patch("/api/companies/{company_id}", response_model=schemas.CompanyOut)
def update_company(
    company_id: int,
    data: schemas.CompanyUpdate,
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(
        models.Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(404, "Company not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(company, key, value)

    db.commit()
    db.refresh(company)
    return company


@app.delete("/api/companies/{company_id}")
def delete_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(
        models.Company.id == company_id
    ).first()

    if not company:
        raise HTTPException(404, "Company not found")

    db.delete(company)
    db.commit()
    return {"message": "Company deleted"}


# CONTACTS

@app.post("/api/contacts", response_model=schemas.ContactOut)
def create_contact(data: schemas.ContactCreate, db: Session = Depends(get_db)):
    contact = models.Contact(**data.model_dump())
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@app.get("/api/contacts", response_model=list[schemas.ContactOut])
def list_contacts(db: Session = Depends(get_db)):
    return db.query(models.Contact).order_by(
        models.Contact.id.desc()
    ).all()


@app.get("/api/contacts/{contact_id}", response_model=schemas.ContactOut)
def get_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(models.Contact).filter(
        models.Contact.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(404, "Contact not found")

    return contact


@app.patch("/api/contacts/{contact_id}", response_model=schemas.ContactOut)
def update_contact(
    contact_id: int,
    data: schemas.ContactUpdate,
    db: Session = Depends(get_db)
):
    contact = db.query(models.Contact).filter(
        models.Contact.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(404, "Contact not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(contact, key, value)

    db.commit()
    db.refresh(contact)
    return contact


@app.delete("/api/contacts/{contact_id}")
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(models.Contact).filter(
        models.Contact.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(404, "Contact not found")

    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted"}


# DEALS

@app.post("/api/deals", response_model=schemas.DealOut)
def create_deal(data: schemas.DealCreate, db: Session = Depends(get_db)):
    deal = models.Deal(**data.model_dump())
    db.add(deal)
    db.commit()
    db.refresh(deal)
    return deal


@app.get("/api/deals", response_model=list[schemas.DealOut])
def list_deals(db: Session = Depends(get_db)):
    return db.query(models.Deal).order_by(
        models.Deal.id.desc()
    ).all()


@app.patch("/api/deals/{deal_id}", response_model=schemas.DealOut)
def update_deal(
    deal_id: int,
    data: schemas.DealUpdate,
    db: Session = Depends(get_db)
):
    deal = db.query(models.Deal).filter(
        models.Deal.id == deal_id
    ).first()

    if not deal:
        raise HTTPException(404, "Deal not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(deal, key, value)

    db.commit()
    db.refresh(deal)
    return deal


@app.delete("/api/deals/{deal_id}")
def delete_deal(deal_id: int, db: Session = Depends(get_db)):
    deal = db.query(models.Deal).filter(
        models.Deal.id == deal_id
    ).first()

    if not deal:
        raise HTTPException(404, "Deal not found")

    db.delete(deal)
    db.commit()
    return {"message": "Deal deleted"}


# TASKS

@app.post("/api/tasks", response_model=schemas.TaskOut)
def create_task(data: schemas.TaskCreate, db: Session = Depends(get_db)):
    task = models.Task(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.get("/api/tasks", response_model=list[schemas.TaskOut])
def list_tasks(db: Session = Depends(get_db)):
    return db.query(models.Task).order_by(
        models.Task.id.desc()
    ).all()


@app.patch("/api/tasks/{task_id}", response_model=schemas.TaskOut)
def update_task(
    task_id: int,
    data: schemas.TaskUpdate,
    db: Session = Depends(get_db)
):
    task = db.query(models.Task).filter(
        models.Task.id == task_id
    ).first()

    if not task:
        raise HTTPException(404, "Task not found")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)
    return task


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(
        models.Task.id == task_id
    ).first()

    if not task:
        raise HTTPException(404, "Task not found")

    db.delete(task)
    db.commit()
    return {"message": "Task deleted"}

