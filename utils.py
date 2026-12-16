from datetime import UTC, datetime, timedelta
from uuid import uuid4

import jwt

from database.config import security_settings


def generate_access_token(
    data: dict,
    expiry: timedelta = timedelta(seconds=21600),
) -> str:
    return jwt.encode(
        payload={
            **data,
            "exp": datetime.now(UTC) + expiry,
            "jti": uuid4().hex,
        },
        algorithm=security_settings.JWT_ALGORITHM,
        key=security_settings.JWT_SECRET,
    )


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(
            jwt=token,
            key=security_settings.JWT_SECRET,
            algorithms=[security_settings.JWT_ALGORITHM],
        )
    except jwt.PyJWTError:
        return None
