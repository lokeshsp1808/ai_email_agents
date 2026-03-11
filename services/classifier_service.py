import ollama

def classify_email(email_text):

    prompt = f"""
Classify this email into one category:

Primary
Promotions
Spam
Important

Email:
{email_text}
"""

    response = ollama.chat(
        model="llama3",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response["message"]["content"]