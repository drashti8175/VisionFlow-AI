import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.config import settings


def send_reminder_email(to_email: str, task_description: str, deadline: str, assigned_to: str):
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"⏰ Reminder: {task_description[:50]}"
    msg["From"] = settings.EMAIL_FROM
    msg["To"] = to_email

    html = f"""
    <html><body>
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #4F46E5;">MeetGenius AI — Task Reminder</h2>
        <div style="background: #F3F4F6; padding: 20px; border-radius: 8px;">
            <p><strong>Task:</strong> {task_description}</p>
            <p><strong>Assigned To:</strong> {assigned_to}</p>
            <p><strong>Deadline:</strong> {deadline}</p>
        </div>
        <p style="color: #6B7280; font-size: 12px; margin-top: 20px;">
            Sent by MeetGenius AI — Your Intelligent Meeting Assistant
        </p>
    </div>
    </body></html>
    """
    msg.attach(MIMEText(html, "html"))

    with smtplib.SMTP(settings.EMAIL_HOST, settings.EMAIL_PORT) as server:
        server.starttls()
        server.login(settings.EMAIL_USER, settings.EMAIL_PASS)
        server.sendmail(settings.EMAIL_USER, to_email, msg.as_string())
