
import json
from pathlib import Path

DATA_FILE = Path("data/schemes_v1.json")

REQUIRED_FIELDS = {
    "id",
    "name",
    "category",
    "eligibility",
    "benefits",
    "documents_required",
    "official_url",
    "search_text"
}

def validate_dataset():

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        schemes = json.load(file)

    errors = []
    ids = []
    names = []

    for index, scheme in enumerate(schemes):

        missing = REQUIRED_FIELDS - scheme.keys()

        if missing:
            errors.append(
                f"Entry {index}: Missing fields {missing}"
            )

        scheme_id = scheme.get("id")
        name = scheme.get("name")

        if scheme_id in ids:
            errors.append(f"Duplicate ID: {scheme_id}")
        else:
            ids.append(scheme_id)

        if name in names:
            errors.append(f"Duplicate name: {name}")
        else:
            names.append(name)

        for field in REQUIRED_FIELDS:
            value = scheme.get(field)

            if value is None or value == "":
                errors.append(
                    f"{scheme_id}: Empty field {field}"
                )

    print("Total schemes:", len(schemes))
    print("Unique IDs:", len(set(ids)))

    if errors:
        print("\nValidation errors:")
        for error in errors:
            print("-", error)
    else:
        print("\nDataset validation successful!")

if __name__ == "__main__":
    validate_dataset()
