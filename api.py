from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from models.email_model import EmailRequest

from services.ai_service import generate_email
from services.email_service import send_email
from services.classifier_service import classify_email
from utils.email_reader import read_inbox


app = FastAPI(
    title="AI Email Agent",
    description="Middleware API between User and LLM",
    version="1.0"
)

app.mount("/static", StaticFiles(directory="frontend"), name="static")

@app.get("/")
def home():
    return FileResponse("frontend/index.html")


@app.post("/generate-email")
def generate_email_api(request: EmailRequest):

    sender = request.sender_name or request.student_name or ""
    recipient = request.recipient_name or request.faculty_name or ""
    ctx = request.context or request.course_name or ""

    email_text = generate_email(
        request.subject,
        request.tone,
        request.purpose,
        sender,
        recipient,
        ctx
    )

    return {"generated_email": email_text}


@app.post("/send-email")
def send_email_api(request: EmailRequest):

    sender = request.sender_name or request.student_name or ""
    recipient = request.recipient_name or request.faculty_name or ""
    ctx = request.context or request.course_name or ""

    email_text = generate_email(
        request.subject,
        request.tone,
        request.purpose,
        sender,
        recipient,
        ctx
    )

    if not request.user_email or not request.user_password:
        return {"status": "error", "detail": "You must provide your Email and App Password to send emails."}

    try:
        result = send_email(
            request.to_email,
            request.subject,
            email_text,
            request.user_email,
            request.user_password
        )
        return {"status": result}
    except Exception as e:
        return {"status": "error", "detail": str(e)}


@app.get("/classify-emails")
def classify_emails():

    emails = read_inbox()

    classified = []

    for mail in emails:

        category = classify_email(mail)

        classified.append({
            "email": mail,
            "category": category
        })

    return classified