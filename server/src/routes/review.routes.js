const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');

router.get('/tour/:tourId', (req, res, next) => reviewController.getByTourId(req, res, next));
router.post('/', (req, res, next) => reviewController.create(req, res, next));

module.exports = router;
