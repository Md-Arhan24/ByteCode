const router = require('express').Router();
const { createContest, getContests, submitResult, finishContest } = require('../controllers/contestController');

router.get('/', getContests);
router.post('/create', createContest);
router.post('/submit', submitResult);
router.post('/finish', finishContest);

module.exports = router;