from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from decimal import Decimal, ROUND_HALF_UP

from database import get_db
from models import Account, Transaction, User
from routes.accounts import get_current_user

router = APIRouter(
    prefix="/api/transactions",
    tags=["Bank Transactions"]
)


# Transaction Request Model
class TransactionRequest(BaseModel):
    account_id: int
    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )


# Deposit Money
@router.post("/deposit")
def deposit_money(
    data: TransactionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    amount = data.amount.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    try:
        # Find account belonging to logged-in user
        account = db.query(Account).filter(
            Account.id == data.account_id,
            Account.user_id == current_user.id
        ).with_for_update().first()

        if not account:
            raise HTTPException(
                status_code=404,
                detail="Bank account not found"
            )

        # Update balance
        new_balance = (
            Decimal(str(account.balance)) + amount
        )

        account.balance = float(new_balance)

        # Save transaction
        new_transaction = Transaction(
            transaction_type="Deposit",
            amount=float(amount),
            description="Money deposited successfully",
            account_id=account.id
        )

        db.add(new_transaction)
        db.commit()

        # Refresh database records
        db.refresh(account)
        db.refresh(new_transaction)

        return {
            "success": True,
            "message": "Money deposited successfully",
            "transaction": {
                "id": new_transaction.id,
                "type": "Deposit",
                "amount": float(amount),
                "account_number": account.account_number,
                "new_balance": account.balance,
                "date": new_transaction.date
            }
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Deposit failed. Please try again."
        )


# Withdraw Money
@router.post("/withdraw")
def withdraw_money(
    data: TransactionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    amount = data.amount.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    try:
        # Find account belonging to logged-in user
        account = db.query(Account).filter(
            Account.id == data.account_id,
            Account.user_id == current_user.id
        ).with_for_update().first()

        if not account:
            raise HTTPException(
                status_code=404,
                detail="Bank account not found"
            )

        current_balance = Decimal(str(account.balance))

        # Check sufficient balance
        if current_balance < amount:
            raise HTTPException(
                status_code=400,
                detail="Insufficient balance"
            )

        # Deduct amount
        new_balance = current_balance - amount
        account.balance = float(new_balance)

        # Save transaction
        new_transaction = Transaction(
            transaction_type="Withdrawal",
            amount=float(amount),
            description="Money withdrawn successfully",
            account_id=account.id
        )

        db.add(new_transaction)
        db.commit()

        # Refresh database records
        db.refresh(account)
        db.refresh(new_transaction)

        return {
            "success": True,
            "message": "Money withdrawn successfully",
            "transaction": {
                "id": new_transaction.id,
                "type": "Withdrawal",
                "amount": float(amount),
                "account_number": account.account_number,
                "new_balance": account.balance,
                "date": new_transaction.date
            }
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Withdrawal failed. Please try again."
        )


# Get Transaction History
@router.get("/history/{account_id}")
def transaction_history(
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

    transactions = db.query(Transaction).filter(
        Transaction.account_id == account_id
    ).order_by(
        Transaction.id.desc()
    ).all()

    return {
        "success": True,
        "account_number": account.account_number,
        "total_transactions": len(transactions),
        "transactions": [
            {
                "id": transaction.id,
                "type": transaction.transaction_type,
                "amount": transaction.amount,
                "description": transaction.description,
                "date": transaction.date
            }
            for transaction in transactions
        ]
    }
