# Requirements and design

## Description

DIU Lost and Found is a browser-based portal for Daffodil International University. Students and staff can report an item they lost or found on campus, search what others have reported, and prepare a claim slip to collect a found item from the lost and found desk. The people at the desk use an admin page to manage reports and check claims.

## Objectives

1. Give the campus one place to report and look for lost items.
2. Make a match quick to find with search, filters and sorting.
3. Help the right owner get the item back without showing anyone's contact details.
4. Work equally well on a phone and on a computer.

## Functional requirements

| No. | The system shall... | Screen |
|---|---|---|
| FR1 | show the number of lost, found and returned items, each linked to its listings, and the newest reports | Home |
| FR2 | list every reported item with its category, location, date and status | Item Listings |
| FR3 | search items by text and filter them by status, category and location, without reloading the page | Item Listings |
| FR4 | sort items by date or title | Item Listings |
| FR5 | let a user report a lost or found item, with an optional photo | Report Item |
| FR6 | check every form field and explain each mistake next to the field | Report Item, Claim Item |
| FR7 | let an owner claim a found item, print a claim slip for the desk and open it again in the same browser | Claim Item |
| FR8 | keep reports and claims in a shared database, so every visitor sees the same items | All |
| FR9 | let the admin log in and out | Admin login |
| FR10 | show the admin all reports and claims, with search and a status filter for reports | Admin |
| FR11 | let the admin mark an item as returned or hide it, and undo both | Admin |
| FR12 | let the admin delete a report and its claims | Admin |

## Non-functional requirements

- Usable from 360 px wide phones up to desktop screens.
- Usable with a keyboard, with visible focus and labelled controls.
- Runs on a local computer with PHP and a connection to the database.
- Shows claims, with names and student IDs, only to a logged-in admin.
- Checks every value on the server as well as in the browser.

## Out of scope

Accounts for students, editing a report after sending it, and messages between finder and owner.

## Design

- [Architecture diagram](architecture.svg)
- [Wireframes](wireframes.svg)

### Database

Defined in [`database/schema.sql`](../database/schema.sql).

| Table | Holds | Main columns |
|---|---|---|
| `items` | Everything reported | `type` (lost or found), `status` (open or returned), `title`, `category`, `location`, `event_date`, `description`, `photo`, `is_hidden` |
| `claims` | Who says a found item is theirs | `item_id`, `name`, `student_id`, `proof`. One claim per student ID for each item |
| `admins` | Who can log in | `username`, `password_hash` |
| `sessions` | Admins who are logged in now | `id`, `data`, `last_activity` |
| `login_attempts` | Wrong passwords, to slow down guessing | `sender_hash`, `created_at` |

`type` and `status` are separate because an item is reported as lost or found, and later becomes returned.

### API

Every address answers with JSON, except the photo.

| Address | Method | Does |
|---|---|---|
| `api/items.php` | GET | Lists the visible items |
| `api/items.php` | POST | Adds a report |
| `api/photo.php?id=7` | GET | Returns the photo of one item |
| `api/claims.php` | POST | Adds a claim and returns the slip number |
| `api/session.php` | GET, POST, DELETE | Tells who is logged in, logs in, logs out |
| `api/admin-items.php` | GET, PATCH, DELETE | Lists, changes and deletes items. Admin only |
| `api/admin-claims.php` | GET | Lists all claims. Admin only |
