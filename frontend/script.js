// Tab Switching Logic
function switchTab(tabId) {
    // Nav styles
    document.querySelectorAll('.nav-links li').forEach(el => el.classList.remove('active'));
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Content panels
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.getElementById(tabId).classList.remove('hidden');
}

// Generate Email (Call LLM API)
async function generateEmail() {
    const targetEmail = document.getElementById('targetEmail').value;
    const subject = document.getElementById('subject').value;
    const purpose = document.getElementById('purpose').value;
    const tone = document.getElementById('tone').value;

    if (!targetEmail || !subject || !purpose) {
        showToast("Please fill in all required fields (*)", "error");
        return;
    }

    const payload = {
        to_email: targetEmail,
        subject: subject,
        tone: tone,
        purpose: purpose,
        sender_name: document.getElementById('senderName').value,
        recipient_name: document.getElementById('recipientName').value,
        context: document.getElementById('context').value
    };

    const btn = document.querySelector('.generate-btn');
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');

    // UI Loading state
    text.classList.add('hidden');
    loader.classList.remove('hidden');
    btn.disabled = true;

    try {
        const response = await fetch('/generate-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            const previewArea = document.getElementById('aiGeneratedEmail');
            previewArea.value = data.generated_email;
            previewArea.removeAttribute('readonly'); // allow user edits before sending
            document.getElementById('sendBtn').disabled = false;
            showToast("Draft generated successfully!", "success");
        } else {
            showToast(data.detail || "Error generating email", "error");
        }
    } catch (e) {
        showToast("Server connection failed.", "error");
        console.error(e);
    } finally {
        // Reset UI
        text.classList.remove('hidden');
        loader.classList.add('hidden');
        btn.disabled = false;
    }
}

// Send Email via SMTP
async function sendEmail() {
    const userEmail = document.getElementById('userEmail').value;
    const userPassword = document.getElementById('userPassword').value;

    if (!userEmail || !userPassword) {
        showToast("Please provide your Google email and App Password to send.", "error");
        return;
    }

    const payload = {
        to_email: document.getElementById('targetEmail').value,
        subject: document.getElementById('subject').value,
        tone: document.getElementById('tone').value,
        purpose: document.getElementById('purpose').value,
        sender_name: document.getElementById('senderName').value,
        recipient_name: document.getElementById('recipientName').value,
        context: document.getElementById('context').value,
        user_email: userEmail,
        user_password: userPassword
    };

    const btn = document.getElementById('sendBtn');
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');

    text.classList.add('hidden');
    loader.classList.remove('hidden');
    btn.disabled = true;

    try {
        const response = await fetch('/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            showToast("Email sent successfully via SMTP!", "success");
        } else {
            showToast(data.detail || "Error sending email", "error");
        }
    } catch (e) {
        showToast("Failed to send email.", "error");
    } finally {
        text.classList.remove('hidden');
        loader.classList.add('hidden');
        btn.disabled = false;
    }
}

// Classify Inbox Emails
async function loadClassifications() {
    const list = document.getElementById('emailList');
    const btnText = document.getElementById('classifyBtnText');
    const loader = document.getElementById('classifyLoader');

    btnText.classList.add('hidden');
    loader.classList.remove('hidden');

    try {
        const response = await fetch('/classify-emails');
        const data = await response.json();

        if (data.length === 0) {
            list.innerHTML = `<div class="empty-state"><p>No new emails found in inbox.</p></div>`;
            return;
        }

        list.innerHTML = ''; // clear existing
        data.forEach(item => {
            const card = document.createElement('div');
            card.className = 'email-card';

            // Clean category text
            const catClass = item.category.replace(/[^a-zA-Z]/g, '');

            card.innerHTML = `
                <span class="email-cat-badge cat-${catClass}">${item.category}</span>
                <p>${item.email}</p>
            `;
            list.appendChild(card);
        });

        showToast("Inbox scanned successfully", "success");
    } catch (e) {
        showToast("Failed to fetch emails for classification", "error");
        console.error(e);
    } finally {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
    }
}

// Utilities
function copyToClipboard() {
    const text = document.getElementById('aiGeneratedEmail').value;
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        showToast("Copied to clipboard!", "success");
    });
}

function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? '✅' : '❌';
    toast.innerHTML = `<span>${icon}</span> <p>${message}</p>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
