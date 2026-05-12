require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { auth } = require('./src/middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./src/routes/auth'));

app.use('/api/dashboard', auth, require('./src/routes/dashboard'));
app.use('/api/categories', auth, require('./src/routes/categories'));
app.use('/api/products', auth, require('./src/routes/products'));
app.use('/api/movements', auth, require('./src/routes/movements'));
app.use('/api/suppliers', auth, require('./src/routes/suppliers'));
app.use('/api/customers', auth, require('./src/routes/customers'));
app.use('/api/sales', auth, require('./src/routes/sales'));
app.use('/api/purchases', auth, require('./src/routes/purchases'));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`StockFlow API running on http://localhost:${PORT}`));
