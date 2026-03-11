import ollama


def generate_email(subject, tone, purpose, sender_name, recipient_name, context):

    prompt = f"""
    Write a {tone} email from {sender_name} to {recipient_name} regarding "{context}".

    Subject: {subject}

    Purpose:
    {purpose}
    """

    response = ollama.chat(
        model="llama3",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response["message"]["content"]