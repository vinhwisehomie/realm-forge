from fastapi import APIRouter, Depends, HTTPException
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate
from app.services.user_service import user_service

router = APIRouter()

@router.get("/me", response_model=UserOut)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    """Lấy thông tin cá nhân của bản thân qua Token"""
    return current_user

@router.patch("/me", response_model=UserOut)
async def update_my_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user)
):
    """Cập nhật thông tin cấu hình cá nhân"""
    updated_user = await user_service.update_user(current_user.uid, user_update)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user
