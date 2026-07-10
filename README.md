# Data Download Duplication Alert System (DDAS)

## 📌 Project Overview
The Data Download Duplication Alert System (DDAS) is a web-based application that detects duplicate data download requests and alerts users before allowing repeated downloads. The system helps reduce redundant downloads, saves storage space, and improves data management efficiency.

## 🚀 Features
- User-friendly interface
- Detects duplicate download requests
- Alerts users about duplicate downloads
- Stores download history
- FastAPI backend
- HTML, CSS, and JavaScript frontend
- Easy to use and lightweight

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- FastAPI
- Uvicorn

## 📂 Project Structure

```
DDAS/
│── backend/
│   ├── main.py
│   ├── database.py
│   └── requirements.txt
│
│── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│
│── README.md
```

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/DDAS.git
```

### 2. Open Project Folder

```bash
cd DDAS
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start Backend

```bash
uvicorn main:app --reload
```

### 5. Open Frontend

Open `index.html` in your browser.

## 📋 Working

1. User enters download details.
2. System checks previous download records.
3. If duplicate data is found, an alert is displayed.
4. If not, the download request is recorded successfully.

## 🎯 Advantages

- Prevents duplicate downloads
- Saves storage space
- Improves efficiency
- Easy to maintain
- Simple user interface

## 🔮 Future Enhancements

- User authentication
- Cloud database integration
- Email notifications
- AI-based duplicate prediction
- Dashboard with analytics

## 👩‍💻 Author

**Kavinayaa**

## 📄 License

This project is developed for educational and academic purposes.
