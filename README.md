# EZResume – AI-Powered Resume Builder 🚀

EZResume is a full-stack AI-powered resume-building platform designed to help job seekers create professional, ATS-friendly resumes. It allows users to build, customize, and manage resumes while leveraging AI to improve resume content, evaluate ATS compatibility, and tailor resumes according to specific job descriptions.

🔗 [Visit Website](https://ezresume-builder-frontend.onrender.com)

## 🌟 Features

- **AI-Powered Resume Building:** Create professional resumes with AI-assisted content generation and enhancement.
- **ATS Score Checker:** Evaluate resume compatibility based on job descriptions, relevant keywords, and resume structure.
- **AI Resume Tailoring:** Customize resume content according to specific job requirements.
- **Multiple Resume Templates:** Choose from Classic, Modern, Minimal, and Minimal Image templates.
- **AI Content Enhancement:** Improve professional summaries and work experience descriptions.
- **Resume Management:** Create, edit, update, and manage multiple resumes.
- **PDF Download:** Download professionally formatted resumes.
- **Profile Image Management:** Upload and manage profile pictures with background removal support.
- **Resume Sharing:** Generate shareable links to showcase resumes online.
- **Secure Authentication:** User authentication and protected routes.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Redux Toolkit
- JavaScript
- HTML5
- CSS3
- Axios
- Lucide React
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt
- Multer

### AI & Integrations
- Google Gemini API (OpenAI-compatible integration)
- ImageKit

## ⚙️ Project Architecture

```text
EZResume/
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── features/       # Redux state management
│   │   ├── assets/         # Images and static assets
│   │   └── api/            # API configuration
│   └── package.json
│
├── server/                 # Express backend
│   ├── controllers/        # Request handling
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication and uploads
│   └── package.json
│
└── README.md
```

*Note: Adjust the folder structure according to your actual repository.*

## 🚀 Getting Started
To run this project locally :

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

### 2. Navigate to the Project

```bash
cd YOUR_REPOSITORY
```

### 3. Install Dependencies

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create `.env` files in the frontend and backend directories.

**Frontend (.env)**

```env
VITE_BASE_URL=http://localhost:5000
```

**Backend (.env)**

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

Never commit your actual API keys, database credentials, or secrets to GitHub.

### 5. Run the Application

Start the backend:

```bash
cd server
npm run server
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the local development URL provided by Vite in your browser.

## 🔍 How It Works

1. Register or log in to the platform.
2. Create a new resume or select an existing one.
3. Enter personal information, education, skills, projects, and experience.
4. Select a suitable resume template.
5. Use AI to enhance resume content.
6. Check ATS compatibility by comparing the resume with a job description.
7. Use AI Resume Tailoring to generate job-specific improvements.
8. Download or share the finalized resume.

## 🎯 Problem Statement

Many job seekers face difficulties creating professional and ATS-friendly resumes that align with specific job requirements. Traditional resume-building methods are time-consuming, and applicants often lack knowledge of relevant industry keywords and ATS optimization techniques.

EZResume addresses these challenges through an AI-powered platform that simplifies resume creation, evaluates job-description compatibility, identifies missing keywords, and provides intelligent suggestions to improve resume content.

## 🔮 Future Enhancements

- Integration with additional AI models.
- Advanced ATS evaluation and scoring.
- More customizable resume templates.
- Resume version tracking.
- Direct job portal integration.
- Resume analytics and improvement insights.

## 👨‍💻 Developer

**Satyam Kumar**

B.Tech – Computer Science and Engineering

- **GitHub:** [Your GitHub Profile](https://github.com/SatyamKumar9341)
- **LinkedIn:** [Connect with me](https://www.linkedin.com/in/satyam-kumar-3b0051325/)
- **Email:** satyam867692@gmail.com
---

⭐ If you find this project useful, consider giving it a star!
