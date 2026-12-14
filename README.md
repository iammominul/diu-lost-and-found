# DIU Lost and Found

A campus lost and found portal for Daffodil International University. Report an item you lost or found, search what others have reported, and print a claim slip to collect a found item from the lost and found desk. An admin manages the reports.

**Live site:** https://sp3.mominulislam.com

**Try the admin page:** choose **Admin login** in the left menu and log in as `admin` with the password `test12345`.

Course project for CSE316 Software Project III, Department of CSE, DIU. This is a student project, not an official DIU service.

![Home page](docs/screenshots/home-desktop.png)

## Features

- **Search, filter and sort** the listings without reloading the page: by text, status, category and location. The number on each status button updates as you type.
- **Report a lost or found item** with a form that explains every mistake next to the field. New items appear in everyone's listings straight away.
- **Optional photo**, made smaller in the browser before it is sent. Items without a photo show a category icon.
- **Claim slip** for found items, ready to print and take to the desk with your ID card.
- **Admin page** behind a login: see all claims, mark items as returned, hide or delete reports.
- **Phone, tablet and desktop layouts**, with a slide-in menu on small screens.

## Screens

| Screen | File | Purpose |
|---|---|---|
| Home | `index.html` | Introduction, live counts and the newest reports |
| Item Listings | `items.html` | All items, with search, filters and details |
| Report Item | `report.html` | Form for a lost or found item |
| Claim Item | `claim.html` | Claim form and printable slip |
| Admin | `admin.html`, `admin-login.html` | Reports and claims, for the admin only |

| Item Listings | Report Item | Phone |
|---|---|---|
| ![Item Listings](docs/screenshots/listings-desktop.png) | ![Report Item](docs/screenshots/report-desktop.png) | ![Item Listings on a phone](docs/screenshots/listings-phone.png) |

| Admin login | Admin page |
|---|---|
| ![Admin login](docs/screenshots/admin-login-desktop.png) | ![Admin page](docs/screenshots/admin-desktop.png) |

## Technologies

- HTML5
- CSS3: grid, flexbox, custom properties and media queries
- JavaScript, without any framework
- PHP 8 for the server, without any framework
- PostgreSQL database on Neon
- Vercel for the live site
- Poppins and Roboto fonts and Font Awesome icons, included in `assets/`

## How to run

The live site needs only a browser. To run the project on your own Windows computer:

1. Install [XAMPP](https://www.apachefriends.org) in `C:\xampp`. Only its PHP is used, so nothing has to be started.
2. Put the file `.env` in the project folder. It holds the address of the database and is not in this repository because it contains a password. Group members have a copy. To use your own database instead, see below.
3. Double-click `start.bat`. It opens http://localhost:8000.

The admin login is `admin` with the password `test12345`. It is also shown on the login page, so the project can be presented and tried out. For real use, change the password with `database/create-admin.php` and remove the note from `admin-login.html`.

### With your own PostgreSQL database

1. Copy `.env.example` to `.env` and fill in the address of an empty database and any long random text as `HASH_KEY`.
2. Create the tables, the admin login and the 14 sample items:

   ```
   C:\xampp\php\php.exe -d extension=pdo_pgsql database/setup.php
   ```

### Without internet

The version tagged `static-version` has no server: it keeps the reports in the browser and opens with a double-click on `index.html`. It has no admin page.

## Project structure

```
index.html, items.html, report.html, claim.html, admin-login.html, admin.html
css/
  style.css             theme, layout and components
  print.css             the claim slip on paper
js/
  campus-data.js        categories, campus places and the desk
  api.js                all requests to the server
  item-list.js          search, filters and sorting
  item-details.js       details dialog
  report-form.js        sends a reported item
  form-validation.js    checks the form fields
  photo.js              shrinks the optional photo
  claim.js              claim form and slip
  admin.js, admin-login.js
  home.js, item-card.js, loading.js, dates.js, toast.js, navbar.js
api/                    addresses the pages call; they answer with JSON
  items.php             list items, add a report
  photo.php             one photo
  claims.php            add a claim
  session.php           log in and out
  admin-items.php       change or delete items (admin only)
  admin-claims.php      list claims (admin only)
backend/                shared PHP: database, login, checks, limits
database/               tables, sample items and setup scripts
assets/                 pictures, fonts and icons
docs/                   requirements, architecture diagram, wireframes, screenshots
start.bat               runs the site on your own computer
```

See [Requirements and design](docs/requirements.md) for the functional requirements, the [architecture diagram](docs/architecture.svg) and the [wireframes](docs/wireframes.svg).

## Security

- The server checks every value again, because checks in the browser can be skipped.
- SQL commands use prepared statements, and text from people is shown as plain text, so neither can run as code.
- Passwords are stored as hashes. The login cookie can't be read by JavaScript or used by other websites.
- Only a logged-in admin can see claims. Listings never show names or contact details.
- One network can send 20 reports and 20 claims an hour, and try 10 wrong passwords in 15 minutes.

## Limitations

- The admin login is public for the project demo, so anyone can open the admin page. Use made-up names and student IDs.
- Reports appear without being checked first. A wrong one stays visible until the admin hides it.
- People who report an item can't change it later. They have to ask the desk.
- A claim slip can be opened again only in the browser that made it.

## Group members

| Name | Student ID | Role | Contribution |
|---|---|---|---|
| Mominul Islam | 192-15-13156 | Architecture, DevOps, server (PHP API), database design | To be added |
| Md Abu Saim Sakib Afridi | 201-15-3355 | UI design, responsive layout | To be added |
| Md. Mayen | 024-222000-5101525 | UX, forms and their messages | To be added |
| Maidul Islam Moni | 201-15-14136 | Testing on phones, tablets and browsers | To be added |
| Mst. Sweety Akter | 221-15-4833 | Debugging, claim form and printable slip | To be added |

The role is the area a member is responsible for and presents. The contribution lists the work a member has finished.
