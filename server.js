const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log('MongoDB Connection Error:', err));

// Routes
app.use('/api/test', require('./src/routes/test.routes'));
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/admin', require('./src/routes/admin.routes'));
app.use('/api/student', require('./src/routes/student.routes'));
app.use('/api/company', require('./src/routes/company.routes'));
app.use('/api/coordinator', require('./src/routes/coordinator.routes'));
app.use('/api/practice', require('./src/routes/practice.routes'));
app.use('/api/notifications', require('./src/routes/notification.routes'));
app.use('/api/placement-results', require('./src/routes/placementResult.routes'));
app.use('/api/public', require('./src/routes/public.routes'));

// Error handling middleware
app.use(require('./src/middleware/error.middleware'));

// Serve static files from React app
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
