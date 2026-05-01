const express = require('express');
const router = express.Router();
const { getAllTheaters } = require('/controllers/theaterController');

router.get('/', getAllTheaters);

module.exports = router;
