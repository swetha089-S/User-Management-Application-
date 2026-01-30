const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

app.listen(process.env.PORT || 3000, () => {
  console.log('Server running on port 3000');
});
