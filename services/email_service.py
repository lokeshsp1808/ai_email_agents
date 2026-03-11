import smtplib
from email.mime.text import MIMEText
from config import SMTP_SERVER, SMTP_PORT


def send_email(to_email, subject, body, sender_email, sender_password):

    msg = MIMEText(body)

    msg["Subject"] = subject
    msg["From"] = sender_email
    msg["To"] = to_email

    with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT) as server:
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, to_email, msg.as_string())

    return "Email Sent Successfully"