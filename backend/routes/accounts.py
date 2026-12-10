from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from jose import jwt, JWTError
from pydantic import BaseModel
from typing import Literal
import secrets

from database import get_db
from models import User, Account
from routes.auth import SECRET_KEY, ALGORITHM

router = APIRouter(
    prefix="/api/accounts",
    tags=["Bank Accounts"]
)

security = HTTPBearer()


# Verify Login Token
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = db.query(User).filter(
        User.id == int(user_id)
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# Account Creation Request
class AccountCreate(BaseModel):
    account_type: Literal["Savings", "Current"]


# Generate Unique Account Number
def generate_account_number(db: Session):

    while True:
        account_number = str(
            secrets.randbelow(900000000000) + 100000000000
        )

        existing_account = db.query(Account).filter(
            Account.account_number == account_number
        ).first()

        if not existing_account:
            return account_number


# Create Bank Account
@router.post("/create")
def create_account(
    account_data: AccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    account_number = generate_account_number(db)

    new_account = Account(
        account_number=account_number,
        account_type=account_data.account_type,
        balance=0.0,
        user_id=current_user.id
    )

    try:
        db.add(new_account)
        db.commit()
        db.refresh(new_account)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Account creation failed. Please try again."
        )

    return {
        "success": True,
        "message": "Bank account created successfully",
        "account": {
            "id": new_account.id,
            "account_number": new_account.account_number,
            "account_type": new_account.account_type,
            "balance": new_account.balance
        }
    }


# Get Logged-in User Accounts
@router.get("/my-accounts")
def get_my_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    accounts = db.query(Account).filter(
        Account.user_id == current_user.id
    ).all()

    return {
        "success": True,
        "total_accounts": len(accounts),
        "accounts": [
            {
                "id": account.id,
                "account_number": account.account_number,
                "account_type": account.account_type,
                "balance": account.balance
            }
            for account in accounts
        ]
    }


# Get Account Details
@router.get("/{account_id}")
def get_account_details(
    account_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    account = db.query(Account).filter(
        Account.id == account_id,
        Account.user_id == current_user.id
    ).first()

    if not account:
        raise HTTPException(
            status_code=404,
            detail="Bank account not found"
        )

    return {
        "success": True,
        "account": {
            "id": account.id,
            "account_number": account.account_number,
            "account_type": account.account_type,
            "balance": account.balance
        }
    }
