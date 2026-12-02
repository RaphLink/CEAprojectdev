/* --------------------
   main.js
-------------------- */


/* Phone menu: on small screens the links are hidden behind "Menu" button.
   Tapping the button adds or removes the "open" class on the header, which 
   styles.css uses to show or hide the links. aria-expanded tells screen readers
   whether the menu is currently open.
*/
(function () {
    var header = document.querySelector("header.site");
    var menu = document.querySelector(".menu");
    if (header && menu) {
        menu.addEventListener("click", function () {
            var open = header.classList.toggle("open");
            menu.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }
})();

/* Get Started page: if sending the form failed, the worker sends the visitor
   back to start.html?error=... . This shows a matching message above the form
   so they know what to fix. On every other page it does nothing. */
(function () {
    var box = document.getElementById("form-alert");
    if (!box) return;
    var error = new URLSearchParams(window.location.search).get("error");
    var messages = {
        missing: "Please fill in your name, a valid email address, and a short description of your project, then try again.",
        send: "Sorry, your request couldn't be sent just now. Please try again in a few minutes, or email me directly at aleitlein@ceaprojectdev.com",
        form: "Something went wrong reading the form. Please try again."
    };
    if (messages[error]) {
        box.textContent = messages[error];
        box.hidden = false;
    }
})();
