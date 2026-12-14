# DIU Lost and Found

A campus lost and found portal for Daffodil International University. Report an item you lost or found, search what others have reported, and print a claim slip to collect a found item from the lost and found desk.

Course project for CSE316 Software Project III, Department of CSE, DIU. This is a student project, not an official DIU service.

![Home page](docs/screenshots/home-desktop.png)

## Features

- **Search, filter and sort** the listings without reloading the page: by text, status, category and location. The number on each status button updates as you type.
- **Report a lost or found item** with a form that explains every mistake next to the field. New items appear in the listings straight away.
- **Optional photo**, made smaller in the browser before it is saved. Items without a photo show a category icon.
- **Mark as returned** for items you reported, with Undo.
- **Claim slip** for found items, ready to print and take to the desk with your ID card.
- **Phone, tablet and desktop layouts**, with a slide-in menu on small screens.

## Screens

| Screen | File | Purpose |
|---|---|---|
| Home | `index.html` | Introduction, live counts and the newest reports |
| Item Listings | `items.html` | All items, with search, filters and details |
| Report Item | `report.html` | Form for a lost or found item |
| Claim Item | `claim.html` | Claim form and printable slip |

| Item Listings | Report Item | Phone |
|---|---|---|
| ![Item Listings](docs/screenshots/listings-desktop.png) | ![Report Item](docs/screenshots/report-desktop.png) | ![Item Listings on a phone](docs/screenshots/listings-phone.png) |

## Technologies

- HTML5
- CSS3: grid, flexbox, custom properties and media queries
- JavaScript, without any framework
- Browser Local Storage for saving reports and claims
- Poppins and Roboto fonts and Font Awesome icons, included in `assets/`

## How to run

No installation, server or internet connection is needed.

1. Download or clone this repository.
2. Open `index.html` in Chrome or Edge.

While editing the code, the Live Server extension for VS Code is handy: right-click `index.html` and choose **Open with Live Server**. The page then reloads after every change.

The first visit starts with 14 sample items. To go back to them later, use **Reset to the sample items** at the bottom of the Item Listings page.

## Project structure

```
index.html, items.html, report.html, claim.html
css/
  style.css             theme, layout and components
  print.css             the claim slip on paper
js/
  campus-data.js        categories, campus places and the desk
  sample-data.js        items shown on the first visit
  storage.js            reads and writes Local Storage
  item-list.js          search, filters and sorting
  item-details.js       details dialog, Mark as returned and Undo
  report-form.js        adds a reported item
  form-validation.js    checks the form fields
  photo.js              shrinks the optional photo
  claim.js              claim form and slip
  home.js, item-card.js, dates.js, toast.js, navbar.js
assets/                 pictures, fonts and icons
docs/                   requirements, architecture diagram, wireframes, screenshots
```

See [Requirements and design](docs/requirements.md) for the functional requirements, the [architecture diagram](docs/architecture.svg) and the [wireframes](docs/wireframes.svg).

## Limitations

Reports are saved only in the browser that made them, so other people and devices don't see them. There are no user accounts. Sharing reports across the campus would need a server and a database.

## Group members

| Name | Student ID | Contribution |
|---|---|---|
| Mominul Islam | 192-15-13156 | To be added |
| Md Abu Saim Sakib Afridi | 201-15-3355 | To be added |
| Md. Mayen | 024-222000-5101525 | To be added |
| Maidul Islam Moni | 201-15-14136 | To be added |
| Mst. Sweety Akter | 221-15-4833 | To be added |
