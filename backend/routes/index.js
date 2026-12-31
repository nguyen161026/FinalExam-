const router = require('express').Router();
const { body, param } = require('express-validator');
const { protect, allow } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const auth = require('../controllers/authController');
const dashboard = require('../controllers/dashboardController');
const children = require('../controllers/childController');
const authz = require('../controllers/authorizationController');
const logs = require('../controllers/dailyLogController');
const handovers = require('../controllers/handoverController');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

router.post('/auth/login', [body('email').isEmail(), body('password').isLength({ min: 6 }), validate], auth.login);
router.use(protect);
router.get('/auth/me', auth.me);
router.get('/dashboard', dashboard.summary);

router.get('/children', children.list);
router.post('/children', allow('admin','staff'), [body('fullName').trim().notEmpty(), body('dateOfBirth').isISO8601(), body('className').trim().notEmpty(), validate], children.create);
router.get('/children/:id', children.get);
router.put('/children/:id', allow('admin','staff'), children.update);
router.delete('/children/:id', allow('admin'), children.remove);

router.get('/authorizations', authz.list);
router.post('/authorizations', allow('admin','staff','parent'), [body('childId').notEmpty(), body('fullName').trim().notEmpty(), body('relationship').trim().notEmpty(), body('phone').trim().notEmpty(), validate], authz.create);
router.get('/authorizations/:id', authz.get);
router.put('/authorizations/:id', allow('admin','staff','parent'), authz.update);
router.patch('/authorizations/:id/status', allow('admin','staff'), authz.setStatus);
router.delete('/authorizations/:id', allow('admin','parent'), authz.remove);

router.get('/daily-logs', logs.list);
router.post('/daily-logs', allow('admin','staff'), [body('childId').notEmpty(), validate], logs.create);
router.get('/daily-logs/:id', logs.get);
router.put('/daily-logs/:id', allow('admin','staff'), logs.update);
router.delete('/daily-logs/:id', allow('admin'), logs.remove);

router.get('/handovers', handovers.list);
router.post('/handovers', allow('admin','staff'), [body('childId').notEmpty(), validate], handovers.create);
router.get('/handovers/:id', handovers.get);
router.patch('/handovers/:id/confirm', allow('parent'), handovers.confirm);

router.get('/users', allow('admin'), asyncHandler(async (req,res) => {
  const data = await User.find().select('-passwordHash').populate('children','fullName');
  res.json({ data });
}));
module.exports = router;
