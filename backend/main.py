from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import models

from routes.auth import router as auth_router
from routes.accounts import router as accounts_router
from routes.transactions import router as transactions_router
from routes.profile import router as profile_router


# Create Database Tables
Base.metadata.create_all(bind=engine)


# Create FastAPI Application
app = FastAPI(
    title="Bank Management System",
    description="Bank Management System API",
    version="1.0.0"
)


# React Frontend Connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://bank-management-system-rosy-six.vercel.app",
        "https://sgbank.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register Routers
app.include_router(auth_router)
app.include_router(accounts_router)
app.include_router(transactions_router)
app.include_router(profile_router)


# Home Route
@app.get("/")
def home():
    return {
        "success": True,
        "message": "Welcome to Bank Management System",
        "status": "Backend is Running"
    }


# Test Route
@app.get("/api/test")
def test_api():
    return {
        "success": True,
        "message": "Python Backend Connected Successfully!"
    }


# Database Test Route
@app.get("/api/database-test")
def database_test():
    try:
        from sqlalchemy import text

        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "success": True,
            "message": "MySQL Database Connected Successfully!"
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }
