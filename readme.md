# PCF Controls

Custom controls for model-driven apps in Power Apps / Dynamics 365.

## Collapsible Section

Adds a clickable header to a form section. When a user clicks the header, the fields in that section are hidden or shown. This helps reduce visual clutter on forms with many fields.

- The header displays a label and a chevron icon that rotates when toggled
- Sections can start expanded or collapsed
- The control remembers its state during the session
- Fully keyboard accessible (Enter / Space to toggle)

### Configuration

| Property | Description |
|---|---|
| Section Label | Text shown on the clickable header |
| Section Name | Internal name of the form section (from the form editor) |
| Default Expanded | Whether the section starts open or closed |

## Field Validation

Displays a checklist that tracks which fields on the form still need to be filled in. When the user saves the form, incomplete fields trigger a notification at the top of the form.

- Shows a live summary: how many fields are left to complete
- Turns green with a checkmark when all fields are filled in
- On save, displays a notification listing every incomplete field
- Optionally shows completed fields with a strikethrough

### Configuration

| Property | Description |
|---|---|
| Field Config | A JSON list of fields to validate, each with a logical name and a display label |
| Show Completed Fields | Whether to also display fields that are already filled in |
