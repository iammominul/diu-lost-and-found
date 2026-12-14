// js/navbar.js
// Opens and closes the sidebar on phones and tablets.
// On desktop the sidebar is always visible, so nothing here is needed.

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
