from pydantic import BaseModel

class EmailRequest(BaseModel):

    to_email: str
    subject: str
    tone: str
    purpose: str
    student_name: str = None
    faculty_name: str = None
    course_name: str = None
    sender_name: str = ""
    recipient_name: str = ""
    context: str = ""
    user_email: str = None
    user_password: str = None