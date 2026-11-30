/* ------------------
   src/worker.js
   Runs on Cloudflare. It serves the website's pages and handles the
   "Get started" form: it checks what was sent, emails it to you, and
   sends the visitor to the thank-you page.
------------------- */

import { EmailMessage } from "cloudflare:email"

// Longest answer accepted for each form field, so nobody can send a huge message
const LIMITS = {
    name: 100,
    organization: 150,
    email: 200,
    phone: 40,
    "contact-method": 30,
    "organization-type": 60,
    "current-website": 300,
    budget: 60,
    timeline: 60,
    message: 5000,
};

export default {
    /* Entry point: Cloudflare calls this for every request to the site.
       A form submission to /api/contact goes to handleContact. Everything
       else (pages, styles, images) is served from the site's files. */
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/api/contact") {
            if (request.method !== "POST") {
                return new Response("Method not allowed", { status: 405, headers: { Allow: "POST"} });
            }
            return handleContact(request, env);
        }

        return env.ASSETS.fetch(request);
    },
};

/* Handles one "Get Started" submission: reads the form, stops spam bots, checks the required fields,
   emails the request to you, then sends the visitor to the thank-you page (or back to  the form if
   something was missing). */
async function handleContact(request, env) {
    let form;
    try {
        form = await request.formData();
    } catch {
        return redirect(request, "/start.html?error=form");
    }

    /* Spam check: the "bot-field" box is hidden from people, so only bots fill it in. Pretend it worked
       so the bot doesn't try again. */
    if (clean(form.get("bot-field"), 100)) {
        return redirect(request, "/thanks.html");
    }

    const data = {};
    for (const [field, max] of Object.entries(LIMITS)) {
        data[field] = clean(form.get(field), max);
    }

    // Checkboxes can have several answers, so they're collected as a list.
    const services = form.getAll("services").map((v) => clean(v, 60)).filter(Boolean);

    // Name, a real-looking email address, and message are required.
    if(!data.name || !isEmail(data.email) || !data.message) {
        return redirect(request, "/start.html?error=missing");
    }

    try {
        await sendEmail(env, data, services);
    } catch (err) {
        // Logs only that sending failed, never what the visitor typed.
        console.error("Contact email failed:", err && err.message);
        return redirect(request, "/start.html?error=send");
    }

    return redirect(request, "/thanks.html");
}

/* Builds a plain-text email from the answers and sends if through Cloudflare Email Routing. 
   "Reply" in your inbox goes straight to the visitor. */
async function sendEmail(env, data, services) {
    const from = env.CONTACT_FROM; // an address on ceaprojectdev.com
    const to = env.CONTACT_TO;     // your verified inbox

    const body = [
       "New request from the CEA Projects website",
    "",
    `Name:            ${data.name}`,
    `Organization:    ${data.organization || "-"}`,
    `Email:           ${data.email}`,
    `Phone:           ${data.phone || "-"}`,
    `Reach me by:     ${data["contact-method"] || "-"}`,
    `This is for:     ${data["organization-type"] || "-"}`,
    `Current website: ${data["current-website"] || "-"}`,
    `Needs:           ${services.length ? services.join(", ") : "-"}`,
    `Budget:          ${data.budget || "-"}`,
    `Timeline:        ${data.timeline || "-"}`,
    "",
    "Message:",
    data.message || "-",
  ].join("\r\n");

  const domain = from.split("@")[1];
  const raw = [
    `From: CEA Projects Website <${from}>`,
    `To: <${to}>`,
    `Reply-To: <${data.email}>`,
    `Subject: ${encodeHeader("New website request from " + data.name)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    body,
  ].join("\r\n");

  await env.SEND_EMAIL.send(new EmailMessage(from, to, raw));
}

/* Tidies one form answer: turns it into text, removes line breaks (which could be used to sneak
   extra email headers in), trims spaces, and cuts it to the allowed length. The message field keeps
   its line breaks. */
function clean(value, max) {
    if (typeof value !== "string") return "";
    const text = max > 1000
      ? value.replace(/\r\n?/g, "\n")
      : value.replace(/[\r\n]+/g, " ");
    return text.trim().slice(0, max);
}

// Simple check that an email address looks like name@domain.com.
function isEmail(value) {
    return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}

/* Email subjects must be plain ASCII. If the subject has other characters (like an accented name)
   this encodes it the way email programs expect.*/
function encodeHeader(text) {
    if (/^[\x20-\x7E]*$/.test(text)) return text;
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return `=?UTF-8?B?${btoa(binary)}?=`;
}

/* Sends the visitor's browser to another page on the site. 303 tells the 
   browser to load that page normally instead of re-sending the form. */
function redirect(request, path) {
    return Response.redirect(new URL(path, request.url).toString(), 303);
}
