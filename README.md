# HealthMate Backend API

HealthMate ka backend API jo medical reports manage karta hai aur AI-powered health insights provide karta hai.

## 🚀 Features

- **User Authentication**: JWT-based secure authentication
- **File Management**: Medical reports upload aur management
- **AI Analysis**: Gemini AI se medical reports ka analysis
- **Vitals Tracking**: Manual health vitals entry aur tracking
- **Health Insights**: Comprehensive health summaries aur recommendations
- **Security**: Rate limiting, CORS, data sanitization
- **Bilingual Support**: English aur Roman Urdu responses

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: Cloudinary
- **AI Integration**: Google Gemini 1.5 Pro
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator

## 📁 Project Structure

```
backend/
├── config/
│   ├── cloudinary.js      # Cloudinary configuration
│   └── database.js        # MongoDB connection
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── fileController.js  # File management logic
│   ├── vitalsController.js # Vitals management logic
│   └── aiController.js    # AI insights logic
├── middleware/
│   ├── auth.js           # JWT authentication middleware
│   ├── upload.js         # File upload middleware
│   ├── security.js       # Security middleware
│   └── errorHandler.js   # Error handling middleware
├── models/
│   ├── User.js           # User schema
│   ├── File.js           # File schema
│   ├── Vitals.js         # Vitals schema
│   └── AiInsight.js      # AI insights schema
├── routes/
│   ├── authRoutes.js     # Authentication routes
│   ├── fileRoutes.js     # File management routes
│   ├── vitalsRoutes.js   # Vitals routes
│   └── aiRoutes.js       # AI insights routes
├── services/
│   └── geminiService.js  # Gemini AI integration
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore rules
├── package.json         # Dependencies
└── server.js           # Main server file
```

## 🔧 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment setup**
```bash
cp .env.example .env
```

4. **Configure environment variables**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/healthmate

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=30d

# Server
NODE_ENV=development
PORT=5000

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# Security
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

5. **Start the server**
```bash
# Development
npm run dev

# Production
npm start
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### File Management
- `POST /api/files/upload` - Upload medical report
- `GET /api/files` - Get all user files
- `GET /api/files/:id` - Get single file with AI insights
- `PUT /api/files/:id` - Update file metadata
- `DELETE /api/files/:id` - Delete file
- `PATCH /api/files/:id/archive` - Archive/unarchive file

### Vitals Management
- `POST /api/vitals` - Add new vitals entry
- `GET /api/vitals` - Get user vitals
- `GET /api/vitals/latest` - Get latest vitals
- `GET /api/vitals/trends` - Get vitals trends
- `GET /api/vitals/range` - Get vitals by date range
- `GET /api/vitals/:id` - Get single vital entry
- `PUT /api/vitals/:id` - Update vital entry
- `DELETE /api/vitals/:id` - Delete vital entry

### AI Insights
- `GET /api/ai/insights` - Get all AI insights
- `GET /api/ai/insights/:fileId` - Get insights for specific file
- `GET /api/ai/insights/severity/:level` - Get insights by severity
- `PATCH /api/ai/insights/:id/feedback` - Update insight feedback
- `POST /api/ai/health-summary` - Generate health summary
- `POST /api/ai/ask-question` - Ask health-related question

## 🔒 Security Features

- **Rate Limiting**: API calls per IP address
- **CORS**: Cross-origin resource sharing protection
- **Helmet**: Security headers
- **Data Sanitization**: NoSQL injection aur XSS protection
- **JWT Authentication**: Secure token-based authentication
- **File Validation**: Upload file type aur size validation

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthmate
JWT_SECRET=your-production-jwt-secret
CLOUDINARY_CLOUD_NAME=your-production-cloud-name
CLOUDINARY_API_KEY=your-production-api-key
CLOUDINARY_API_SECRET=your-production-api-secret
GEMINI_API_KEY=your-production-gemini-api-key
ALLOWED_ORIGINS=https://yourdomain.com
```

### Deploy to Render/Railway/Heroku
1. Set environment variables
2. Connect GitHub repository
3. Deploy automatically

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "messageUrdu": "Operation kamyab raha",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "messageUrdu": "Error message in Urdu",
  "error": "Detailed error (development only)"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

Agar koi problem ho to GitHub issues mein report karein ya documentation check karein.

---

**HealthMate Backend** - Aapki health data ko secure aur smart banane ke liye! 🏥💊