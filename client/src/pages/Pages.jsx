import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Monitor, UserRound, Building2, Eye, EyeOff, Plus, Clock3, CircleDollarSign,
  CheckCircle2, CalendarDays, Search, Filter, ArrowRight, Laptop, Truck, MapPin,
  ShieldCheck, Cpu, Wifi, Printer, Thermometer, Keyboard, HardDrive, Code2,
  Star, X, PackageCheck, PackageX, PackageOpen, AlertTriangle, MoreHorizontal,
  ChevronRight, Bell, TrendingUp, Users, Wrench, ClipboardCheck,
} from 'lucide-react'
import { AppLayout, Logo } from '../layouts/AppLayout'
import { useAuth } from '../context/AuthContext.jsx'
import { requestService } from '../services/requestService.js'
import { appointmentService } from '../services/appointmentService.js'
import { quoteService } from '../services/quoteService.js'
import { jobService } from '../services/jobService.js'
import { inventoryService } from '../services/inventoryService.js'
import { articleService } from '../services/articleService.js'
import { reportService } from '../services/reportService.js'
import { notificationService } from '../services/notificationService.js'
import { feedbackService } from '../services/feedbackService.js'
import usePolling from '../services/usePolling.js'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

export function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [show, setShow] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const handleLogin = async () => {
    setError('')
    try {
      const user = await login({ email, password })
      const destination = user.role === 'technician' ? '/technician/dashboard' : user.role === 'inventory' ? '/inventory' : user.role === 'manager' ? '/manager/dashboard' : '/customer/dashboard'
      navigate(destination)
    } catch (apiError) {
      setError(apiError.message || 'Login failed')
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <Logo />
        <div className="auth-showcase-copy"><span className="eyebrow">Мэргэжлийн IT дэмжлэг</span><h1>Найдвартай засвар. Тодорхой дэмжлэг. Илүү түргэн үйлчилгээ.</h1><p>Dern-Support нь үйлчлүүлэгч, техникчдэд компьютер засварын процессыг итгэлтэй, ойлгомжтой удирдана.</p></div>
        <div className="computer-visual"><div className="monitor"><Monitor size={92} /><div className="pulse-line" /></div><div className="monitor-base" /></div>
      </section>
      <section className="auth-form-area">
        <div className="auth-form"><div className="mobile-brand"><Logo /></div><span className="eyebrow">Үйлчлүүлэгчийн портал</span><h2>Тавтай морилно уу</h2><p className="muted">Засварын хүсэлтээ удирдахын тулд нэвтрэнэ үү.</p>
          <label>Имэйл хаяг<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ner@company.com" /></label>
          <label>Нууц үг<div className="password-field"><input type={show ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Нууц үгээ оруулна уу" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Нууц үг нуух' : 'Нууц үг харуулах'}>{show ? <EyeOff /> : <Eye />}</button></div></label>
          <div className="form-row"><label className="check-label"><input type="checkbox" />Намайг сануулах</label><button className="text-button">Нууц үг мартсан уу?</button></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button full" onClick={handleLogin}>Нэвтрэх</button>
          <p className="auth-switch">Шинэ хэрэглэгч үү? <Link to="/register">Бүртгүүлэх</Link></p>
        </div>
      </section>
    </div>
  )
}

export function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [accountType, setAccountType] = useState('individual')
  const [form, setForm] = useState({ fullName:'', email:'', phone:'', companyName:'', contactPerson:'', address:'', district:'', password:'', confirmPassword:'' })
  const [error, setError] = useState('')
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const handleRegister = async () => {
    setError('')
    try {
      await register({ customerType: accountType, ...form })
      navigate('/login')
    } catch (apiError) {
      setError(apiError.message || 'Registration failed')
    }
  }
  return (
    <div className="auth-page register-page">
      <section className="auth-showcase"><Logo /><div className="auth-showcase-copy"><span className="eyebrow">Dern-Support-д элсэх</span><h1>Дэмжлэгийн бүх хэрэгцээнд зориулсан нэг бүртгэл.</h1><p>Засварын хүсэлт илгээх, үйлчилгээг хярахын тулд хувь хүний эсвэл байгууллагын бүртгэл үүсгэнэ үү.</p></div></section>
      <section className="auth-form-area"><div className="auth-form register-form"><span className="eyebrow">Бүртгэл үүсгэх</span><h2>Dern-Support-д тавтай морил</h2>
        <div className="account-toggle"><button className={accountType === 'individual' ? 'active' : ''} onClick={() => setAccountType('individual')}><UserRound />Хувь хэрэглэгч</button><button className={accountType === 'business' ? 'active' : ''} onClick={() => setAccountType('business')}><Building2 />Байгууллагын хэрэглэгч</button></div>
        <div className="form-grid">
          {accountType === 'individual' ? <><label>Бүтэн нэр<input value={form.fullName} onChange={(e)=>setField('fullName',e.target.value)} placeholder="Болд Ариун" /></label><label>Имэйл хаяг<input type="email" value={form.email} onChange={(e)=>setField('email',e.target.value)} placeholder="ner@email.com" /></label><label>Утасны дугаар<input value={form.phone} onChange={(e)=>setField('phone',e.target.value)} placeholder="+976 9911 2233" /></label><div /> </> : <><label>Компанийн нэр<input value={form.companyName} onChange={(e)=>setField('companyName',e.target.value)} placeholder="Монгол Тех ХХК" /></label><label>Холбоо барих хүний нэр<input value={form.contactPerson} onChange={(e)=>setField('contactPerson',e.target.value)} placeholder="Болд Ариун" /></label><label>Бизнес имэйл<input type="email" value={form.email} onChange={(e)=>setField('email',e.target.value)} placeholder="support@company.mn" /></label><label>Утасны дугаар<input value={form.phone} onChange={(e)=>setField('phone',e.target.value)} placeholder="+976 9911 2233" /></label><label className="span-2">Байгууллагын хаяг<input value={form.address} onChange={(e)=>setField('address',e.target.value)} placeholder="Улаанбаатар хот, Сүхбаатар дүүрэг" /></label></>}
          <label>Нууц үг<input type="password" value={form.password} onChange={(e)=>setField('password',e.target.value)} placeholder="Нууц үг үүсгэнэ үү" /></label><label>Нууц үг давтах<input type="password" value={form.confirmPassword} onChange={(e)=>setField('confirmPassword',e.target.value)} placeholder="Нууц үгээ давтана уу" /></label>
        </div>
        <label className="check-label terms"><input type="checkbox" />Нэрийн болон үйлчилгээний нөхцөлтэй танилцаж зөвшөөрч байна</label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button full" onClick={handleRegister}>Бүртгэл үүсгэх</button><p className="auth-switch">Бүртгэлтэй хэрэглэгч үү? <Link to="/login">Нэвтрэх</Link></p>
      </div></section>
    </div>
  )
}

const SummaryCard = ({ icon: Icon, label, value, tone = 'blue' }) => <div className="summary-card"><span className={`summary-icon ${tone}`}><Icon /></span><div><p>{label}</p><strong>{value}</strong></div></div>

export function CustomerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [appointments, setAppointments] = useState([])
  const [notifications, setNotifications] = useState({ unread:0, notifications:[] })
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshDashboard = async () => {
    setError('')
    try {
      const [requestResponse, appointmentResponse, notificationResponse, quoteResponse] = await Promise.all([
        requestService.list(), appointmentService.list(), notificationService.list(), quoteService.list()
      ])
      setRequests(requestResponse.data || [])
      setAppointments((appointmentResponse.data || []).filter(a => ['Pending','Confirmed','Rescheduled'].includes(a.status)).slice(0,1))
      setNotifications(notificationResponse.data || { unread:0, notifications:[] })
      setQuotes(quoteResponse.data || [])
    } catch (apiError) {
      setError(apiError.message || 'Серверийн мэдээллийг ачаалж чадсангүй.')
    } finally { setLoading(false) }
  }

  useEffect(() => { refreshDashboard() }, [])
  usePolling(refreshDashboard, 15000)

  const repairs = requests.slice(0,5)
  const firstAppointment = appointments[0]
  const firstSentQuote = quotes.find(q => q.status === 'Sent')
  const activeRequest = requests.find(r => ['Diagnosing','In Repair','Waiting for Parts','Awaiting Quote Approval','Scheduled'].includes(r.status))
  const progressByStatus = { Scheduled:20, Diagnosing:35, 'Awaiting Quote Approval':50, 'Waiting for Parts':65, 'In Repair':80, Completed:100 }
  const activeProgress = activeRequest ? progressByStatus[activeRequest.status] || 10 : 0

  return <AppLayout title="Үйлчлүүлэгчийн хяналтын самбар">
    <PageHeader eyebrow="Миний засварууд" title="Хяналтын самбар" actions={<button className="primary-button" onClick={() => navigate('/customer/request')}><Plus />Шинэ хүсэлт</button>} />
    {error && <p className="form-error" role="alert">{error}</p>}
    {loading ? <div className="loading-panel">Мэдээлэл ачаалж байна…</div> : <>
    <div className="summary-grid"><SummaryCard icon={ClipboardCheck} label="Нийт хүсэлт" value={requests.length}/><SummaryCard icon={Wrench} label="Идэвхтэй засвар" value={requests.filter(r => ['Diagnosing','In Repair','Waiting for Parts'].includes(r.status)).length} tone="amber"/><SummaryCard icon={CircleDollarSign} label="Үнийн санал хүлээж байна" value={quotes.filter(q => q.status==='Sent').length} tone="violet"/><SummaryCard icon={CheckCircle2} label="Дууссан засвар" value={requests.filter(r => r.status==='Completed').length} tone="green"/></div>
    <div className="dashboard-grid"><section className="panel table-panel"><div className="panel-header"><div><h3>Сүүлийн засварын хүсэлтүүд</h3><p>Тохирох төлөвт идэвхтэй мэдээлэл</p></div>{requests.length>0&&<button className="text-button" onClick={()=>navigate('/customer/repairs')}>Бүгдийг харах <ArrowRight size={17}/></button>}</div>
      {requests.length===0?<EmptyState icon={ClipboardCheck} title="Та одоогоор засварын хүсэлт илгээгүй байна" description="Шинэ бүтээгдэхүүн засваруулах эсвэл мэдлэгийн сангаас шийдэл хайж болно." action={<button className="primary-button" onClick={()=>navigate('/customer/request')}><Plus />Хүсэлт үүсгэх</button>} />:<div className="table-wrap"><table><thead><tr><th>Хүсэлт</th><th>Төхөөрөмж</th><th>Илгэсэн огноо</th><th>Төлөв</th><th>Төлөвлөсөн дуусгах огноо</th><th /></tr></thead><tbody>{repairs.map(request=><tr key={request.id}><td><strong>{request.request_number}</strong></td><td>{request.device_type}</td><td>{new Date(request.created_at).toLocaleString('mn-MN',{timeZone:'Asia/Ulaanbaatar',year:'numeric',month:'2-digit',day:'2-digit'})}</td><td>{request.status}</td><td>{request.updated_at ? new Date(request.updated_at).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar'}) : 'Хэвтүүлээгүй'}</td><td><button className="icon-button" onClick={()=>navigate('/customer/repairs')} aria-label={`${request.request_number} дэлгэрэнгүй`}><ChevronRight /></button></td></tr>)}</tbody></table></div>}
    </section>
    <aside className="dashboard-side"><section className="panel compact-panel"><div className="panel-header"><h3>Ойрын товлолт</h3><CalendarDays /></div>{firstAppointment?<div className="appointment"><div className="date-box"><strong>{new Date(firstAppointment.start_time).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar',day:'2-digit'})}</strong><span>{new Date(firstAppointment.start_time).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar',month:'short'})}</span></div><div><strong>{firstAppointment.location || 'Цагийн үйлчилгээ'}</strong><p>{firstAppointment.request_number} · {new Date(firstAppointment.start_time).toLocaleTimeString('mn-MN',{timeZone:'Asia/Ulaanbaatar',hour:'2-digit',minute:'2-digit'})}</p></div></div>:<EmptyState title="Товлолт байхгүй" description="Шинэ хүсэлт илгээхдээ цаг сонгоно уу." />}</section><section className="panel compact-panel"><div className="panel-header"><h3>Одоогийн засварын явц</h3><span className="progress-value">{activeProgress}%</span></div>{activeRequest?<><div className="progress-bar"><span style={{width:`${activeProgress}%`}} /></div><p className="muted">{activeRequest.request_number} · {activeRequest.status}</p></>:<p className="muted">Идэвхтэй засвар байхгүй.</p>}</section></aside></div>
    <div className="bottom-grid"><section className="panel"><div className="panel-header"><h3>Үнийн санал хүлээж байна</h3>{firstSentQuote&&<span className="status-badge waiting">Зөвшөөрөл шаардлагатай</span>}</div>{firstSentQuote?<><div className="quote-preview"><div><p>Нийт дүн</p><strong>{Number(firstSentQuote.total_amount).toLocaleString('mn-MN')} ₮</strong></div></div><button className="secondary-button full" onClick={() => navigate('/customer/repairs')}>Үнийн саналыг нягтлах</button></>:<EmptyState title="Хүлээгдэж буй санал алга" description="Техникч санал илгээгээгүй байна." />}</section><section className="panel"><div className="panel-header"><h3>Мэдлэгийн сан</h3><BookOpenIcon /></div><div className="shortcut-list"><button onClick={()=>navigate('/knowledge-base')}><Laptop />Зөөврийн компьютер удаан ажиллах<ChevronRight /></button><button onClick={()=>navigate('/knowledge-base')}><Wifi />Wi-Fi холболтын асуудал<ChevronRight /></button><button onClick={()=>navigate('/knowledge-base')}><Monitor />Монитор дохиогүй<ChevronRight /></button></div></section></div>
    </>}
  </AppLayout>
}

function BookOpenIcon(){return <ShieldCheck />}

function StatusBadge({status}) { const normalized=status.toLowerCase(); const cls=normalized==='completed'?'success':normalized.includes('repair')?'primary':normalized.includes('awaiting')?'warning':'neutral'; return <span className={`status-badge ${cls}`}><span className="status-dot" />{status}</span> }

export function SupportRequest() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isBusiness = user?.role === 'business'
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dateValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const [method,setMethod]=useState(isBusiness ? 'onsite' : 'branch_dropoff')
  const [slot,setSlot]=useState('10:30')
  const [appointmentDate,setAppointmentDate]=useState(dateValue(tomorrow))
  const [form,setForm]=useState({deviceType:'Laptop',manufacturer:'',model:'',operatingSystem:'Windows 11',problemCategory:'Hardware Failure',problemDescription:'',troubleshootingSteps:'',branch:'Улаанбаатар төв салбар',address:'',district:'Сүхбаатар'})
  const [isSubmitting,setIsSubmitting]=useState(false)
  const [successMessage,setSuccessMessage]=useState('')
  const [errorMessage,setErrorMessage]=useState('')
  const slots=['09:00','10:30','12:00','14:30','16:00']
  const setField=(name,value)=>setForm(current=>({...current,[name]:value}))
  const submitRequest = async () => {
    setErrorMessage(''); setSuccessMessage('')
    if(!form.deviceType||!form.problemCategory||!form.problemDescription.trim()){
      setErrorMessage('Төхөөрөмжийн төрөл болон асуудлын тайлбарыг заавал бөглөнө үү.')
      return
    }
    setIsSubmitting(true)
    try {
      const response = await requestService.create({
        deviceType:form.deviceType,
        manufacturer:form.manufacturer,
        model:form.model,
        operatingSystem:form.operatingSystem,
        problemCategory:form.problemCategory,
        problemDescription:form.problemDescription.trim(),
        troubleshootingSteps:form.troubleshootingSteps.trim(),
        serviceMethod:method,
        branch:method==='branch_dropoff'?form.branch:null,
        deliveryAddress:method==='courier'?form.address:null,
        businessAddress:method==='onsite'?form.address:null,
        district:form.district,
        priority:'Medium'
      })
      const [hours,minutes]=slot.split(':').map(Number)
      const start=new Date(`${appointmentDate}T00:00:00`)
      start.setHours(hours,minutes,0,0)
      const end=new Date(start.getTime()+90*60*1000)
      try {
        await appointmentService.create({requestId:response.data.id,startTime:start.toISOString(),endTime:end.toISOString(),location:method==='branch_dropoff'?form.branch:form.address})
        setSuccessMessage(`${response.data.requestNumber} хүсэлт болон цаг авалт амжилттай хадгалагдлаа.`)
      } catch (appointmentError) {
        setSuccessMessage(`${response.data.requestNumber} хүсэлт хадгалагдлаа. Цаг авалт баталгаажаагүй: ${appointmentError.message || 'алдаа гарлаа'}`)
      }
      window.setTimeout(() => navigate('/customer/repairs'),900)
    } catch (error) {
      setErrorMessage(error.message || 'Хүсэлт илгээж чадсангүй. Серверийн холболтоо шалгана уу.')
    } finally { setIsSubmitting(false) }
  }
  return <AppLayout title="Шинэ дэмжлэгийн хүсэлт"><div className="request-layout"><section className="request-form">
    <section className="panel"><div className="panel-header"><div><h3>Төхөөрөмжийн мэдээлэл</h3><p>Юу засварлах ёстойг хэлнэ үү</p></div></div><div className="form-grid"><label>Төхөөрөмжийн төрөл<select value={form.deviceType} onChange={e=>setField('deviceType',e.target.value)}><option value="Laptop">Зөөврийн компьютер</option><option value="Desktop Computer">Ширээний компьютер</option><option value="Printer">Принтер</option><option value="Network Device">Сүлжээний төхөөрөмж</option></select></label><label>Үйлдвэрлэгч<input value={form.manufacturer} onChange={e=>setField('manufacturer',e.target.value)} placeholder="Жишээ: Dell" /></label><label>Төхөөрөмжийн загвар<input value={form.model} onChange={e=>setField('model',e.target.value)} placeholder="Жишээ: Latitude 7440" /></label><label>Үйлдлийн систем<select value={form.operatingSystem} onChange={e=>setField('operatingSystem',e.target.value)}><option>Windows 11</option><option>Windows 10</option><option>macOS</option><option>Linux</option></select></label></div></section>
    <section className="panel"><div className="panel-header"><h3>Асуудлын дэлгэрэнгүй</h3></div><label>Асуудлын ангилал<select value={form.problemCategory} onChange={e=>setField('problemCategory',e.target.value)}><option value="Hardware Failure">Техникийн эвдрэл</option><option value="Software Issue">Програмын асуудал</option><option value="Network">Сүлжээ</option><option value="Operating System">Үйлдлийн систем</option></select></label><label>Асуудлын тайлбар<textarea rows="4" value={form.problemDescription} onChange={e=>setField('problemDescription',e.target.value)} placeholder="Асуудлаа дэлгэрэнгүй тайлбарлана уу" required /></label><label>Өмнө нь хийсэн шалгалт<textarea rows="3" value={form.troubleshootingSteps} onChange={e=>setField('troubleshootingSteps',e.target.value)} placeholder="Өмнө нь хийж үзсэн алхмуудаа бичнэ үү" /></label></section>
    <section className="panel"><div className="panel-header"><h3>Үйлчилгээний арга</h3></div><div className="method-grid">{!isBusiness&&<><button type="button" className={method==='branch_dropoff'?'active':''} onClick={()=>setMethod('branch_dropoff')}><MapPin/><strong>Салбарт өгч засуулах</strong><span>Төхөөрөмжөө салбарт авчирна</span></button><button type="button" className={method==='courier'?'active':''} onClick={()=>setMethod('courier')}><Truck/><strong>Шуудангаар илгээх</strong><span>Бид хүлээн авахыг зохион байгуулна</span></button></>}<button type="button" className={method==='onsite'?'active':''} onClick={()=>setMethod('onsite')}><Building2/><strong>Газарт үзүүлэх дэмжлэг</strong><span>Байгууллагын хэрэглэгчид</span></button></div>{method==='branch_dropoff'&&<label>Салбар сонгох<select value={form.branch} onChange={e=>setField('branch',e.target.value)}><option value="Улаанбаатар төв салбар">Улаанбаатар төв салбар</option><option value="Баянзүрх салбар">Баянзүрх салбар</option></select></label>}{(method==='courier'||method==='onsite')&&<><label>{method==='courier'?'Хүргэлтийн хаяг':'Байгууллагын хаяг'}<input value={form.address} onChange={e=>setField('address',e.target.value)} placeholder="Дүүрэг, хороо, гудамж, байр" /></label><label>Дүүрэг<input value={form.district} onChange={e=>setField('district',e.target.value)} placeholder="Дүүргийн нэр" /></label></>}</section>
    <section className="panel"><div className="panel-header"><h3>Цаг авах</h3></div><label>Өдөр сонгох<input type="date" min={dateValue(new Date())} value={appointmentDate} onChange={e=>setAppointmentDate(e.target.value)} /></label><div className="slot-grid">{slots.map(s=><button type="button" className={slot===s?'active':''} key={s} onClick={()=>setSlot(s)}>{s}</button>)}</div><p className="muted">Цагийн бүс: Улаанбаатар · Үйлчлэх хугацаа: 90 минут</p></section>
  </section><aside className="request-summary"><section className="panel sticky"><div className="panel-header"><h3>Хүсэлтийн хураангуй</h3></div><dl><div><dt>Төхөөрөмж</dt><dd>{[form.manufacturer,form.model].filter(Boolean).join(' ')||form.deviceType}</dd></div><div><dt>Асуудал</dt><dd>{form.problemCategory}</dd></div><div><dt>Үйлчилгээ</dt><dd>{method==='branch_dropoff'?'Салбарт өгөх':method==='courier'?'Хүргэлтээр':'Газарт очих'}</dd></div><div><dt>Цаг</dt><dd>{appointmentDate} · {slot}</dd></div></dl>{errorMessage&&<p className="form-error" role="alert">{errorMessage}</p>}{successMessage&&<p className="success-message" role="status">{successMessage}</p>}<button className="secondary-button full" onClick={()=>navigate('/customer/dashboard')}>Цуцлах</button><button className="primary-button full" disabled={isSubmitting} onClick={submitRequest}>{isSubmitting?'Илгээж байна…':'Хүсэлт илгээх'}</button></section></aside></div></AppLayout>
}

export function RepairTracking(){
  const steps=['Хүсэлт илгээгдсэн','Цаг авалт баталгаажсан','Оношилсон','Таны зөвшөөрлийг хүлээж байна','Засварт байна','Дууссан']
  const [rating,setRating]=useState(0)
  const [requests,setRequests]=useState([])
  const [selectedId,setSelectedId]=useState(null)
  const [selectedDetail,setSelectedDetail]=useState(null)
  const [history,setHistory]=useState([])
  const [quotes,setQuotes]=useState([])
  const [selectedQuote,setSelectedQuote]=useState(null)
  const [loading,setLoading]=useState(true)
  const [message,setMessage]=useState('')
  const [search,setSearch]=useState('')
  const [statusFilter,setStatusFilter]=useState('Бүх төлөв')

  const refreshTracking=async()=>{
    setLoading(true)
    try {
      const response=await requestService.list()
      const rows=response.data||[]
      setRequests(rows)
      if(!selectedId&&rows[0]) setSelectedId(rows[0].id)
    } catch(error) { setRequests([]); setMessage(error.message||'Засварын мэдээллийг ачаалж чадсангүй.') }
    finally { setLoading(false) }
  }
  useEffect(()=>{refreshTracking()},[])
  usePolling(refreshTracking,15000)

  useEffect(()=>{
    if(!selectedId){setSelectedDetail(null);setHistory([]);setQuotes([]);setSelectedQuote(null);return}
    Promise.all([requestService.get(selectedId),requestService.history(selectedId),quoteService.forRequest(selectedId)])
      .then(([detail,historyResponse,quoteResponse])=>{
        setSelectedDetail(detail.data||null)
        setHistory(historyResponse.data||[])
        const quoteRows=quoteResponse.data||[]
        setQuotes(quoteRows)
        setSelectedQuote(quoteRows.find(q=>q.status==='Sent')||quoteRows[0]||null)
      }).catch(error=>setMessage(error.message||'Сонгосон хүсэлт ачаалагдаагүй'))
  },[selectedId])

  const approveQuote=async(quoteId)=>{try{await quoteService.approve(quoteId);setMessage('Үнийн саналыг зөвшөөрлөө. Одоогийн stage дээр төлбөр авдаггүй.');await refreshTracking()}catch(error){setMessage(error.message||'Үнийн саналыг зөвшөөрч чадсангүй')}}
  const rejectQuote=async(quoteId)=>{try{await quoteService.reject(quoteId);setMessage('Үнийн саналыг татгалзлаа.');await refreshTracking()}catch(error){setMessage(error.message||'Үнийн саналыг татгалзаж чадсангүй')}}
  const submitFeedback=async()=>{const jobId=selectedDetail?.job?.id;if(!jobId||!rating)return setMessage('Үнэлгээг сонгоно уу.');try{await feedbackService.submit({jobId,rating,comments:''});setMessage('Үнэлгээг амжилттай илгээлээ.')}catch(error){setMessage(error.message||'Үнэлгээ илгээж чадсангүй')}}

  const filtered=requests.filter(request=>{
    const matchesSearch=`${request.request_number} ${request.device_type}`.toLowerCase().includes(search.toLowerCase())
    const matchesStatus=statusFilter==='Бүх төлөв'||request.status===statusFilter
    return matchesSearch&&matchesStatus
  })

  return <AppLayout title="Миний засварууд"><div className="toolbar"><div className="search-field"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Хүсэлтийн дугаар эсвэл төхөөрөмж хайх" /></div><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>Бүх төлөв</option><option value="In Repair">Засварт байна</option><option value="Completed">Дууссан</option><option value="Awaiting Quote Approval">Таны зөвшөөрлийг хүлээж байна</option></select><button className="secondary-button small" onClick={()=>{setSearch('');setStatusFilter('Бүх төлөв')}}>Шүүлт цэвэрлэх</button></div>
  {message&&<p className="form-error" role="status">{message}</p>}
  {loading?<div className="loading-panel">Хүсэлтийн мэдээлэл ачаалж байна…</div>:requests.length===0?<EmptyState icon={Wrench} title="Засварын хүсэлт алга" description="Та засварын шинэ хүсэлт илгээгээд явцыг энд хянах боломжтой." action={<button className="primary-button" onClick={()=>window.location.assign('/customer/request')}>Шинэ хүсэлт үүсгэх</button>}/>:<>
  <section className="panel"><div className="table-wrap"><table><thead><tr><th>Хүсэлтийн ID</th><th>Төхөөрөмж</th><th>Илгэсэн огноо</th><th>Төлөв</th><th>Сүүлд шинэчилсэн</th><th /></tr></thead><tbody>{filtered.map(request=><tr key={request.id} className={selectedId===request.id?'selected-row':''}><td><strong>{request.request_number}</strong></td><td>{request.device_type}</td><td>{new Date(request.created_at).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})}</td><td>{request.status}</td><td>{new Date(request.updated_at).toLocaleString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})}</td><td><button className="secondary-button small" onClick={()=>setSelectedId(request.id)}>Дэлгэрэнгүй</button></td></tr>)}</tbody></table></div>{filtered.length===0&&<EmptyState title="Хайлтад тохирох хүсэлт алга" description="Нэр эсвэл төлөвийн шүүлтийг өөрчилж үзнэ үү." />}</section>
  {selectedDetail&&<div className="repair-detail-grid"><section className="panel"><div className="panel-header"><div><h3>{selectedDetail.request_number} · {selectedDetail.device_type}</h3><p>{selectedDetail.problem_description}</p></div>{selectedDetail.status&&<StatusBadge status={selectedDetail.status}/>}</div><div className="progress-timeline">{steps.map((step,i)=>{const statusIndex={Submitted:0,Scheduled:1,Diagnosing:2,'Awaiting Quote Approval':3,Approved:3,'In Repair':4,Waiting:'4',Completed:5}[selectedDetail.status]??-1;const isDone=i<=statusIndex&&statusIndex>=0;return <div className={isDone?'done':i===statusIndex+1?'current':''} key={step}><span>{isDone?<CheckCircle2/>:i+1}</span><p>{step}</p></div>})}</div>{history.length>0&&<div className="history-list"><h4>Төлөвийн түүх</h4>{history.map(item=><div key={item.id}><strong>{item.new_status}</strong><span>{new Date(item.created_at).toLocaleString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})}</span></div>)}</div>}</section>
  <section className="panel quotation"><div className="panel-header"><div><h3>Засварын үнийн санал</h3><p>{selectedDetail.request_number}</p></div></div>{selectedQuote?<><div className="diagnosis"><span>Онош</span><strong>{selectedQuote.diagnosis||'Оношилгоо шалгагдаж байна'}</strong></div><div className="quote-lines"><div><span>Ажлын үнэ</span><strong>{Number(selectedQuote.labour_cost||0).toLocaleString('mn-MN')} ₮</strong></div><div className="total"><span>Нийт дүн</span><strong>{Number(selectedQuote.total_amount||0).toLocaleString('mn-MN')} ₮</strong></div></div><p className="info-note"><ShieldCheck/>Засварыг зөвшөөрсөн ч төлбөр одоо авдаггүй.</p>{message&&<p className="success-message" role="status">{message}</p>}<div className="button-row"><button className="primary-button" disabled={selectedQuote.status!=='Sent'} onClick={()=>approveQuote(selectedQuote.id)}><CheckCircle2/>Засварыг зөвшөөрөх</button><button className="danger-button" disabled={selectedQuote.status!=='Sent'} onClick={()=>rejectQuote(selectedQuote.id)}><X/>Үнийн саналыг татгалзах</button></div></>:<EmptyState title="Үнийн санал алга" description="Техникч одоогоор саналыг илгээгээгүй байна." />}</section></div>}
  {selectedDetail?.status==='Completed'&&<section className="panel feedback-panel"><div><h3>Засварын үйлчилгээ танд хэр байсан бэ?</h3><p>Энэ дууссан ажилд 1–5 оноо өгнө үү.</p></div><div className="stars">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setRating(n)} aria-label={`${n} од`} className={n<=rating?'selected':''}><Star fill="currentColor"/></button>)}</div><button className="primary-button" onClick={submitFeedback}>Үнэлгээ илгээх</button></section>}
  </>}
  </AppLayout>
}

export function KnowledgeBase(){
 const [selected,setSelected]=useState('Компьютер асахгүй байна')
 const [apiArticles,setApiArticles]=useState([])
 const [search,setSearch]=useState('')
 useEffect(()=>{articleService.list({search:search||undefined}).then(response=>setApiArticles(response.data||[])).catch(()=>setApiArticles([]))},[search])
 const articles=['Компьютер асахгүй байна','Зөөврийн компьютер удаан ажиллаж байна','Монитор дохио харуулахгүй','Wi-Fi холболтын асуудал','Принтер хариу өгөхгүй','Компьютер хэт халж байна','Програм гацаж байна','Гарын товч ажиллахгүй']
 const categories=[[Cpu,'Техник төхөөрөмж'],[Code2,'Програм'],[Wifi,'Сүлжээ'],[Monitor,'Үйлдлийн систем']]
 return <AppLayout title="Мэдлэгийн сан"><section className="knowledge-search"><span className="eyebrow">Өөрөө дэмжих үйлчилгээ</span><h2>Бид танд юугаар туслах вэ?</h2><div className="search-field large"><Search/><input value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Нийтлэл, төхөөрөмж эсвэл асуудал хайх"/><button onClick={()=>articleService.list({search}).then(r=>setApiArticles(r.data||[]))}>Хайх</button></div></section><div className="category-grid">{categories.map(([Icon,label])=>{const I=Icon; return <button key={label}><I/><strong>{label}</strong><span>12 нийтлэл</span></button>})}</div><div className="knowledge-grid"><section><div className="panel-header"><h3>Алдаа засах нийтлэлүүд</h3></div><div className="article-list">{(apiArticles.length?apiArticles.map(a=>a.title):articles).map(a=><button className={selected===a?'active':''} onClick={()=>setSelected(a)} key={a}><span>{a}</span><ChevronRight/></button>)}</div></section><section className="panel article-detail"><span className="eyebrow">Техник төхөөрөмж</span><h3>{selected}</h3><p>Компьютер асахгүй, дүрс харуулахгүй байвал засварын хүсэлт илгээхээс өмнө доорх шалгалтуудыг хийж үзнэ үү.</p><h4>Боломжтой шалтгаанууд</h4><ul><li>Цахилгааны хангамж эсвэл залгуурыг асуудал</li><li>Дотоод кабель сул байна</li><li>Батарей эсвэл RAM эвдэрсэн байна</li></ul><h4>Алдаа засах заавар</h4><ol><li>Гадны төхөөрөмжүүдийг салгаад цахилгааны кабель сайн залгасан эсэхийг шалгана уу.</li><li>Асаах товчийг 10 секунд дарж, дараа нь цахилгааг дахин холбоно уу.</li><li>Бүх нэмэлт төхөөрөмжийг салгаад компьютероо дахин асаана уу.</li><li>Асуудал үргэлжилбэл төхөөрөмжийг ашиглахаа зогсоож дэмжлэгийн хүсэлт илгээнэ үү.</li></ol><div className="helpful"><strong>Энэ танд тус болсон уу?</strong><div><button>Тийм</button><button>Үгүй</button></div></div><Link className="primary-button" to="/customer/request">Дэмжлэгийн хүсэлт үүсгэх</Link></section></div></AppLayout>
}

export function TechnicianDashboard(){
 const [apiJobs,setApiJobs]=useState([])
 const [loadingJobs,setLoadingJobs]=useState(true)
 const [jobError,setJobError]=useState('')
 const refreshJobs=async()=>{
   setJobError('')
   try{const response=await jobService.myJobs();setApiJobs(response.data||[])}catch(error){setJobError(error.message||'Ажлын мэдээлэл ачаалагдаагүй')}
   finally{setLoadingJobs(false)}
 }
 useEffect(()=>{refreshJobs()},[])
 usePolling(refreshJobs,15000)
 const today=new Date().toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})
 const [modal,setModal]=useState(false)
 return <AppLayout title="Техникчийн ажлын талбар" role="technician"><div className="summary-grid"><SummaryCard icon={CalendarDays} label="Өнөөдрийн ажил" value={apiJobs.length}/><SummaryCard icon={AlertTriangle} label="Өндөр нэн тэргүүний ажил" value={apiJobs.filter(j=>j.priority==='Urgent'||j.priority==='High').length} tone="amber"/><SummaryCard icon={Wrench} label="Засварт явж буй ажил" value={apiJobs.filter(j=>['In Repair','Diagnosing','Awaiting Parts','Awaiting Approval'].includes(j.status)).length} tone="violet"/><SummaryCard icon={CheckCircle2} label="Дууссан ажил" value={apiJobs.filter(j=>j.status==='Completed').length} tone="green"/></div><div className="dashboard-grid"><section className="panel"><div className="panel-header"><h3>Хуваарилагдсан ажилууд</h3><button className="secondary-button small">Өнөөдөр</button></div><div className="table-wrap"><table><thead><tr><th>Ажлын ID</th><th>Үйлчлүүлэгч</th><th>Төхөөрөмж</th><th>Асуудал</th><th>Цаг</th><th>Чухаллэл</th><th>Төлөв</th><th /></tr></thead><tbody>{apiJobs.map(j=>[`JOB-${j.id}`,j.customer_name,j.device_type,j.problem_description,j.appointment_time?new Date(j.appointment_time).toLocaleTimeString('mn-MN',{timeZone:'Asia/Ulaanbaatar',hour:'2-digit',minute:'2-digit'}):'Цаг хуваарилаагүй',j.priority,j.status]).map(j=><tr key={j[0]}><td><strong>{j[0]}</strong></td><td>{j[1]}</td><td>{j[2]}</td><td>{j[3]}</td><td>{j[4]}</td><td><PriorityBadge priority={j[5]}/></td><td>{j[6]}</td><td><button className="icon-button" onClick={()=>setModal(true)}><MoreHorizontal/></button></td></tr>)}</tbody></table></div></section><aside className="dashboard-side"><section className="panel compact-panel"><h3>Өдрийн хуваарь</h3><div className="schedule">{apiJobs.slice(0,4).map(job=><div key={job.id}><time>{job.appointment_time?new Date(job.appointment_time).toLocaleTimeString('mn-MN',{timeZone:'Asia/Ulaanbaatar',hour:'2-digit',minute:'2-digit'}):'Цаггүй'}</time><span><strong>JOB-{job.id}</strong><small>{job.device_type} · {job.status}</small></span></div>)}{apiJobs.length===0&&<p className="muted">Өнөөдөр хуваарилагдсан ажил алга.</p>}</div></section><section className="panel compact-panel"><h3>Сүүлийн үйл ажиллагаа</h3><ul className="activity-list">{apiJobs.slice(0,3).map(job=><li key={job.id}>{job.status==='Completed'?<CheckCircle2/>:<Wrench/>} JOB-{job.id}: {job.status}</li>)}{apiJobs.length===0&&<li><Bell/>Сүүлийн үйл ажиллагаа алга.</li>}</ul></section></aside></div>{modal&&<div className="modal-backdrop"><section className="modal job-modal" role="dialog" aria-modal="true"><div className="panel-header"><div><span className="eyebrow">Ажил JOB-240</span><h3>Засварын ажлын дэлгэрэнгүй</h3></div><button className="icon-button" onClick={()=>setModal(false)}><X/></button></div><div className="form-grid"><label>Device<input defaultValue="Dell Latitude 7440" /></label><label>Customer<input defaultValue="Enerel Munkh" /></label><label>Оношилгооны тэмдэглэл<textarea rows="3" defaultValue="Storage device failure. System cannot boot reliably." /></label><label>Засварын төлөв<select><option>In Diagnosis</option><option>Awaiting Parts</option><option>In Repair</option><option>Completed</option></select></label><label>Сэлбэг сонгох<select><option>SSD 512GB</option><option>DDR4 RAM 8GB</option><option>Laptop Battery</option></select></label><label>Ажлын үнэ<input defaultValue="35,000 ₮" /></label></div><div className="quote-summary"><span>Parts: 120,000 ₮</span><strong>Total: 155,000 ₮</strong></div><div className="button-row"><button className="secondary-button" onClick={()=>setModal(false)}>Төлөв шинэчлэх</button><button className="primary-button">Үнийн санал илгээх</button></div></section></div>}</AppLayout>
}
function PriorityBadge({priority}){const normalized=priority.toLowerCase();const cls=normalized==='urgent'?'urgent':normalized==='high'?'high':normalized==='medium'?'medium':'low';return <span className={`priority-badge ${cls}`}>{priority}</span>}

export function Inventory(){
 const [modal,setModal]=useState(false)
 const [apiParts,setApiParts]=useState([])
 const [inventoryLoading,setInventoryLoading]=useState(true)
 const [inventoryError,setInventoryError]=useState('')
 const [search,setSearch]=useState('')
 const [categoryFilter,setCategoryFilter]=useState('Бүх ангилал')
 const [statusFilter,setStatusFilter]=useState('Бүх нөөцийн төлөв')
 const refreshParts=async()=>{
   setInventoryError('')
   try{const response=await inventoryService.list({search:search||undefined,category:categoryFilter==='Бүх ангилал'?undefined:categoryFilter});setApiParts(response.data||[])}catch(error){setInventoryError(error.message||'Бараа материал ачаалагдаагүй')}
   finally{setInventoryLoading(false)}
 }
 useEffect(()=>{refreshParts()},[search,categoryFilter])
 usePolling(refreshParts,15000)

 return <AppLayout title="Бараа материалын удирдлага" role="technician"><div className="summary-grid"><SummaryCard icon={PackageCheck} label="Нийт сэлбэг" value={apiParts.length}/><SummaryCard icon={PackageOpen} label="Боломжтой нөөц" value={apiParts.reduce((sum,p)=>sum+Number(p.available_quantity||0),0)} tone="green"/><SummaryCard icon={AlertTriangle} label="Нөөц дутагдалтай" value={apiParts.filter(p=>p.status==='Low Stock').length} tone="amber"/><SummaryCard icon={PackageX} label="Нөөц дууссан" value={apiParts.filter(p=>p.status==='Out of Stock'||p.status==='Fully Reserved').length} tone="red"/></div><div className="toolbar"><div className="search-field"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="SKU эсвэл сэлбэгийн нэрээр хайх"/></div><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option>Бүх ангилал</option><option>Storage</option><option>Memory</option><option>Power</option><option>Battery</option><option>Network</option></select><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>Бүх нөөцийн төлөв</option><option value="In Stock">Нөөцтэй</option><option value="Low Stock">Нөөц дутагдалтай</option><option value="Out of Stock">Нөөц дууссан</option><option value="Fully Reserved">Бүгд нөөцлөгдсөн</option></select><button className="primary-button" onClick={()=>setModal(true)}><Plus/>Шинэ сэлбэг нэмэх</button></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Сэлбэгийн ID</th><th>Сэлбэгийн нэр</th><th>Ангилал</th><th>Нэгж үнэ</th><th>Бодит нөөц</th><th>Захиалагдсан</th><th>Боломжтой</th><th>Төлөв</th><th>Байрлал</th><th /></tr></thead><tbody>{apiParts.filter(p=>statusFilter==='Бүх нөөцийн төлөв'||p.status===statusFilter).map(p=>[p.sku,p.name,p.category,`${Number(p.unit_price).toLocaleString('mn-MN')} ₮`,p.physical_stock,p.reserved_quantity,p.available_quantity,p.status,p.storage_location]).map(p=><tr key={p[0]}><td><strong>{p[0]}</strong></td><td>{p[1]}</td><td>{p[2]}</td><td>{p[3]}</td><td>{p[4]}</td><td>{p[5]}</td><td>{p[6]}</td><td><StockBadge status={p[7]}/></td><td>{p[8]}</td><td><button className="secondary-button small" onClick={()=>setModal(true)}>Засах</button></td></tr>)}</tbody></table></div></section>{modal&&<div className="modal-backdrop"><section className="modal"><div className="panel-header"><h3>Сэлбэг нэмэх / засах</h3><button className="icon-button" onClick={()=>setModal(false)}><X/></button></div><div className="form-grid"><label>Сэлбэгийн нэр<input defaultValue="Laptop Battery" /></label><label>Ангилал<select><option>Battery</option><option>Storage</option><option>Memory</option><option>Power</option></select></label><label>Нэгж үнэ<input defaultValue="145,000 ₮" /></label><label>Бодит нөөц<input type="number" defaultValue="6" /></label><label>Захиалагдсан нөөц<input type="number" defaultValue="6" /></label><label>Хадгалах байрлал<input defaultValue="C-01" /></label></div><p className="info-note"><AlertTriangle/>When all physical stock is reserved, the part is fully reserved and remains unavailable for new jobs.</p><div className="button-row"><button className="secondary-button" onClick={()=>setModal(false)}>Цуцлах</button><button className="primary-button" onClick={()=>inventoryService.create({sku:`SP-${Date.now().toString().slice(-6)}`,name:'Laptop Battery',category:'Battery',description:'Replacement laptop battery',unitPrice:145000,physicalStock:6,minimumStock:2,storageLocation:'C-01'}).then(()=>{setModal(false);inventoryService.list().then(r=>setApiParts(r.data||[]))}).catch(()=>{})}>Сэлбэг хадгалах</button></div></section></div>}</AppLayout>
}
function StockBadge({status}){const cls=status==='In Stock'?'success':status==='Low Stock'?'warning':status==='Fully Reserved'?'neutral':'danger';return <span className={`status-badge ${cls}`}><span className="status-dot"/> {status}</span>}

export function ManagerDashboard(){
 const [dashboard,setDashboard]=useState(null)
 const [commonIssues,setCommonIssues]=useState([])
 const [locations,setLocations]=useState([])
 const [technicians,setTechnicians]=useState([])
 const [requestRows,setRequestRows]=useState([])
 const [repairTime,setRepairTime]=useState(null)
 const [satisfaction,setSatisfaction]=useState(null)
 const [period,setPeriod]=useState('30d')
 const [customStart,setCustomStart]=useState('')
 const [customEnd,setCustomEnd]=useState('')

 const refreshReports=async()=>{
   const params={period}
   if(period==='custom'){params.startDate=customStart;params.endDate=customEnd}
   const [dashboardResponse,requestResponse,issueResponse,locationResponse,technicianResponse,repairTimeResponse,satisfactionResponse]=await Promise.all([
     reportService.dashboard(params),reportService.requests(params),reportService.commonIssues(params),reportService.locations(params),reportService.technicians(params),reportService.repairTime(params),reportService.satisfaction(params)
   ])
   setDashboard(dashboardResponse.data||null)
   setRequestRows(requestResponse.data||[])
   setCommonIssues(issueResponse.data||[])
   setLocations(locationResponse.data||[])
   setTechnicians(technicianResponse.data||[])
   setRepairTime(repairTimeResponse.data||null)
   setSatisfaction(satisfactionResponse.data||null)
 }
 useEffect(()=>{refreshReports().catch(()=>{setDashboard(null);setRequestRows([]);setCommonIssues([]);setLocations([]);setTechnicians([])})},[period,customStart,customEnd])
 usePolling(refreshReports,15000)

 const requestData=requestRows.map(row=>({month:row.date,value:row.count}))
 const problemData=commonIssues
 const statusData=(dashboard?.statusDistribution||[])
 const completionData=repairTime?.durations?.length?[{name:'Нийт засварын хугацаа',value:Number(repairTime.average||0)}]:[]
 const satisfactionData=(satisfaction?.distribution||[]).map(row=>({rating:`${row.rating} од`,value:row.value}))
 const locationData=locations
 const colors=['#1F4E79','#4C78A8','#7FA6C9','#AABED1']
 return <AppLayout title="Менежерийн хяналтын самбар" role="manager"><div className="toolbar manager-toolbar"><div><span className="eyebrow">Бизнесийн ерөнхий мэдээлэл</span><h2>Үзүүлэлтийн шинжилгээ</h2></div><div className="report-filter"><label>Тайлангийн муж<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="today">Өнөөдөр</option><option value="7d">Сүүлийн 7 хоног</option><option value="30d">Сүүлийн 30 хоног</option><option value="month">Энэ сар</option><option value="custom">Өөр огноо</option></select></label>{period==='custom'&&<><label>Эхлэх огноо<input type="date" value={customStart} onChange={e=>setCustomStart(e.target.value)} /></label><label>Дуусах огноо<input type="date" value={customEnd} onChange={e=>setCustomEnd(e.target.value)} /></label></>}</div></div><div className="summary-grid manager-summary"><SummaryCard icon={ClipboardCheck} label="Нийт дэмжлэгийн хүсэлт" value={dashboard?.totalSupportRequests ?? '—'}/><SummaryCard icon={CheckCircle2} label="Дууссан засвар" value={dashboard?.completedRepairs ?? '—'} tone="green"/><SummaryCard icon={Clock3} label="Засварын дундаж хугацаа" value={repairTime?.average!=null?`${Number(repairTime.average).toFixed(1)} өдөр`:'Өгөгдөл алга'} tone="violet"/><SummaryCard icon={Star} label="Үйлчлүүлэгчийн сэтгэл ханамж" value={dashboard?.customerSatisfaction!=null?`${Number(dashboard.customerSatisfaction).toFixed(1)}%`:'Өгөгдөл алга'} tone="amber"/><SummaryCard icon={Wrench} label="Хүлээгдэж буй засвар" value={dashboard?.pendingRepairs ?? '—'} tone="amber"/><SummaryCard icon={Building2} label="Газарт үзсэн айлтгал" value={dashboard?.activeRepairs ?? '—'} tone="blue"/></div><div className="chart-grid"><ChartCard title="Хугацааны дагуух дэмжлэгийн хүсэлт"><ResponsiveContainer width="100%" height={230}><LineChart data={requestData}><CartesianGrid stroke="#E7EDF3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#1F4E79" strokeWidth={3}/></LineChart></ResponsiveContainer></ChartCard><ChartCard title="Түгээмэл техникийн асуудлууд"><ResponsiveContainer width="100%" height={230}><BarChart data={problemData} layout="vertical"><CartesianGrid stroke="#E7EDF3"/><XAxis type="number"/><YAxis type="category" dataKey="name" width={70}/><Tooltip/><Bar dataKey="value" fill="#1F4E79" radius={[0,4,4,0]}/></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Засварын төлөвийн хуваарилалт"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={statusData} dataKey="value" innerRadius={58} outerRadius={88} paddingAngle={2}>{statusData.map((_,i)=><Cell key={i} fill={colors[i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></ChartCard><ChartCard title="Засварын дундаж дуусах хугацаа"><ResponsiveContainer width="100%" height={230}><BarChart data={completionData}><CartesianGrid stroke="#E7EDF3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#4C78A8" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Үйлчлүүлэгчийн сэтгэл ханамж"><ResponsiveContainer width="100%" height={230}><BarChart data={satisfactionData}><CartesianGrid stroke="#E7EDF3"/><XAxis dataKey="rating"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#1F4E79" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Бизнесийн дэмжлэгийн байршил"><ResponsiveContainer width="100%" height={230}><BarChart data={locationData}><CartesianGrid stroke="#E7EDF3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#7FA6C9" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></ChartCard></div><div className="bottom-grid"><section className="panel"><div className="panel-header"><h3>Сүүлийн дэмжлэгийн хүсэлтүүд</h3><button className="text-button">View all</button></div><div className="table-wrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Issue</th><th>Status</th></tr></thead><tbody>{[['DS-1042','Bold Ariun','Laptop freeze','Awaiting Approval'],['DS-1041','Altai LLC','Printer network','In Repair'],['DS-1040','Enerel M.','Desktop boot','Completed']].map(r=><tr key={r[0]}><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td>{r[2]}</td><td><StatusBadge status={r[3]}/></td></tr>)}</tbody></table></div></section><section className="panel"><div className="panel-header"><h3>Техникчийн ажиллах үр дүн</h3></div><div className="performance-list"><div><span>Temuulen</span><strong>92%</strong><div className="progress-bar"><span style={{width:'92%'}}/></div></div><div><span>Enerel</span><strong>88%</strong><div className="progress-bar"><span style={{width:'88%'}}/></div></div><div><span>Naran</span><strong>84%</strong><div className="progress-bar"><span style={{width:'84%'}}/></div></div></div></section></div><div className="bottom-grid"><section className="panel"><div className="panel-header"><h3>Үйлчлүүлэгчийн санал</h3></div><div className="feedback-preview"><div className="stars static"><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/></div><p>“Fast diagnosis and clear explanation of the repair.”</p><span>Bold Ariun · DS-1042</span></div></section><section className="panel"><div className="panel-header"><h3>Нөөц дутагдалын мэдэгдэл</h3><AlertTriangle/></div><div className="shortcut-list"><button><span>SSD 512GB</span><strong>5 available</strong></button><button><span>DDR4 RAM 16GB</span><strong>1 available</strong></button><button><span>CPU Cooling Fan</span><strong>2 available</strong></button></div></section></div></AppLayout>
}
function ChartCard({title,children}){return <section className="panel chart-card"><div className="panel-header"><h3>{title}</h3></div>{children}</section>}
