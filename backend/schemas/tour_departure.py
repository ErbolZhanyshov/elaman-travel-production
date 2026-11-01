from datetime import date

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TourDepartureCreate(BaseModel):
    start_date: date
    end_date: date
    is_active: bool = True

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("Аяктоо датасы башталуу датасынан мурда боло албайт.")
        return self


class TourDepartureResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tour_id: int
    start_date: date
    end_date: date
    is_active: bool