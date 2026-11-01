from datetime import datetime, date, timedelta
from database import SessionLocal, engine, Base
from models.tour import Tour
from models.booking import Booking
from models.private_inquiry import PrivateInquiry
from models.review import Review
from models.setting import SiteSetting
from models.faq import FAQ

# Ensure all tables exist in PostgreSQL
Base.metadata.create_all(bind=engine)

with SessionLocal() as db:
    # 1. Tours check
    tours = db.query(Tour).all()
    print(f"Found {len(tours)} tours in PostgreSQL")

    if tours:
        # Seed Bookings if empty
        if db.query(Booking).count() == 0:
            sample_bookings = [
                Booking(tour_id=tours[0].id, first_name="Michael", last_name="Schmidt", phone="+49 170 1234567", email="michael.s@gmail.com", preferred_date=date.today() + timedelta(days=12), people_count=2, message="We need an English-speaking guide and airport pick-up.", status="confirmed", created_at=datetime.utcnow() - timedelta(days=45)),
                Booking(tour_id=tours[1].id, first_name="Sophie", last_name="Laurent", phone="+33 612 345678", email="sophie.l@orange.fr", preferred_date=date.today() + timedelta(days=20), people_count=4, message="Family trip. 2 adults and 2 teenagers.", status="confirmed", created_at=datetime.utcnow() - timedelta(days=32)),
                Booking(tour_id=tours[2].id, first_name="Александр", last_name="Иванов", phone="+7 916 5550123", email="a.ivanov@mail.ru", preferred_date=date.today() + timedelta(days=5), people_count=2, message="Интересует проживание в юрте на Сон-Куле.", status="confirmed", created_at=datetime.utcnow() - timedelta(days=18)),
                Booking(tour_id=tours[0].id, first_name="Emily", last_name="Watson", phone="+44 7911 123456", email="emily.watson@gmail.com", preferred_date=date.today() + timedelta(days=15), people_count=1, message="Solo traveler seeking private trekking extension.", status="pending", created_at=datetime.utcnow() - timedelta(days=3)),
                Booking(tour_id=tours[3].id, first_name="Дмитрий", last_name="Кузнецов", phone="+7 903 7778899", email="kuznetsov.d@yandex.ru", preferred_date=date.today() + timedelta(days=28), people_count=3, message="Шелковый путь: Самарканд и Бухара.", status="pending", created_at=datetime.utcnow() - timedelta(days=2)),
                Booking(tour_id=tours[4].id, first_name="Elena", last_name="Rostova", phone="+7 925 3334455", email="elena.r@gmail.com", preferred_date=date.today() + timedelta(days=8), people_count=2, message="Поездка на выходные.", status="cancelled", created_at=datetime.utcnow() - timedelta(days=10)),
                Booking(tour_id=tours[1].id, first_name="James", last_name="Miller", phone="+1 415 8899001", email="jmiller@techcorp.io", preferred_date=date.today() + timedelta(days=35), people_count=5, message="Company retreat / team offsite trip.", status="confirmed", created_at=datetime.utcnow() - timedelta(days=55)),
                Booking(tour_id=tours[2].id, first_name="Nurzat", last_name="Alieva", phone="+996 555 123456", email="nurzat.a@gmail.com", preferred_date=date.today() + timedelta(days=10), people_count=2, message="Ысык-Көл & Сон-Көл туру боюнча.", status="confirmed", created_at=datetime.utcnow() - timedelta(days=8)),
            ]
            db.add_all(sample_bookings)
            db.commit()
            print(f"Seeded {len(sample_bookings)} bookings")

        # Seed Private Inquiries if empty
        if db.query(PrivateInquiry).count() == 0:
            sample_inquiries = [
                PrivateInquiry(first_name="David", last_name="Kim", phone="+1 206 5550199", email="david.kim@gmail.com", message="Looking for a customized 7-day horse riding trek around Song-Kul with eagle hunting and cultural workshops.", source_page="dream-tour", status="new", created_at=datetime.utcnow() - timedelta(days=1)),
                PrivateInquiry(first_name="Anna", last_name="Berg", phone="+46 70 1234567", email="anna.berg@scandi.se", message="Private photography tour for Ala-Archa and Sary-Chelek lakes.", source_page="private-tours", status="contacted", created_at=datetime.utcnow() - timedelta(days=6)),
                PrivateInquiry(first_name="Carlos", last_name="Mendez", phone="+34 600 123456", email="carlos.m@yahoo.es", message="Group of friends from Spain interested in nomadic culture & yurt stays.", source_page="contact", status="closed", created_at=datetime.utcnow() - timedelta(days=25)),
            ]
            db.add_all(sample_inquiries)
            db.commit()
            print(f"Seeded {len(sample_inquiries)} inquiries")

        # Seed Reviews if empty
        if db.query(Review).count() == 0:
            sample_reviews = [
                Review(author_name="Emma Watson", country="United Kingdom", rating=5, comment="Our 5-day tour to Song-Kul lake with Elaman Travel was the highlight of our Central Asia journey. The yurt camp, the horses, and the starry sky were unforgettable!", avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", tour_name="Issyk-Kul & Song-Kul Nomad Odyssey", is_active=True, created_at=datetime.utcnow()),
                Review(author_name="Marc Dubois", country="France", rating=5, comment="Professional guides, comfortable 4x4 vehicles, and delicious traditional Kyrgyz cuisine. Elaman and his team are genuine locals who love their country.", avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", tour_name="Ala-Archa Peak & Bishkek Highlights", is_active=True, created_at=datetime.utcnow()),
                Review(author_name="Elena Smirnova", country="Russia", rating=5, comment="Очень организованная поездка! Все тайминги соблюдены, гиды говорят на нескольких языках, а природа Кыргызстана просто захватывает дух. Обязательно вернемся!", avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", tour_name="Sary-Chelek Alpine Lakes", is_active=True, created_at=datetime.utcnow()),
                Review(author_name="Lucas Meyer", country="Germany", rating=5, comment="Incredible hospitality and authentic experience. The silk road architecture in Uzbekistan combined with the mountains of Kyrgyzstan made this trip truly unique.", avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80", tour_name="Samarkand & Bukhara Express", is_active=True, created_at=datetime.utcnow()),
            ]
            db.add_all(sample_reviews)
            db.commit()
            print(f"Seeded {len(sample_reviews)} reviews")

        # Seed Settings if empty
        if db.query(SiteSetting).count() == 0:
            default_settings = [
                SiteSetting(key="site_title", value="Elaman Travel", description="Сайттын расмий аталышы"),
                SiteSetting(key="phone", value="+996 700 123 456", description="Байланыш телефону"),
                SiteSetting(key="whatsapp", value="+996 700 123 456", description="WhatsApp номери"),
                SiteSetting(key="email", value="info@elamantravel.kg", description="Расмий электрондук почта"),
                SiteSetting(key="address", value="Бишкек шаары, Чүй проспектиси 124", description="Офистин дареги"),
                SiteSetting(key="work_hours", value="Дүйшөмбү - Ишемби: 09:00 - 19:00", description="Иш убактысы"),
                SiteSetting(key="instagram", value="https://instagram.com/elamantravel", description="Instagram шилтемеси"),
                SiteSetting(key="facebook", value="https://facebook.com/elamantravel", description="Facebook шилтемеси"),
                SiteSetting(key="telegram", value="https://t.me/elamantravel", description="Telegram шилтемеси"),
                SiteSetting(key="youtube", value="https://youtube.com/@elamantravel", description="YouTube шилтемеси"),
                SiteSetting(key="faq_items", value='[{"question":"How do I book a tour?","answer":"Choose the tour you love, select your dates, and send a message via WhatsApp or the booking form. Our team will confirm availability and guide you through the next steps."},{"question":"Can I customize a private trip?","answer":"Yes. We can build a private itinerary for couples, families, friends, or photographers according to your travel dates and interests."},{"question":"Do you offer support during the trip?","answer":"Yes. Every tour includes local support, 4x4 transport, and direct WhatsApp assistance for any urgent issue during the journey."}]', description="ЧЗВ блокунун маалыматтары"),
            ]
            db.add_all(default_settings)
            db.commit()
            print(f"Seeded {len(default_settings)} settings")

print("PostgreSQL database setup and seeding verified successfully!")
