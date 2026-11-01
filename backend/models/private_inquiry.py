from sqlalchemy import Column, DateTime, Integer, String, Text, func, text
from database import Base


class PrivateInquiry(Base):
    __tablename__ = "private_inquiries"

    id = Column(Integer, primary_key=True, index=True)
    # The existing database has separate required columns. The form's full name
    # is split by the API into first_name and last_name to preserve this schema.
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, nullable=False)
    message = Column(Text, nullable=True)
    source_page = Column(String(100), nullable=True)
    status = Column(String, nullable=False, server_default=text("'new'"))
    admin_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
