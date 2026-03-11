import imaplib
import email
from config import EMAIL, PASSWORD, IMAP_SERVER


def read_inbox():

    mail = imaplib.IMAP4_SSL(IMAP_SERVER)

    mail.login(EMAIL, PASSWORD)

    mail.select("inbox")

    status, messages = mail.search(None, "ALL")

    email_ids = messages[0].split()

    emails = []

    for e_id in email_ids[-5:]:

        status, msg_data = mail.fetch(e_id, "(RFC822)")

        for response_part in msg_data:

            if isinstance(response_part, tuple):

                msg = email.message_from_bytes(response_part[1])

                subject = msg["subject"]

                emails.append(subject)

    return emails