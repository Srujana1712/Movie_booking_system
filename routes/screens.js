const express = require('express');
const router = express.Router();
const { getScreensByTheater } = require('/controllers/screenController');

router.get('/:theaterId', getScreensByTheater);

module.exports = router;
