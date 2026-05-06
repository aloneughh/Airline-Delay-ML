from __future__ import annotations

import csv
import zlib
from pathlib import Path
from typing import Iterator


NUMERIC_COLUMNS = ("Flight", "Time", "Length", "DayOfWeek")


def time_bucket_label(minutes: float) -> str:
    hour = int(minutes) // 60
    if hour < 6:
        return "Late Night"
    if hour < 10:
        return "Morning Rush"
    if hour < 14:
        return "Midday"
    if hour < 18:
        return "Afternoon"
    if hour < 22:
        return "Evening"
    return "Night"


def day_name(day_number: int) -> str:
    names = {
        1: "Monday",
        2: "Tuesday",
        3: "Wednesday",
        4: "Thursday",
        5: "Friday",
        6: "Saturday",
        7: "Sunday",
    }
    return names.get(day_number, f"Day {day_number}")


def normalize_row(raw_row: dict[str, str]) -> dict[str, object]:
    flight = float(raw_row["Flight"])
    departure_time = float(raw_row["Time"])
    length = float(raw_row["Length"])
    airline = raw_row["Airline"].strip().upper()
    airport_from = raw_row["AirportFrom"].strip().upper()
    airport_to = raw_row["AirportTo"].strip().upper()
    day_of_week = int(float(raw_row["DayOfWeek"]))
    target = int(float(raw_row["Class"]))
    route = f"{airport_from}->{airport_to}"

    return {
        "Flight": flight,
        "Time": departure_time,
        "Length": length,
        "Airline": airline,
        "AirportFrom": airport_from,
        "AirportTo": airport_to,
        "DayOfWeek": day_of_week,
        "DayName": day_name(day_of_week),
        "TimeBucket": time_bucket_label(departure_time),
        "Route": route,
        "Target": target,
    }


def iterate_rows(dataset_path: Path) -> Iterator[dict[str, object]]:
    with dataset_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for raw_row in reader:
            if not raw_row:
                continue
            yield normalize_row(raw_row)


def stable_key(row: dict[str, object], salt: str = "") -> str:
    return "|".join(
        [
            salt,
            str(int(row["Flight"])),
            str(int(row["Time"])),
            str(int(row["Length"])),
            str(row["Airline"]),
            str(row["AirportFrom"]),
            str(row["AirportTo"]),
            str(int(row["DayOfWeek"])),
        ]
    )


def assign_split(row: dict[str, object]) -> str:
    key = stable_key(row)
    bucket = zlib.crc32(key.encode("utf-8")) % 5
    return "test" if bucket == 0 else "train"


def assign_train_subset(row: dict[str, object]) -> str:
    key = stable_key(row, salt="calibration")
    bucket = zlib.crc32(key.encode("utf-8")) % 5
    return "calibration" if bucket == 0 else "core_train"
