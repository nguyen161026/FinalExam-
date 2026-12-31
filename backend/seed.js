require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Child = require('./models/Child');
const Pickup = require('./models/PickupAuthorization');
const DailyLog = require('./models/DailyLog');
const Handover = require('./models/Handover');
(async()=>{
 try{
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/daycare_db');
  await Promise.all([User.deleteMany({}),Child.deleteMany({}),Pickup.deleteMany({}),DailyLog.deleteMany({}),Handover.deleteMany({})]);
  const pass = async p=>bcrypt.hash(p,12);
  const admin=await User.create({name:'Quản trị viên',email:'admin@daycare.local',passwordHash:await pass('Admin123!'),role:'admin'});
  const staff=await User.create({name:'Cô Lan',email:'staff@daycare.local',passwordHash:await pass('Staff123!'),role:'staff'});
  const parent=await User.create({name:'Nguyễn Minh Anh',email:'parent@daycare.local',passwordHash:await pass('Parent123!'),role:'parent'});
  const child=await Child.create({fullName:'Nguyễn Gia Bảo',dateOfBirth:new Date('2021-05-12'),gender:'Nam',className:'Mầm 2',parentIds:[parent._id],notes:'Dữ liệu minh họa'});
  parent.children=[child._id]; await parent.save();
  const auth=await Pickup.create({childId:child._id,parentId:parent._id,fullName:'Trần Thị Hoa',relationship:'Bà ngoại',phone:'0900000001',status:'approved'});
  await DailyLog.create({childId:child._id,meals:'Ăn hết suất',nap:'Ngủ trưa 12:00–14:00',activities:'Vẽ tranh, vận động ngoài trời',health:'Bình thường',note:'Bé vui vẻ trong ngày',createdBy:staff._id});
  await Handover.create({childId:child._id,authorizationId:auth._id,parentId:parent._id,staffId:staff._id,direction:'pickup',note:'Đã bàn giao đúng người được phép đón'});
  console.log('Seed completed. Demo accounts: admin/staff/parent @daycare.local');
 }catch(e){console.error(e);}finally{await mongoose.disconnect();}
})();
