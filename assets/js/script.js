const contactForm = document.querySelector('#contact-form');
contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const message = String(data.get('message') || '').trim();
  const status = document.querySelector('#draft-status');
  if (!name || !email || !message) {
    status.textContent = 'Please fill in all three fields.';
    return;
  }
  const subject = encodeURIComponent('Portfolio inquiry from ' + name);
  const body = encodeURIComponent(message + '\r\n\r\n' + name + '\r\n' + email);
  status.textContent = 'If your email app does not open, use the direct email link.';
  window.location.href = 'mailto:timshatel@gmail.com?subject=' + subject + '&body=' + body;
});
const copyEmail = document.querySelector('#copy-email');
copyEmail?.addEventListener('click', async () => {
  const address = document.querySelector('a[href^="mailto:"]');
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    status.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Email address selected. Use your browser’s Copy action.';
  }
});
