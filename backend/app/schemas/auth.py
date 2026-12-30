from pydantic import BaseModel, ConfigDict

from app.core.permissions import Role


class RegisterRequest(BaseModel):
    email: str
    full_name: str
    password: str
    role: Role = Role.MARKETING_USER


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
