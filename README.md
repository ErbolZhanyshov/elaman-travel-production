# 🏔️ Elaman Travel — Travel Portal & Platform

> **Discover Kyrgyzstan & Central Asia with Locals**  
> Modern travel platform with **FastAPI Backend**, **Luxury Nomads Area Public Website**, and **React Admin CRM Panel**.

---

## 🚀 Порттор жана Кызматтар (Ports Overview)

| Кызмат | Дарек (URL) | Сүрөттөмө |
| :--- | :--- | :--- |
| 🌐 **Негизги сайт (Public Site)** | `http://localhost:3000` | Заманбап luxury Nomads Area стилиндеги негизги сайт, турлар жана брондоо. |
| 🔐 **Админ CRM панель** | `http://localhost:5173/admin/login` | Турларды, брондоолорду, даталарды жана команданы башкаруу (Логин: `admin` / Пароль: `admin`). |
| ⚡ **FastAPI Backend & Swagger** | `http://localhost:8000/docs` | REST API, интерактивдүү Swagger документтери. |

---

## ⚡ 1 Буйрук менен баарын иштетүү (Сунушталат)

Проекттин түпкү папкасынан:
```bash
./start.sh
```
Бул буйрук автоматтык түрдө **FastAPI Backend (8000)**, **Жаңы сайт (3000)** жана **Админ панелди (5173)** чогуу иштетет.

---

## 🛠️ Жекече иштетүү (Manual Setup)

### 0. Репозиторийди көчүрүү / Жаңылоо
```bash
git clone https://github.com/simsunhub/eleamanTravelUpdated.git
cd eleamanTravelUpdated
git pull origin main
```

### 1. Бекендди иштетүү (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python3 -m uvicorn main:app --reload --port 8000
```
- API & Swagger: `http://localhost:8000/docs`

### 2. Негизги жаңы сайтты иштетүү (Port 3000)
Проекттин башкы (root) папкасынан:
```bash
python3 -m http.server 3000
```
- Негизги сайт: `http://localhost:3000`
- Group Tours: `http://localhost:3000/group-tours.html`
- Private Tours: `http://localhost:3000/private-tours.html`
- Dream Tour (Квиз): `http://localhost:3000/dream-tour.html`

### 3. Админ CRM панелди иштетүү (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Админ панель: `http://localhost:5173/admin/login`
- Кирүү: Логин: `admin` | Пароль: `admin`

---

> 💡 **Эскертүү:** Эгер браузерден өзгөртүүлөр көрүнбөй калса же эски версия чыгып жатса:
> 1. Браузердин кэшин тазалап кайра жүктөңүз: **Mac:** `Cmd + Shift + R` | **Windows:** `Ctrl + Shift + R`.
> 2. `http://localhost:3000` дареги ачылып жатканын текшериңиз.
