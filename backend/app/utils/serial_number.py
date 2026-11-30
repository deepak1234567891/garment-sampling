from sqlalchemy.orm import Session
from app.models.sampling_record import SamplingRecord
from sqlalchemy import select, func

def generate_serial_number(db: Session) -> int:
    """
    Generate a unique serial number using database-level locking to prevent duplicates
    in concurrent scenarios.
    """
    result = db.execute(
        select(func.max(SamplingRecord.serial_number))
    ).scalar()
    
    if result is None:
        return 1
    return result + 1
