import React,{useEffect,useState,createContext,useContext} from 'react';
import {View,Text,TextInput,TouchableOpacity,ScrollView,ActivityIndicator,StyleSheet,RefreshControl,Alert} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import api,{login,logout,getSavedToken} from './src/services/api';

const Stack=createNativeStackNavigator();
const AuthContext=createContext(null);
const colors={green:'#23745d',dark:'#173d33',mint:'#e9f5ee',bg:'#f5f8f6',muted:'#71817b',white:'#fff',red:'#b7463e'};
function Button({title,onPress,secondary=false}){return <TouchableOpacity onPress={onPress} style={[s.button,secondary&&s.secondary]}><Text style={[s.buttonText,secondary&&{color:colors.green}]}>{title}</Text></TouchableOpacity>}
function Field({label,...props}){return <View style={{marginBottom:13}}><Text style={s.label}>{label}</Text><TextInput placeholderTextColor="#9aa8a1" style={s.input} {...props}/></View>}
function Card({children}){return <View style={s.card}>{children}</View>}
function Screen({children,refreshing,onRefresh}){return <ScrollView style={s.screen} contentContainerStyle={{padding:18}} keyboardShouldPersistTaps="handled" refreshControl={onRefresh?<RefreshControl refreshing={!!refreshing} onRefresh={onRefresh}/>:undefined}>{children}</ScrollView>}
function LoginScreen(){
 const {setUser}=useContext(AuthContext); const [email,setEmail]=useState('parent@daycare.local');const [password,setPassword]=useState('Parent123!');const [busy,setBusy]=useState(false);
 const submit=async()=>{try{setBusy(true);const u=await login(email,password);setUser(u);}catch(e){Alert.alert('Đăng nhập thất bại',e.response?.data?.message||'Không thể kết nối máy chủ. Kiểm tra API_URL và mạng.');}finally{setBusy(false);}};
 return <View style={s.login}><Text style={{fontSize:48}}>🌱</Text><Text style={s.logo}>DAYCARE</Text><Text style={s.subtitle}>Kết nối gia đình và nhà trường</Text><View style={{width:'100%',marginTop:28}}><Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/><Field label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry/><Button title={busy?'Đang đăng nhập...':'Đăng nhập'} onPress={submit}/></View></View>;
}
function HomeScreen({navigation}){
 const {user,setUser}=useContext(AuthContext);const [stats,setStats]=useState(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 const load=async()=>{try{setError('');const r=await api.get('/dashboard');setStats(r.data.stats);}catch(e){setError(e.response?.data?.message||'Không thể tải dữ liệu. Kiểm tra kết nối.');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const menus=[['👧','Hồ sơ trẻ','Children'],['🪪','Người được phép đón','Authorizations'],['📒','Nhật ký sinh hoạt','Logs'],['🤝','Bàn giao','Handovers']];
 return <Screen refreshing={loading} onRefresh={load}><View style={s.hero}><Text style={{color:'#c8ead7',fontWeight:'700'}}>DAYCARE MANAGEMENT</Text><Text style={s.heroTitle}>Xin chào, {user?.name||'bạn'}!</Text><Text style={{color:'#e1f2e8'}}>Theo dõi hành trình chăm sóc bé mỗi ngày.</Text></View>{error?<Text style={s.error}>{error}</Text>:null}{loading&&!stats?<ActivityIndicator color={colors.green}/>:<View style={s.stats}>{[['Trẻ',stats?.children],['Chờ duyệt',stats?.pendingAuthorizations],['Nhật ký',stats?.dailyLogs],['Bàn giao',stats?.handovers]].map(x=><Card key={x[0]}><Text style={s.muted}>{x[0]}</Text><Text style={s.number}>{x[1]??0}</Text></Card>)}</View>}<Text style={s.section}>Chức năng</Text>{menus.map(m=><TouchableOpacity key={m[2]} style={s.menu} onPress={()=>navigation.navigate(m[2])}><Text style={{fontSize:23,marginRight:14}}>{m[0]}</Text><Text style={s.menuText}>{m[1]}</Text><Text style={{marginLeft:'auto',color:colors.muted}}>›</Text></TouchableOpacity>)}<Button title="Đăng xuất" secondary onPress={async()=>{await logout();setUser(null);}}/></Screen>;
}
function ListScreen({route,navigation}){
 const {user}=useContext(AuthContext); const kind=route.params.kind;const config={
  Children:{url:'/children',title:'Hồ sơ trẻ',fields:['fullName','className','dateOfBirth'],labels:['Họ tên','Lớp','Ngày sinh']},
  Authorizations:{url:'/authorizations',title:'Người được phép đón',fields:['fullName','relationship','phone','status'],labels:['Họ tên','Quan hệ','Điện thoại','Trạng thái']},
  Logs:{url:'/daily-logs',title:'Nhật ký sinh hoạt',fields:['date','meals','nap','activities','health'],labels:['Ngày','Bữa ăn','Giấc ngủ','Hoạt động','Sức khỏe']},
  Handovers:{url:'/handovers',title:'Bàn giao',fields:['occurredAt','direction','note','parentConfirmedAt'],labels:['Thời gian','Loại','Ghi chú','Phụ huynh xác nhận']}
 }[kind];
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const load=async()=>{try{setError('');const r=await api.get(config.url);setItems(r.data.data||[]);}catch(e){setError(e.response?.data?.message||'Lỗi kết nối máy chủ.');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const display=(item,key)=>{let v=item[key];if(key==='childId')return v?.fullName||'';if(key==='date'||key==='occurredAt')return v?new Date(v).toLocaleDateString('vi-VN'):'';if(key==='direction')return v==='pickup'?'Đón trẻ':'Trả trẻ';if(key==='parentConfirmedAt')return v?'Đã xác nhận':'Chưa xác nhận';return String(v??'—');};
 return <Screen refreshing={loading} onRefresh={load}><Text style={s.pageTitle}>{config.title}</Text>{error?<Text style={s.error}>{error}</Text>:null}{loading?<ActivityIndicator color={colors.green}/>:items.length===0?<Card><Text style={s.muted}>Chưa có dữ liệu.</Text></Card>:items.map((item,i)=><Card key={item._id||i}><Text style={s.cardTitle}>{item.childId?.fullName||item.fullName||`Bản ghi ${i+1}`}</Text>{config.fields.map((f,j)=><Text key={f} style={s.line}><Text style={s.muted}>{config.labels[j]}: </Text>{display(item,f)}</Text>)}{kind==='Handovers'&&user?.role==='parent'&& !item.parentConfirmedAt?<Button title="Xác nhận bàn giao" onPress={async()=>{try{await api.patch(`/handovers/${item._id}/confirm`);Alert.alert('Thành công','Đã xác nhận bàn giao.');load();}catch(e){Alert.alert('Lỗi',e.response?.data?.message||'Không thể xác nhận.');}}}/>:null}</Card>)}{kind==='Authorizations'?<Button title="＋ Đăng ký người đón" onPress={()=>navigation.navigate('CreateAuthorization',{reload:load})}/>:null}</Screen>;
}
function CreateAuthorization({navigation,route}){
 const [childId,setChildId]=useState('');const [fullName,setFullName]=useState('');const [relationship,setRelationship]=useState('');const [phone,setPhone]=useState('');const [busy,setBusy]=useState(false);
 const submit=async()=>{if(!childId||!fullName||!relationship||!phone)return Alert.alert('Thiếu thông tin','Vui lòng nhập đầy đủ các trường.');try{setBusy(true);await api.post('/authorizations',{childId,fullName,relationship,phone});Alert.alert('Thành công','Đã gửi đăng ký người đón.');navigation.goBack();}catch(e){Alert.alert('Không thành công',e.response?.data?.message||'Vui lòng thử lại.');}finally{setBusy(false);}};
 return <Screen><Text style={s.pageTitle}>Đăng ký người đón</Text><Card><Text style={s.muted}>Nhập mã hồ sơ trẻ (lấy từ API hoặc nhờ nhà trường cung cấp).</Text><Field label="Mã hồ sơ trẻ (childId)" value={childId} onChangeText={setChildId}/><Field label="Họ tên người đón" value={fullName} onChangeText={setFullName}/><Field label="Quan hệ với trẻ" value={relationship} onChangeText={setRelationship}/><Field label="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/><Button title={busy?'Đang gửi...':'Gửi đăng ký'} onPress={submit}/></Card></Screen>;
}
function AppNavigator(){
 const {user}=useContext(AuthContext);
 return <NavigationContainer><Stack.Navigator screenOptions={{headerStyle:{backgroundColor:colors.dark},headerTintColor:'#fff',contentStyle:{backgroundColor:colors.bg}}}>{!user?<Stack.Screen name="Login" component={LoginScreen} options={{headerShown:false}}/>:<><Stack.Screen name="Home" component={HomeScreen} options={{title:'DAYCARE'}}/><Stack.Screen name="Children" options={{title:'Hồ sơ trẻ'}}>{p=><ListScreen {...p} route={{...p.route,params:{kind:'Children'}}}/>}</Stack.Screen><Stack.Screen name="Authorizations" options={{title:'Người đón'}}>{p=><ListScreen {...p} route={{...p.route,params:{kind:'Authorizations'}}}/>}</Stack.Screen><Stack.Screen name="Logs" options={{title:'Nhật ký'}}>{p=><ListScreen {...p} route={{...p.route,params:{kind:'Logs'}}}/>}</Stack.Screen><Stack.Screen name="Handovers" options={{title:'Bàn giao'}}>{p=><ListScreen {...p} route={{...p.route,params:{kind:'Handovers'}}}/>}</Stack.Screen><Stack.Screen name="CreateAuthorization" component={CreateAuthorization} options={{title:'Đăng ký người đón'}}/></>}</Stack.Navigator></NavigationContainer>;
}
export default function App(){
 const [user,setUser]=useState(null),[checking,setChecking]=useState(true);
 useEffect(()=>{(async()=>{try{const token=await getSavedToken();if(token){const r=await api.get('/auth/me');setUser(r.data.user);} }catch{await logout();}finally{setChecking(false);}})();},[]);
 if(checking)return <View style={s.login}><ActivityIndicator size="large" color={colors.green}/><Text style={s.muted}>Đang khởi tạo DAYCARE...</Text></View>;
 return <AuthContext.Provider value={{user,setUser}}><AppNavigator/></AuthContext.Provider>;
}
const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:colors.bg},login:{flex:1,backgroundColor:colors.bg,alignItems:'center',justifyContent:'center',padding:25},logo:{fontSize:30,fontWeight:'900',color:colors.dark,letterSpacing:2},subtitle:{color:colors.muted,marginTop:5},label:{fontWeight:'700',color:colors.dark,marginBottom:6},input:{backgroundColor:colors.white,borderWidth:1,borderColor:'#e1ebe4',borderRadius:11,padding:13,color:colors.dark},button:{backgroundColor:colors.green,padding:14,borderRadius:11,alignItems:'center',marginTop:10},secondary:{backgroundColor:colors.mint,borderWidth:1,borderColor:'#cfe8d8'},buttonText:{color:'#fff',fontWeight:'800'},hero:{backgroundColor:colors.dark,borderRadius:18,padding:22,marginBottom:18},heroTitle:{color:'#fff',fontSize:24,fontWeight:'800',marginVertical:9},stats:{flexDirection:'row',flexWrap:'wrap',gap:10},card:{backgroundColor:'#fff',padding:16,borderRadius:14,marginBottom:12,borderWidth:1,borderColor:'#e7eee9',flexGrow:1,flexBasis:'45%'},muted:{color:colors.muted},number:{fontSize:27,fontWeight:'800',color:colors.dark,marginTop:7},section:{fontSize:17,fontWeight:'800',color:colors.dark,marginVertical:17},menu:{backgroundColor:'#fff',padding:16,borderRadius:13,marginBottom:10,flexDirection:'row',alignItems:'center'},menuText:{fontWeight:'700',color:colors.dark},pageTitle:{fontSize:23,fontWeight:'900',color:colors.dark,marginBottom:17},cardTitle:{fontSize:16,fontWeight:'800',color:colors.dark,marginBottom:9},line:{marginVertical:3,color:colors.dark},error:{color:colors.red,backgroundColor:'#fdecea',padding:12,borderRadius:10,marginBottom:12}
});
