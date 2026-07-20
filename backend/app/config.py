from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    GROQ_API_KEY: str

    CHROMA_HOST: str = "localhost"
    CHROMA_PORT: int = 8001

    REDIS_URL: str = "redis://localhost:6379/0"

    EMAIL_HOST: str = "smtp.gmail.com"
    EMAIL_PORT: int = 587
    EMAIL_USER: str = ""
    EMAIL_PASS: str = ""
    EMAIL_FROM: str = "MeetGenius AI <noreply@meetgenius.ai>"

    ALLOWED_ORIGINS: str = "http://localhost:3000"
    MAX_UPLOAD_SIZE_MB: int = 500
    UPLOAD_DIR: str = "uploads"

    def get_allowed_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    class Config:
        env_file = ".env"


settings = Settings()
