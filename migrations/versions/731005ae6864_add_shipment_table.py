"""add shipment table

Revision ID: 731005ae6864
Revises: 94157405b401
Create Date: 2026-12-16 13:07:07.374994

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '731005ae6864'
down_revision: Union[str, Sequence[str], None] = '94157405b401'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
