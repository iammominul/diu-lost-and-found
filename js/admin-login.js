// js/admin-login.js
// Admin login. The server checks the password and answers with a cookie that
// JavaScript can't read. After that the admin page opens.

const loginForm = document.getElementById('login-form');
const loginButton = loginForm.querySelector('[type="submit"]');
const formMessage = document.getElementById('form-message');

async function submitLogin(event) {
    event.preventDefault();
    formMessage.hidden = true;
    if (!checkForm(loginForm)) {
        return;
    }

    setSending(loginButton, true);
    try {
        await logIn(loginForm.elements.username.value.trim(), loginForm.elements.password.value);
        rememberAdmin(true);
        window.location.replace('admin.html');
    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.hidden = false;
        loginForm.elements.password.value = '';
        loginForm.elements.password.focus();
    }
    setSending(loginButton, false);
}

setUpValidation(loginForm);
loginForm.addEventListener('submit', submitLogin);

// Already logged in: go straight to the admin page
getSession().then(function (session) {
    rememberAdmin(Boolean(session.admin));
    if (session.admin) {
        window.location.replace('admin.html');
    }
}).catch(function (error) {
    formMessage.textContent = error.message;
    formMessage.hidden = false;
});
