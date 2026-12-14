# Requirements and design

## Description

DIU Lost and Found is a browser-based portal for Daffodil International University. Students and staff can report an item they lost or found on campus, search what others have reported, and prepare a claim slip to collect a found item from the lost and found desk.

## Objectives

1. Give the campus one place to report and look for lost items.
2. Make a match quick to find with search, filters and sorting.
3. Help the right owner get the item back without showing anyone's contact details.
4. Work equally well on a phone and on a computer.

## Functional requirements

| No. | The system shall... | Screen |
|---|---|---|
| FR1 | show the number of lost, found and returned items, and the newest reports | Home |
| FR2 | list every reported item with its category, location, date and status | Item Listings |
| FR3 | search items by text and filter them by status, category and location, without reloading the page | Item Listings |
| FR4 | sort items by date or title | Item Listings |
| FR5 | let a user report a lost or found item, with an optional photo | Report Item |
| FR6 | check every form field and explain each mistake next to the field | Report Item, Claim Item |
| FR7 | let the person who reported an item mark it as returned, and undo that | Item Listings |
| FR8 | let an owner claim a found item and print a claim slip for the desk | Claim Item |
| FR9 | keep reports and claims after the page is closed | All |

## Non-functional requirements

- Usable from 360 px wide phones up to desktop screens.
- Usable with a keyboard, with visible focus and labelled controls.
- Runs on a local computer without a server, database or internet connection.

## Out of scope

User accounts, an admin area, and sharing reports between devices. Reports are stored in the browser that created them.

## Design

- [Architecture diagram](architecture.svg)
- [Wireframes](wireframes.svg)

### Item data

| Field | Example | Notes |
|---|---|---|
| `id` | `item-7` | Unique |
| `type` | `lost` or `found` | How the item was reported |
| `status` | `open` or `returned` | Every item starts as open |
| `title`, `description` | Black umbrella | Text from the form |
| `category`, `location` | `umbrella`, `library` | Keys from `js/campus-data.js` |
| `date` | `2026-12-10` | The day it was lost or found |
| `photo` | image data or empty | Optional |
| `isMine` | `true` | Reported in this browser |
