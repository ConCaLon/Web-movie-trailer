const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./src/routes/auth');      
const movieRoutes = require('./src/routes/movies');   
const contactRoutes = require('./src/routes/contact'); 
const dbRoutes = require('./src/routes/db');         

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/db', dbRoutes);

app.get('/', (req, res) => res.json({ ok: true, time: new Date() }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server started on http://localhost:${port}`));