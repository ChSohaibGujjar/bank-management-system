from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import get_db
from models import User
from routes.accounts import get_current_user

router = APIRouter(
    prefix="/api/profile",
    tags=["User Profile"]
)


# Profile Update Request
class ProfileUpdate(BaseModel):
    full_name: str
    phone: str | None = None


# Get User Profile
@router.get("/")
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "success": True,
        "message": "Profile loaded successfully",
        "profile": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "phone": current_user.phone
        }
    }


# Update User Profile
@router.put("/")
def update_profile(
    profile_data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    full_name = profile_data.full_name.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name cannot be empty"
        )

    current_user.full_name = full_name
    current_user.phone = profile_data.phone

    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "message": "Profile updated successfully",
        "profile": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "phone": current_user.phone
        }
    }
