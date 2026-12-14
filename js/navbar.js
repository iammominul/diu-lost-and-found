// js/navbar.js
// The menu on every page. On phones and tablets it opens and closes.
// On desktop the sidebar is always visible.

// The menu says "Admin page" while an admin is logged in, and "Admin login"
// otherwise. This is only a label: the server checks the login on every request.
const ADMIN_KEY = 'diu-lost-found-admin';

function updateAdminLink() {
    let isLoggedIn = false;
    try {
        isLoggedIn = localStorage.getItem(ADMIN_KEY) === 'yes';
    } catch (error) {
        // Local Storage is turned off: keep "Admin login", which also works
    }
    const link = document.querySelector('.nav-admin');
    link.href = isLoggedIn ? 'admin.html' : 'admin-login.html';
    link.lastChild.textContent = isLoggedIn ? 'Admin page' : 'Admin login';
}

// Called by the admin pages after logging in or out
function rememberAdmin(isLoggedIn) {
    try {
        localStorage.setItem(ADMIN_KEY, isLoggedIn ? 'yes' : 'no');
    } catch (error) {
        return;
    }
    updateAdminLink();
}

function setUpSidebar() {
    const sidebar = document.getElementById('sidebar');
    const openButton = document.getElementById('menu-open');
    const closeButton = document.getElementById('menu-close');
    const backdrop = document.getElementById('sidebar-backdrop');
    const page = document.querySelector('.page');
    const desktop = window.matchMedia('(min-width: 1024px)');

    function setOpen(isOpen) {
        sidebar.classList.toggle('is-open', isOpen);
        backdrop.hidden = !isOpen;
        openButton.setAttribute('aria-expanded', String(isOpen));
        // While the menu covers the page, the page behind it can't be used
        page.inert = isOpen;
    }

    function closeMenu() {
        setOpen(false);
        openButton.focus();
    }

    openButton.addEventListener('click', function () {
        setOpen(true);
        closeButton.focus();
    });
    closeButton.addEventListener('click', closeMenu);
    backdrop.addEventListener('click', closeMenu);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
            closeMenu();
        }
    });

    // Turning a tablet sideways can switch to the desktop layout: reset the menu
    desktop.addEventListener('change', function () { setOpen(false); });
}

setUpSidebar();
updateAdminLink();
