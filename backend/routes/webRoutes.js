const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { signToken } = require('../utils/token');
const { protect } = require('../middleware/authMiddleware');
const Child = require('../models/Child');
const Pickup = require('../models/PickupAuthorization');
const Log = require('../models/DailyLog');
const Handover = require('../models/Handover');

function webAuth(req,res,next) {
  const token = req.cookies?.token;
  if (!token) return res.redirect('/login');
  try {
    const d = jwt.verify(token, process.env.JWT_SECRET || 'development_only_secret_change_me_123456');
    User.findById(d.id).select('-passwordHash').then(u => {
      if (!u) return res.redirect('/login');
      req.user = u; next();
    }).catch(next);
  } catch { res.clearCookie('token'); return res.redirect('/login'); }
}
router.get('/login', (req,res) => res.render('login', { error: null }));
router.post('/login', async (req,res,next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
    const bcrypt = require('bcryptjs');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) return res.status(401).render('login', { error: 'Email hoặc mật khẩu không đúng.' });
    res.cookie('token', signToken(user), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7*24*60*60*1000 });
    res.redirect('/');
  } catch(e) { next(e); }
});
router.post('/logout', (req,res) => { res.clearCookie('token'); res.redirect('/login'); });
router.use(webAuth);
router.get('/', async (req,res,next) => {
  try {
    const scope = req.user.role === 'parent' ? { parentIds: req.user._id } : {};
    const kids = await Child.find(scope).select('_id');
    const ids = kids.map(x=>x._id);
    const filter = req.user.role === 'parent' ? { childId: { $in: ids } } : {};
    const stats = {
      children: await Child.countDocuments(scope),
      pending: await Pickup.countDocuments({ ...filter, status:'pending' }),
      logs: await Log.countDocuments(filter),
      handovers: await Handover.countDocuments(filter)
    };
    res.render('dashboard', { user:req.user, stats, active:'dashboard' });
  } catch(e) { next(e); }
});
router.get('/children', async (req,res,next) => {
  try {
    const filter = req.user.role === 'parent' ? { parentIds:req.user._id } : {};
    const data = await Child.find(filter).populate('parentIds','name').sort({createdAt:-1});
    res.render('list', { user:req.user, title:'Hồ sơ trẻ', active:'children', data, kind:'children' });
  } catch(e) { next(e); }
});
router.get('/authorizations', async (req,res,next) => {
  try {
    const filter = req.user.role === 'parent' ? { parentId:req.user._id } : {};
    const data = await Pickup.find(filter).populate('childId','fullName').sort({createdAt:-1});
    res.render('list', { user:req.user, title:'Người được phép đón', active:'authorizations', data, kind:'authorizations' });
  } catch(e) { next(e); }
});
router.get('/daily-logs', async (req,res,next) => {
  try {
    let filter={};
    if(req.user.role==='parent') {
      const kids=await Child.find({parentIds:req.user._id}).select('_id');
      filter.childId={$in:kids.map(x=>x._id)};
    }
    const data=await Log.find(filter).populate('childId','fullName').sort({date:-1});
    res.render('list',{user:req.user,title:'Nhật ký sinh hoạt',active:'daily-logs',data,kind:'logs'});
  } catch(e){next(e);}
});
router.get('/handovers', async (req,res,next) => {
  try {
    let filter={};
    if(req.user.role==='parent') {
      const kids=await Child.find({parentIds:req.user._id}).select('_id');
      filter.childId={$in:kids.map(x=>x._id)};
    }
    const data=await Handover.find(filter).populate('childId','fullName').populate('staffId','name').sort({occurredAt:-1});
    res.render('list',{user:req.user,title:'Nhật ký bàn giao',active:'handovers',data,kind:'handovers'});
  } catch(e){next(e);}
});
module.exports = router;
