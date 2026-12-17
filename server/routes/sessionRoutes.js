const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/sessionController');

router.use(auth);
router.route('/').post(c.create).get(c.getAll);
router.get('/today', c.getToday); // must be above /:id
router.route('/:id').get(c.getOne).put(c.update).delete(c.remove);
router.patch('/:id/status', c.updateStatus);

module.exports = router;
