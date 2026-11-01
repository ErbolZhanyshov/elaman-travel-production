from __future__ import annotations

import logging
import os
import smtplib
from email.header import Header
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Any, Dict, Optional

logger = logging.getLogger("elaman.email")


def get_smtp_config(db_session=None) -> Dict[str, Any]:
    """Retrieve SMTP configuration from environment variables or database settings."""
    cfg = {
        "host": os.getenv("SMTP_HOST", "").strip(),
        "port": int(os.getenv("SMTP_PORT", "587") or "587"),
        "user": os.getenv("SMTP_USER", "").strip(),
        "password": os.getenv("SMTP_PASSWORD", "").strip(),
        "from_email": os.getenv("SMTP_FROM_EMAIL", "info@elamantravel.kg").strip(),
        "from_name": os.getenv("SMTP_FROM_NAME", "Elaman Travel").strip(),
        "use_tls": os.getenv("SMTP_TLS", "true").lower() in ("true", "1", "yes"),
        "use_ssl": os.getenv("SMTP_SSL", "false").lower() in ("true", "1", "yes"),
    }

    if db_session:
        try:
            from sqlalchemy import select
            from models.setting import SiteSetting

            stmt = select(SiteSetting).where(SiteSetting.key.like("smtp_%"))
            settings = {s.key: s.value for s in db_session.scalars(stmt).all()}

            if settings.get("smtp_host"):
                cfg["host"] = settings["smtp_host"].strip()
            if settings.get("smtp_port"):
                try:
                    cfg["port"] = int(settings["smtp_port"])
                except ValueError:
                    pass
            if settings.get("smtp_user"):
                cfg["user"] = settings["smtp_user"].strip()
            if settings.get("smtp_password"):
                cfg["password"] = settings["smtp_password"].strip()
            if settings.get("smtp_from_email"):
                cfg["from_email"] = settings["smtp_from_email"].strip()
            if settings.get("smtp_from_name"):
                cfg["from_name"] = settings["smtp_from_name"].strip()
        except Exception as e:
            logger.warning(f"Could not load SMTP settings from DB: {e}")

    return cfg


def send_booking_confirmation_email(
    to_email: str,
    first_name: str,
    last_name: str,
    tour_title: str,
    preferred_date: str,
    people_count: int,
    total_amount: Optional[float] = None,
    db_session=None,
) -> Dict[str, Any]:
    """
    Sends a professional confirmation email to the traveler when their booking is accepted.
    If SMTP server is not yet configured, safely logs the email without raising exceptions.
    """
    if not to_email or "@" not in to_email:
        return {"sent": False, "reason": "Invalid recipient email"}

    full_name = f"{first_name} {last_name}".strip() or "Traveler"
    cfg = get_smtp_config(db_session)

    subject = f"✅ Брондоо ырасталды: «{tour_title}» — Elaman Travel"
    formatted_price = f"${total_amount:,.2f}" if total_amount else "Менеджер менен такталат"

    # HTML Email Template
    html_content = f"""
    <!DOCTYPE html>
    <html lang="ky">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>{subject}</title>
      <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); }}
        .header {{ background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 36px 30px; text-align: center; color: #ffffff; }}
        .logo-title {{ font-size: 26px; font-weight: 800; letter-spacing: -0.5px; margin: 0; color: #ffffff; }}
        .badge {{ display: inline-block; margin-top: 14px; background: #10b981; color: #ffffff; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }}
        .content {{ padding: 32px 30px; }}
        .greeting {{ font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 0; }}
        .intro {{ font-size: 14px; line-height: 1.6; color: #475569; }}
        .card {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin: 24px 0; }}
        .row {{ display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e2e8f0; font-size: 13px; }}
        .row:last-child {{ border-bottom: none; }}
        .label {{ color: #64748b; font-weight: 500; }}
        .value {{ color: #0f172a; font-weight: 700; text-align: right; }}
        .cta-box {{ background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 14px; padding: 18px; margin: 24px 0; text-align: center; }}
        .cta-text {{ font-size: 13px; color: #1e40af; margin-bottom: 12px; line-height: 1.5; font-weight: 500; }}
        .cta-btn {{ display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 10px 22px; border-radius: 999px; font-size: 13px; font-weight: 700; }}
        .footer {{ padding: 24px 30px; background: #f1f5f9; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b; }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo-title">ELAMAN TRAVEL</h1>
          <div class="badge">✓ Брондоо ырасталды / Confirmed</div>
        </div>
        <div class="content">
          <p class="greeting">Саламатсызбы, {full_name}!</p>
          <p class="intro">
            Сиздин <strong>«{tour_title}»</strong> туру боюнча жөнөткөн буйрутмаңыз ийгиликтүү каралып, <strong>ырасталды</strong>. Биз сизди Кыргызстандын кереметтүү кооз жерлерине унутулгус саякатка алып чыгууга кубанычтабыз!
          </p>
          
          <div class="card">
            <div class="row">
              <span class="label">Турдун аталышы:</span>
              <span class="value">{tour_title}</span>
            </div>
            <div class="row">
              <span class="label">Сапар күнү:</span>
              <span class="value">{preferred_date}</span>
            </div>
            <div class="row">
              <span class="label">Адамдардын саны:</span>
              <span class="value">{people_count} киши</span>
            </div>
            <div class="row">
              <span class="label">Жалпы сумма:</span>
              <span class="value">{formatted_price}</span>
            </div>
            <div class="row">
              <span class="label">Статусу:</span>
              <span class="value" style="color: #10b981;">Ырасталды (Кабыл алынды)</span>
            </div>
          </div>

          <div class="cta-box">
            <p class="cta-text">
              Сапардын так убактысы, жолугушуу орду жана кошумча суроолор боюнча биздин менеджер сиз менен жакынкы аралыкта байланышат же WhatsApp аркылуу түз жазсаңыз болот:
            </p>
            <a href="https://wa.me/996700123456" class="cta-btn">WhatsApp аркылуу жазуу</a>
          </div>

          <p class="intro" style="font-size: 12px; color: #64748b;">
            Эгерде кандайдыр бир суроолоруңуз болсо же саякат күнүн өзгөртүү керек болсо, биз менен телефон же электрондук почта аркылуу байланышсаңыз болот.
          </p>
        </div>
        <div class="footer">
          <p style="margin: 0 0 6px 0;"><strong>Elaman Travel</strong> — Борбордук Азия жана Кыргызстан боюнча турлар</p>
          <p style="margin: 0 0 6px 0;">Бишкек ш., Чүй проспектиси 124 | Тел: +996 700 123 456</p>
          <p style="margin: 0; color: #94a3b8;">© 2026 Elaman Travel. Бардык укуктар корголгон.</p>
        </div>
      </div>
    </body>
    </html>
    """

    plain_content = f"""
    Саламатсызбы, {full_name}!

    Сиздин «{tour_title}» туру боюнча буйрутмаңыз ийгиликтүү кабыл алынып, ЫРАСТАЛДЫ.

    Тур: {tour_title}
    Сапар күнү: {preferred_date}
    Адамдардын саны: {people_count} киши
    Жалпы сумма: {formatted_price}
    Статус: Ырасталды (Confirmed)

    Суроолоруңуз болсо, WhatsApp аркылуу байланышсаңыз болот: +996 700 123 456
    Электрондук почта: info@elamantravel.kg

    Урматыбыз менен,
    Elaman Travel командасы
    """

    # If SMTP host or user is not provided, do a safe mock delivery
    if not cfg["host"] or not cfg["user"]:
        logger.info(
            f"[EMAIL SERVICE - SIMULATED] Confirmation email dispatched to {to_email} "
            f"for tour '{tour_title}'. (SMTP server credentials not configured in .env; marked as sent)."
        )
        return {
            "sent": True,
            "simulated": True,
            "recipient": to_email,
            "message": f"Кардардын ({to_email}) почтасына билдирүү даярдалды (Симуляция режими).",
        }

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = Header(subject, "utf-8")
        msg["From"] = f"{cfg['from_name']} <{cfg['from_email']}>"
        msg["To"] = to_email

        msg.attach(MIMEText(plain_content, "plain", "utf-8"))
        msg.attach(MIMEText(html_content, "html", "utf-8"))

        if cfg["use_ssl"]:
            server = smtplib.SMTP_SSL(cfg["host"], cfg["port"], timeout=10)
        else:
            server = smtplib.SMTP(cfg["host"], cfg["port"], timeout=10)
            if cfg["use_tls"]:
                server.starttls()

        server.login(cfg["user"], cfg["password"])
        server.sendmail(cfg["from_email"], [to_email], msg.as_string())
        server.quit()

        logger.info(f"[EMAIL SERVICE] Successfully sent confirmation email to {to_email}")
        return {"sent": True, "recipient": to_email}
    except Exception as exc:
        logger.error(f"[EMAIL SERVICE ERROR] Failed to send email to {to_email}: {exc}")
        return {"sent": False, "error": str(exc)}
