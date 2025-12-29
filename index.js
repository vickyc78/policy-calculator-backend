require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const authRoutes = require('./src/routes/auth');
const policyRoutes = require('./src/routes/policies');
const illustrationRoutes = require('./src/routes/illustrations');
const { verifyToken } = require('./src/middleware/auth');
const { sequelize } = require('./src/dbconfig');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/policies', verifyToken, policyRoutes);
app.use('/api/illustrations', illustrationRoutes);

// DB init
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection established.');

    // This will create tables if they don't exist
    await sequelize.sync({ alter: true }); 
    console.log('Tables synced.');
  } catch (err) {
    console.error('Error connecting:', err);
  }
})();


const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
