const form = document.querySelector(".contact-form");
const submit = form.querySelector("button");
const notice = form.querySelector('[role="status"]');
const headers = { "X-Showrunner-Key": form.dataset.publishableKey };
const unavailable = "We couldn’t connect. Please try again or email hello@admitonedesign.com.";

async function sendInquiry(event) {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  notice.textContent = "Sending your inquiry…";
  try {
    const definition = await fetch(form.action.replace(/\/submissions$/, ""), { headers });
    if (!definition.ok) throw new Error();
    const { fields } = (await definition.json()).data.form;
    const body = new FormData();
    const message = form.elements.message.value.trim();
    const values = {
      TEXT: form.elements.name.value.trim(),
      EMAIL: form.elements.email.value.trim(),
      SELECT: form.elements.interest.value,
      TEXTAREA: [form.dataset.topic, message].filter(Boolean).join("\n\n")
    };
    for (const [type, value] of Object.entries(values)) {
      const matches = fields.filter(field => field.type === type);
      if (matches.length !== 1 || !matches[0].inputName) throw new Error();
      if (!value || (type === "TEXTAREA" && !message)) {
        notice.textContent = "Please fill in all three fields.";
        submit.disabled = false;
        return;
      }
      body.set(matches[0].inputName, value);
    }
    const response = await fetch(form.action, { method: "POST", headers, body });
    const result = await response.json();
    if (!response.ok || !result.data?.submission?.id) {
      notice.textContent = result.error || unavailable;
      submit.disabled = false;
      return;
    }
    form.querySelectorAll("label, button").forEach(element => element.remove());
    notice.textContent = "Thanks! We received your inquiry and will follow up by email.";
    notice.focus();
  } catch {
    notice.textContent = unavailable;
    submit.disabled = false;
  }
}

form.addEventListener("submit", sendInquiry);
submit.disabled = !form.dataset.publishableKey;
if (submit.disabled) notice.textContent = unavailable;
