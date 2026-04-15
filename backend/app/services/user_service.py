from typing import Optional
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from datetime import datetime

class UserService:
    @staticmethod
    async def get_user_by_uid(uid: str, token_data: dict = None) -> Optional[User]:
        """Lấy User từ db thông qua uid, nếu có token_data và không tồn tại db thì có thể tạo mới (tuỳ logic)."""
        users = User.find({"uid": uid})
        if users:
            # firestore trả về một danh sách (generator)
            for user in users:
                return user
                
        # Tự động tạo user database entry nếu dùng firebase auth và chưa có
        if token_data:
            user = User(
                uid=uid,
                email=token_data.get("email", ""),
                photo_url=token_data.get("picture", None),
                display_name=token_data.get("name", "New User")
            )
            user.save()
            return user
        return None

    @staticmethod
    async def update_user(uid: str, update_data: UserUpdate) -> Optional[User]:
        user = await UserService.get_user_by_uid(uid)
        if user:
            update_dict = update_data.model_dump(exclude_unset=True)
            for key, value in update_dict.items():
                setattr(user, key, value)
            user.updated_at = datetime.now()
            user.save()
            return user
        return None

user_service = UserService()
