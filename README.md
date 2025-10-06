# Sua Pa AI - Educational Assistant

A lightweight, multifunctional educational AI assistant built for students in Ghana using the Ghana Education Service (GES) curriculum.

## 🎯 Features

### 1. **Authentication System**
- Email/Password authentication
- Google Sign-In integration
- Password reset functionality
- User profile management
- Secure session handling with Firebase

### 2. **Bot - Conversational AI**
- Interactive chat interface
- Natural language question answering
- Contextual responses aligned with GES curriculum
- Chat history saved to Firebase
- Support for Ghana-specific educational content

### 3. **Copilot - Task Manager**
- Create and manage tasks and assignments
- Set deadlines with reminders
- Track task completion
- Visual deadline indicators
- Persistent storage in Firebase Firestore

### 4. **Companion - Learning Assistant**
Five powerful sub-features:
- **Assignment Helper**: Get structured outlines and guidance for assignments
- **Content Writer**: Generate study notes, essays, and summaries
- **Explainer**: Break down complex concepts by education level
- **Adaptive Learning**: Track progress and get personalized recommendations
- **Subject Reference**: Quick access to GES curriculum topics

### 5. **Additional Features**
- Dark/Light mode toggle
- Responsive design (mobile and desktop)
- Modern, clean UI with Tailwind CSS
- Smooth animations and transitions
- Offline-capable with localStorage caching

## 🛠️ Tech Stack

- **Frontend**: HTML5, Tailwind CSS, Vanilla JavaScript
- **Backend**: Firebase (Authentication, Firestore, Hosting)
- **AI Integration**: Configurable AI API endpoint (OpenAI or custom)
- **Icons**: Font Awesome 6

## 📁 Project Structure

```
sua-pa-ai/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # Custom CSS styles
├── js/
│   ├── firebase.js         # Firebase configuration
│   ├── auth.js             # Authentication logic
│   ├── dashboard.js        # Dashboard navigation
│   ├── bot.js              # Conversational AI interface
│   ├── copilot.js          # Task management
│   └── companion.js        # Learning assistant features
├── assets/                 # Images and other assets
└── README.md              # Project documentation
```

## 🚀 Getting Started

### Prerequisites

1. A Firebase account ([Create one here](https://firebase.google.com/))
2. (Optional) An OpenAI API key or custom AI endpoint for full AI functionality

### Installation Steps

#### 1. Clone or Download the Project

```bash
cd sua-pa-ai
```

#### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable the following services:
   - **Authentication**: Enable Email/Password and Google Sign-In
   - **Firestore Database**: Create a database in production or test mode
   - **Hosting** (optional): For deploying your app

4. Get your Firebase configuration:
   - Go to Project Settings > General
   - Scroll down to "Your apps"
   - Click on the web icon (</>)
   - Copy the Firebase configuration object

5. Update `js/firebase.js` with your Firebase credentials:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

#### 3. Configure AI API (Optional but Recommended)

For full AI functionality, update `js/bot.js`:

```javascript
const AI_API_ENDPOINT = 'YOUR_AI_API_ENDPOINT';
const AI_API_KEY = 'YOUR_AI_API_KEY';
```

**Using OpenAI:**
- Get an API key from [OpenAI Platform](https://platform.openai.com/)
- The code is already configured for OpenAI's API
- Just add your API key

**Note**: Without an AI API key, the bot will use fallback responses for demonstration purposes.

#### 4. Set Up Firestore Database Rules

In Firebase Console, go to Firestore Database > Rules and use these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Chat messages
    match /chats/{chatId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }

    // Tasks
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

#### 5. Run the Application

**Option A: Local Development**
- Open `index.html` in a modern web browser
- Or use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (http-server)
npx http-server -p 8000
```

Then visit `http://localhost:8000`

**Option B: Deploy to Firebase Hosting**

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Select Hosting, choose your project, and set public directory to current directory

# Deploy
firebase deploy
```

## 📚 GES Curriculum Subjects Supported

- Mathematics
- English Language
- Integrated Science
- Social Studies
- Computing
- French
- Ghanaian Language
- Creative Arts
- Religious & Moral Education
- Physical Education

## 🎨 Customization

### Changing Theme Colors

Edit `index.html` and `css/styles.css` to modify:
- Gradient colors (currently blue to purple)
- Card colors and styles
- Button styles
- Dark mode colors

### Adding More Subjects

Update the `GES_SUBJECTS` array in `js/companion.js`:

```javascript
const GES_SUBJECTS = [
    'Your New Subject',
    // ... existing subjects
];
```

### Customizing AI Context

Modify the `GES_CONTEXT` in `js/bot.js` to adjust the AI's behavior and knowledge:

```javascript
const GES_CONTEXT = `Your custom context here...`;
```

## 🔒 Security Notes

1. **Never commit API keys** to version control
2. Use environment variables for sensitive data in production
3. Set proper Firebase security rules
4. Implement rate limiting for AI API calls
5. Validate all user inputs on both client and server

## 🐛 Troubleshooting

### Firebase Authentication Issues
- Verify your Firebase config is correct
- Check that authentication methods are enabled in Firebase Console
- Ensure your domain is authorized in Firebase settings

### AI Bot Not Responding
- Check if your AI API key is configured
- Verify the API endpoint is correct
- Check browser console for errors
- Ensure you have credits/quota in your AI API account

### Firestore Permission Errors
- Verify your Firestore rules are set correctly
- Ensure the user is authenticated before accessing Firestore
- Check that userId matches the authenticated user

### Dark Mode Not Working
- Clear browser cache and localStorage
- Check if JavaScript is enabled
- Verify `styles.css` is loading correctly

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

**Note**: Modern browsers with ES6+ support required

## 🤝 Contributing

This project is designed for educational purposes. Feel free to:
1. Fork the repository
2. Create a feature branch
3. Make your improvements
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available for educational use.

## 🙏 Acknowledgments

- Ghana Education Service for curriculum guidelines
- Firebase for backend services
- Tailwind CSS for styling framework
- Font Awesome for icons
- OpenAI for AI capabilities

## 📞 Support

For issues, questions, or suggestions:
1. Check the troubleshooting section above
2. Review Firebase and AI API documentation
3. Open an issue in the project repository

## 🚀 Future Enhancements

- [ ] Voice chat integration
- [ ] Offline mode with Service Workers
- [ ] Mobile app (React Native/Flutter)
- [ ] Analytics dashboard
- [ ] Gamification features
- [ ] Multi-language support (including Ghanaian languages)
- [ ] PDF export for notes and assignments
- [ ] Video tutorials integration
- [ ] Real-time collaboration features
- [ ] Parent/teacher portal

## 📊 Project Status

**Current Version**: 1.0.0
**Status**: Production Ready
**Last Updated**: 2025

---

**Built with ❤️ for Ghanaian Students**
