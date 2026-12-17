import React,{useEffect,useRef,useState} from 'react';
import CourseEngagement from './CourseEngagement.jsx';
import CourseFilesStudent from './CourseFilesStudent.jsx';
import {localized,getAcademyLanguage} from './i18n.jsx';
import {BookOpen,CheckCircle2,PlayCircle,Clock,RefreshCw,GraduationCap,Lock,ArrowRight,Wallet,Home,Video,FileText,ClipboardList,Award,LifeBuoy} from 'lucide-react';

const label=v=>localized(v);
const statusLabel=s=>({pending:'قيد المراجعة',approved:'تمت الموافقة',rejected:'مرفوض',paid:'مدفوع',failed:'فشل',cancelled:'ملغى',open:'مفتوحة',in_progress:'قيد المعالجة',resolved:'تم الحل',closed:'مغلقة'}[s]||s||'غير محدد');
const methodLabel=s=>({ccp:'بريد الجزائر CCP',baridimob:'بريدي موب',binance:'Binance',usdt_trc20:'USDT TRC20',paypal:'PayPal',online:'دفع إلكتروني'}[s]||s||'—');
let youtubeApiPromise;
function loadYouTubeApi(){if(window.YT?.Player)return Promise.resolve(window.YT);if(!youtubeApiPromise){youtubeApiPromise=new Promise((resolve,reject)=>{const prior=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prior?.();resolve(window.YT);};let script=document.querySelector('script[data-aca-youtube-api]');if(!script){script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.dataset.acaYoutubeApi='true';script.onerror=()=>reject(new Error('تعذر تحميل مشغل YouTube. تحقق من الاتصال بالإنترنت.'));document.head.appendChild(script);}});}return youtubeApiPromise;}

export default function StudentPortal({supabase,session,notify,page='my-courses',announcements=[]}){
 const [profile,setProfile]=useState({full_name:'',preferred_language:'ar'});
 const [savingProfile,setSavingProfile]=useState(false);
 const [enrollments,setEnrollments]=useState([]);
 const [requests,setRequests]=useState([]);
 const [certificates,setCertificates]=useState([]);
 const [certificateRequests,setCertificateRequests]=useState([]);
 const [tickets,setTickets]=useState([]);
 const [ticketReplies,setTicketReplies]=useState([]);
 const [ticketDraft,setTicketDraft]=useState({subject:'',message:''});
 const [replyDrafts,setReplyDrafts]=useState({});
 const [ticketBusy,setTicketBusy]=useState(false);
 const [selected,setSelected]=useState(null);
 const [modules,setModules]=useState([]);
 const [lessons,setLessons]=useState([]);
 const [progress,setProgress]=useState([]);
 const [active,setActive]=useState(null);
 const [busy,setBusy]=useState(false);
 const [videoUrl,setVideoUrl]=useState('');
 const [videoError,setVideoError]=useState('');
 const [videoWatched,setVideoWatched]=useState(false);
 const [videoWatchSeconds,setVideoWatchSeconds]=useState(0);
 const [lastVideoTime,setLastVideoTime]=useState(0);
 const [videoDuration,setVideoDuration]=useState(0);
 const youtubeHostRef=useRef(null);
 const youtubePlayerRef=useRef(null);
 const youtubeTimerRef=useRef(null);
 const youtubeLastPositionRef=useRef(0);
 const youtubePlayedSecondsRef=useRef(0);
 const [quizzes,setQuizzes]=useState([]);
 const [quizQuestions,setQuizQuestions]=useState([]);
 const [quizAttempts,setQuizAttempts]=useState([]);
 const [activeQuiz,setActiveQuiz]=useState(null);
 const [quizAnswers,setQuizAnswers]=useState({});
 const [quizResult,setQuizResult]=useState(null);
 const [quizBusy,setQuizBusy]=useState(false);
 const [route,setRoute]=useState(page);

 useEffect(()=>{
  const sync=()=>setRoute((window.location.hash||'#my-courses').slice(1));
  window.addEventListener('hashchange',sync);
  return()=>window.removeEventListener('hashchange',sync);
 },[]);
 useEffect(()=>{setRoute(page);},[page]);

 async function load(){
  if(!session?.user?.id)return;
  setBusy(true);
  const [me,e,payments,certs,ticketRes]=await Promise.all([
   supabase.from('profiles').select('full_name,preferred_language').eq('id',session.user.id).maybeSingle(),
   supabase.from('enrollments').select('id,course_id,status,enrolled_at').eq('user_id',session.user.id).in('status',['active','approved','completed']).order('enrolled_at',{ascending:false}),
   supabase.from('payment_requests').select('id,course_id,amount,currency,method,status,created_at,admin_note,provider_reference').eq('user_id',session.user.id).order('created_at',{ascending:false}),
   supabase.from('certificates').select('id,course_id,certificate_code,issued_at,admin_signature').eq('user_id',session.user.id).order('issued_at',{ascending:false}),
   supabase.from('support_tickets').select('id,subject,message,status,priority,created_at,updated_at').eq('user_id',session.user.id).order('created_at',{ascending:false})
  ]);
  if(me.data)setProfile({full_name:me.data.full_name||'',preferred_language:me.data.preferred_language||'ar'});
  if(e.error)notify(e.error.message);
  if(payments.error)notify(payments.error.message);
  if(certs.error)notify(certs.error.message);
  const ids=[...new Set([...(e.data||[]).map(x=>x.course_id),...(payments.data||[]).map(x=>x.course_id).filter(Boolean),...(certs.data||[]).map(x=>x.course_id)])];
  const c=ids.length?await supabase.from('courses').select('id,slug,title,description,cover_path,level,price_usd,price_dzd').in('id',ids):{data:[],error:null};
  if(c.error)notify(c.error.message);
  const joined=(e.data||[]).map(x=>({...x,course:(c.data||[]).find(y=>y.id===x.course_id)})).filter(x=>x.course);
  const courseIds=joined.map(x=>x.course_id);
  if(courseIds.length){const modRes=await supabase.from('course_modules').select('id,course_id').in('course_id',courseIds).eq('is_published',true);const modIds=(modRes.data||[]).map(x=>x.id);const lessonRes=modIds.length?await supabase.from('lessons').select('id,module_id').in('module_id',modIds).eq('is_published',true):{data:[]};const progressRes=await supabase.from('lesson_progress').select('lesson_id').eq('user_id',session.user.id).eq('completed',true);const moduleCourse=Object.fromEntries((modRes.data||[]).map(x=>[x.id,x.course_id]));const counts={};(lessonRes.data||[]).forEach(l=>{const id=moduleCourse[l.module_id];counts[id]??={total:0,done:0};counts[id].total++;if((progressRes.data||[]).some(p=>p.lesson_id===l.id))counts[id].done++;});joined.forEach(x=>{const z=counts[x.course_id]||{total:0,done:0};x.progress_percent=z.total?Math.round(z.done/z.total*100):0;});}
  setEnrollments(joined);
  setRequests((payments.data||[]).map(x=>({...x,course:(c.data||[]).find(y=>y.id===x.course_id)})));
  setCertificates((certs.data||[]).map(x=>({...x,course:(c.data||[]).find(y=>y.id===x.course_id)})));
  const cr=await supabase.from('certificate_requests').select('id,course_id,status,student_note,admin_note,created_at,reviewed_at').eq('user_id',session.user.id).order('created_at',{ascending:false});
  if(cr.error)notify(cr.error.message);setCertificateRequests((cr.data||[]).map(x=>({...x,course:(c.data||[]).find(y=>y.id===x.course_id)})));
  if(ticketRes.error)notify(ticketRes.error.message);
  const ticketRows=ticketRes.data||[];setTickets(ticketRows);
  const ticketIds=ticketRows.map(t=>t.id);
  const replyRes=ticketIds.length?await supabase.from('support_replies').select('id,ticket_id,author_id,body,is_staff,created_at').in('ticket_id',ticketIds).order('created_at'):{data:[],error:null};
  if(replyRes.error)notify(replyRes.error.message);setTicketReplies(replyRes.data||[]);
  setBusy(false);
 }
 useEffect(()=>{load();},[session?.user?.id]);

 async function saveProfile(e){
  e.preventDefault();setSavingProfile(true);
  const {error}=await supabase.from('profiles').update({full_name:profile.full_name,preferred_language:profile.preferred_language}).eq('id',session.user.id);
  setSavingProfile(false);notify(error?error.message:'تم تحديث بيانات حسابك');
 }
 async function openCourse(item){
  setSelected(item);setActive(null);setActiveQuiz(null);setQuizAnswers({});setQuizResult(null);setVideoUrl('');setVideoError('');setVideoWatched(false);setVideoWatchSeconds(0);setLastVideoTime(0);setVideoDuration(0);setBusy(true);
  const m=await supabase.from('course_modules').select('id,title,description,sort_order').eq('course_id',item.course_id).eq('is_published',true).order('sort_order');
  if(m.error){notify(m.error.message);setBusy(false);return;}
  setModules(m.data||[]);
  const mids=(m.data||[]).map(x=>x.id);
  const l=mids.length?await supabase.from('lessons').select('id,module_id,title,content,video_provider,video_asset_id,duration_seconds,sort_order,is_preview').in('module_id',mids).eq('is_published',true).order('sort_order'):{data:[],error:null};
  if(l.error)notify(l.error.message);
  setLessons(l.data||[]);
  const quizRes=await supabase.from('quizzes').select('id,title,pass_percentage,lesson_id').eq('course_id',item.course_id).eq('is_published',true).order('created_at',{ascending:false});
  if(quizRes.error)notify(quizRes.error.message);
  const availableQuizzes=quizRes.data||[];setQuizzes(availableQuizzes);
  const quizIds=availableQuizzes.map(q=>q.id);
  const questionRes=quizIds.length?await supabase.from('student_quiz_questions').select('id,quiz_id,question,options,sort_order').in('quiz_id',quizIds).order('sort_order'):{data:[],error:null};
  if(questionRes.error)notify(questionRes.error.message);
  setQuizQuestions(questionRes.data||[]);
  const attemptsRes=quizIds.length?await supabase.from('quiz_attempts').select('quiz_id,passed').eq('user_id',session.user.id).in('quiz_id',quizIds):{data:[],error:null};
  if(attemptsRes.error)notify(attemptsRes.error.message);
  setQuizAttempts(attemptsRes.data||[]);
  const p=await supabase.from('lesson_progress').select('lesson_id,progress_seconds,completed,completed_at').eq('user_id',session.user.id);
  if(p.error)notify(p.error.message);
  setProgress(p.data||[]);
  setBusy(false);
  setRoute('learning');
  if(window.location.hash!=='#learning')window.location.hash='#learning';
 }
 useEffect(()=>{
  if(active?.video_provider!=='youtube'||!active?.video_asset_id)return;
  let cancelled=false;
  youtubeLastPositionRef.current=0;youtubePlayedSecondsRef.current=0;
  const stopTimer=()=>{if(youtubeTimerRef.current){clearInterval(youtubeTimerRef.current);youtubeTimerRef.current=null;}};
  loadYouTubeApi().then(YT=>{if(cancelled||!youtubeHostRef.current)return;youtubePlayerRef.current=new YT.Player(youtubeHostRef.current,{videoId:active.video_asset_id,width:'100%',height:'100%',playerVars:{controls:1,rel:0,playsinline:1,enablejsapi:1,origin:window.location.origin},events:{onReady:event=>{if(cancelled)return;const duration=Math.floor(event.target.getDuration()||active.duration_seconds||0);setVideoDuration(duration);},onError:event=>{if(!cancelled)setVideoError('تعذر تشغيل فيديو YouTube (رمز الخطأ '+event.data+'). تحقق من أن الفيديو متاح وغير محذوف.');},onStateChange:event=>{if(cancelled)return;if(event.data===YT.PlayerState.PLAYING){stopTimer();youtubeTimerRef.current=setInterval(()=>{const player=youtubePlayerRef.current;if(!player||typeof player.getCurrentTime!=='function')return;const now=player.getCurrentTime();const duration=Math.floor(player.getDuration()||active.duration_seconds||0);if(duration>0)setVideoDuration(duration);const delta=now-youtubeLastPositionRef.current;if(delta>0&&delta<=2.5){youtubePlayedSecondsRef.current+=delta;setVideoWatchSeconds(Math.floor(youtubePlayedSecondsRef.current));}else if(delta>4&&now>youtubePlayedSecondsRef.current+4){player.seekTo(youtubePlayedSecondsRef.current,true);}youtubeLastPositionRef.current=player.getCurrentTime();},1000);}else{stopTimer();if(event.data===YT.PlayerState.ENDED){const duration=Math.floor(event.target.getDuration()||active.duration_seconds||0);const threshold=Math.max(1,Math.ceil(duration*0.95));if(duration>0&&youtubePlayedSecondsRef.current>=threshold)setVideoWatched(true);}}}}});}).catch(error=>{if(!cancelled)setVideoError(error.message||'تعذر تشغيل مشغل YouTube.');});
  return()=>{cancelled=true;stopTimer();try{youtubePlayerRef.current?.destroy?.();}catch{}youtubePlayerRef.current=null;};
 },[active?.id,active?.video_provider,active?.video_asset_id]);

 useEffect(()=>{
  let cancelled=false;
  async function resolveVideo(){
   setVideoUrl('');setVideoError('');
   if(!active?.video_provider||!active?.video_asset_id)return;
   if(active.video_provider==='supabase'){
    const {data,error}=await supabase.functions.invoke('course-video-url',{body:{path:active.video_asset_id}});
    if(cancelled)return;
    if(error||!data?.signedUrl){setVideoError(error?.message||data?.error||'تعذر إنشاء رابط مشاهدة آمن. تحقق من صلاحية الدرس وملف الفيديو.');return;}
    setVideoUrl(data.signedUrl);return;
   }
   if(active.video_provider==='youtube'||active.video_provider==='vimeo')return;
   setVideoError('نوع الفيديو غير مدعوم حالياً.');
  }
  resolveVideo();
  return()=>{cancelled=true;};
 },[active?.id,active?.video_provider,active?.video_asset_id,supabase]);

 async function createTicket(e){
  e.preventDefault();if(!ticketDraft.subject.trim()||!ticketDraft.message.trim())return notify('اكتب عنوان الطلب وتفاصيل المشكلة');
  setTicketBusy(true);
  const {error}=await supabase.from('support_tickets').insert({user_id:session.user.id,subject:ticketDraft.subject.trim(),message:ticketDraft.message.trim(),status:'open',priority:'normal'});
  setTicketBusy(false);
  if(error){notify(error.message);return;}
  setTicketDraft({subject:'',message:''});notify('تم إرسال طلب الدعم بنجاح');await load();
 }
 async function sendTicketReply(e,ticket){
  e.preventDefault();const body=(replyDrafts[ticket.id]||'').trim();if(!body)return;
  setTicketBusy(true);
  const {error}=await supabase.from('support_replies').insert({ticket_id:ticket.id,author_id:session.user.id,body,is_staff:false});
  setTicketBusy(false);
  if(error){notify(error.message);return;}
  setReplyDrafts(v=>({...v,[ticket.id]:''}));notify('تم إرسال ردك');await load();
 }
 async function submitQuiz(e){
  e.preventDefault();if(!activeQuiz||quizBusy)return;
  setQuizBusy(true);
  const {data,error}=await supabase.functions.invoke('submit-quiz',{body:{quiz_id:activeQuiz.id,answers:quizAnswers}});
  setQuizBusy(false);
  if(error||!data?.success){notify(data?.error||error?.message||'تعذر تصحيح الاختبار. حاول مجدداً.');return;}
  setQuizResult(data);
  const refreshedAttempts=await supabase.from('quiz_attempts').select('quiz_id,passed').eq('user_id',session.user.id).in('quiz_id',quizzes.map(q=>q.id));
  if(!refreshedAttempts.error)setQuizAttempts(refreshedAttempts.data||[]);
  notify(data.passed?'أحسنت! اجتزت الاختبار بنجاح.':'تم تسجيل نتيجتك. يمكنك المحاولة مجدداً.');
 }
 async function requestCourseCertificate(){
  if(!selected?.course_id)return;
  const {data,error}=await supabase.rpc('request_course_certificate',{p_course_id:selected.course_id,p_student_note:null});
  if(error){notify(error.message);return;}
  if(!data?.success){const messages={lessons_not_completed:'أكمل جميع الدروس المنشورة أولاً.',quizzes_not_passed:'يجب اجتياز جميع اختبارات الدورة أولاً.',course_access_required:'يجب أن تكون ملتحقاً بالدورة.'};notify(messages[data?.error]||data?.error||'تعذر إرسال طلب الشهادة');return;}
  notify(data.status==='approved'?'طلب الشهادة معتمد بالفعل.':'تم إرسال طلب الشهادة إلى المدير للمراجعة والتوقيع.');
  const cr=await supabase.from('certificate_requests').select('id,course_id,status,student_note,admin_note,created_at,reviewed_at').eq('user_id',session.user.id).order('created_at',{ascending:false});
  if(!cr.error)setCertificateRequests(cr.data||[]);
 }
 async function completeLesson(lesson){
  if(['supabase','youtube'].includes(lesson.video_provider)&&(!videoWatched||videoWatchSeconds<Math.max(1,Math.ceil((videoDuration||lesson.duration_seconds||0)*0.95))))return notify('يجب مشاهدة الفيديو حتى نهايته قبل إكمال الدرس.');
  const {error}=await supabase.from('lesson_progress').upsert({user_id:session.user.id,lesson_id:lesson.id,progress_seconds:['supabase','youtube'].includes(lesson.video_provider)?Math.floor(videoWatchSeconds):Math.max(0,lesson.duration_seconds||0),completed:true,completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'});
  if(error)notify(error.message);
  else{const nextProgress=[...progress.filter(x=>x.lesson_id!==lesson.id),{lesson_id:lesson.id,completed:true}];setProgress(nextProgress);const percent=lessons.length?Math.round(lessons.filter(l=>nextProgress.some(p=>p.lesson_id===l.id&&p.completed)).length/lessons.length*100):0;setEnrollments(v=>v.map(x=>x.course_id===selected?.course_id?{...x,progress_percent:percent}:x));notify('تم تسجيل إكمال الدرس');}
 }

 function printCertificate(cert){
  const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const w=window.open('','_blank');
  if(!w){notify('اسمح بفتح نافذة جديدة لطباعة الشهادة');return;}
  const student=escapeHtml(profile.full_name||session.user.email||'Student');
  const course=escapeHtml(label(cert.course?.title)||'Course');
  const code=escapeHtml(cert.certificate_code);
  const date=escapeHtml(cert.issued_at?new Date(cert.issued_at).toLocaleDateString('ar-DZ'):'—');
  const signature=escapeHtml(cert.admin_signature||'إدارة الأكاديمية');
  const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شهادة '+code+'</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#f4f7fa;color:#142943;font-family:Tahoma,Arial,sans-serif}.sheet{height:180mm;border:9px double #159d91;padding:24mm 18mm;text-align:center;background:white;position:relative}.brand{font-weight:bold;letter-spacing:1px;color:#159d91}.title{font-size:38px;margin:24px 0}.name{font-size:32px;color:#159d91;margin:22px 0}.course{font-size:23px}.meta{margin-top:36px;color:#64748b}.code{margin-top:12px;font-size:13px;direction:ltr}.signature{margin-top:28px;font-weight:bold;color:#142943}</style></head><body><main class="sheet"><div class="brand">ALGERIA CODING ACADEMY</div><h1 class="title">شهادة إتمام دورة</h1><p>تشهد الأكاديمية بأن</p><div class="name">'+student+'</div><p>قد أتم بنجاح المسار التعليمي</p><div class="course">'+course+'</div><div class="meta">تاريخ الإصدار: '+date+'</div><div class="code">Certificate ID: '+code+'</div><div class="signature">التوقيع المعتمد: '+signature+'</div></main><script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>';
  w.document.write(html);w.document.close();
 }
 function go(next){setRoute(next);window.location.hash='#'+next;window.scrollTo({top:0,behavior:'smooth'});}
 const completed=lessons.filter(l=>progress.some(p=>p.lesson_id===l.id&&p.completed)).length;
 const allLessonsCompleted=lessons.length>0&&completed===lessons.length;
 const allQuizzesPassed=quizzes.every(q=>quizAttempts.some(a=>a.quiz_id===q.id&&a.passed));
 const certificateEligible=!!selected&&allLessonsCompleted&&allQuizzesPassed;
 const issuedCertificate=!!selected&&certificates.some(cert=>cert.course_id===selected.course_id);
 const currentCertificateRequest=selected&&certificateRequests.find(req=>req.course_id===selected.course_id);
 const currentPage=['my-courses','requests','learning','account','certificates','support'].includes(route)?route:'my-courses';
 const pageTitle={ 'my-courses':'دوراتي','requests':'تتبع طلباتي','learning':'مساحتي التعليمية','account':'حسابي','certificates':'شهاداتي','support':'الدعم الفني'}[currentPage];

 return <section className="student-app wrap" dir={getAcademyLanguage()==='ar'?'rtl':'ltr'}>
  {announcements.filter(a=>a.placement==='student'||a.placement==='both').map(a=><article className='public-announcement student-announcement' key={a.id}>{a.image_url&&<img src={a.image_url} alt='' loading='lazy' decoding='async'/>}<div><small>{a.kind==='advertisement'?'إعلان ترويجي':'إعلان الأكاديمية'}</small><h3>{a.title?.ar||a.title}</h3><p>{a.body?.ar||a.body}</p></div>{a.target_url&&<a className='btn outline' href={a.target_url} target='_blank' rel='noreferrer'>اكتشف المزيد</a>}</article>)}
  <div className="student-app-head">
   <div><span className="eyebrow">ALGERIA CODING ACADEMY</span><h1>{pageTitle}</h1><p>{currentPage==='my-courses'?'جميع الدورات التي التحقت بها ومتابعة تقدمك.':currentPage==='requests'?'تابع حالة طلبات التسجيل والدفع خطوة بخطوة.':currentPage==='learning'?'اختر دورتك، شاهد الدروس، وتابع إنجازك.':'إدارة بيانات حسابك التعليمية.'}</p></div>
   <button className="btn ghost" onClick={load}><RefreshCw size={16}/> تحديث البيانات</button>
  </div>
  <nav className="student-app-nav" aria-label="القائمة التعليمية">
   <a aria-current={currentPage==='my-courses'?'page':undefined} className={currentPage==='my-courses'?'active':''} href="#my-courses" onClick={e=>{e.preventDefault();go('my-courses');}}><BookOpen size={17}/> دوراتي</a>
   <a aria-current={currentPage==='requests'?'page':undefined} className={currentPage==='requests'?'active':''} href="#requests" onClick={e=>{e.preventDefault();go('requests');}}><Wallet size={17}/> تتبع طلباتي</a>
   <a aria-current={currentPage==='learning'?'page':undefined} className={currentPage==='learning'?'active':''} href="#learning" onClick={e=>{e.preventDefault();go('learning');}}><GraduationCap size={17}/> مساحتي التعليمية</a>
   <a aria-current={currentPage==='account'?'page':undefined} className={currentPage==='account'?'active':''} href="#account" onClick={e=>{e.preventDefault();go('account');}}><Home size={17}/> حسابي</a>
   <a aria-current={currentPage==='certificates'?'page':undefined} className={currentPage==='certificates'?'active':''} href="#certificates" onClick={e=>{e.preventDefault();go('certificates');}}><Award size={17}/> شهاداتي</a>
   <a aria-current={currentPage==='support'?'page':undefined} className={currentPage==='support'?'active':''} href="#support" onClick={e=>{e.preventDefault();go('support');}}><LifeBuoy size={17}/> الدعم الفني</a>
  </nav>

  {currentPage==='my-courses'&&<div className="student-page">
   <div className="student-page-title"><div><h2>الدورات المسجل بها</h2><p>الدورات التي تم تفعيلها على حسابك.</p></div><span className="student-count">{enrollments.length} دورة</span></div>
   {busy?<div className="student-empty">جار تحميل دوراتك…</div>:enrollments.length?<div className="student-courses">{enrollments.map(item=><article className="student-course" key={item.id}>
    {item.course.cover_path?<img className="student-course-thumb" src={item.course.cover_path} alt="" loading="lazy" decoding="async"/>:<div className="student-course-icon"><BookOpen/></div>}
    <div className="student-course-info"><span className="eyebrow">{item.course.level||'مسار تعليمي'}</span><h3>{label(item.course.title)}</h3><p>{label(item.course.description)}</p><small>تاريخ الالتحاق: {item.enrolled_at?new Date(item.enrolled_at).toLocaleDateString('ar-DZ'):'—'}</small><div className='student-course-progress'><div><span>التقدم</span><b>{item.progress_percent||0}%</b></div><div className='progress-line'><span style={{width:(item.progress_percent||0)+'%'}}/></div></div></div>
    <button className="btn primary" onClick={()=>openCourse(item)}>فتح الدورة <ArrowRight size={16}/></button>
   </article>)}</div>:<div className="student-empty"><BookOpen/><b>لا توجد دورات مفعّلة حالياً</b><span>بعد الموافقة على طلبك ستظهر دورتك هنا.</span><a className="btn primary" href="#home">استكشف الدورات</a></div>}
  </div>}

  {currentPage==='requests'&&<div className="student-page">
   <div className="student-page-title"><div><h2>طلبات التسجيل والدفع</h2><p>تظهر هنا الطلبات المعلقة والمقبولة والمرفوضة.</p></div><span className="student-count">{requests.length} طلب</span></div>
   {busy?<div className="student-empty">جار تحميل الطلبات…</div>:requests.length?<div className="request-list">{requests.map(r=><article className="request-card" key={r.id}>
    <div className="request-card-main"><div className="request-icon"><Wallet/></div><div><b>{label(r.course?.title)||'طلب دورة تعليمية'}</b><small>{methodLabel(r.method)} · {new Date(r.created_at).toLocaleString('ar-DZ')}</small></div></div>
    <div className="request-card-side"><strong>{Number(r.amount||0).toLocaleString('en-US')} {r.currency}</strong><span className={'request-status '+(r.status==='approved'?'ok':r.status==='rejected'?'bad':'wait')}>{statusLabel(r.status)}</span></div>
    {r.provider_reference&&<small>مرجع العملية: {r.provider_reference}</small>}
    {r.admin_note&&<p className="request-note">ملاحظة الإدارة: {r.admin_note}</p>}
   </article>)}</div>:<div className="student-empty"><Wallet/><b>لا توجد طلبات بعد</b><span>عندما ترسل طلب دفع ستتمكن من متابعة حالته هنا.</span></div>}
  </div>}

  {currentPage==='learning'&&<div className="student-page">
   {!selected?<><div className="student-page-title"><div><h2>مساراتك التعليمية</h2><p>اختر دورة لفتح المنهج ومشاهدة الدروس.</p></div></div>
    {busy?<div className="student-empty">جار التحميل…</div>:enrollments.length?<div className="learning-course-grid">{enrollments.map(item=><button className="learning-course-card" key={item.id} onClick={()=>openCourse(item)}><BookOpen/><b>{label(item.course.title)}</b><span>فتح المنهج والدروس ←</span></button>)}</div>:<div className="student-empty"><GraduationCap/><b>لا توجد دورة متاحة للتعلم</b><span>ستظهر الدورات هنا بعد تفعيل الالتحاق.</span></div>}</>:
    <><div className="learning-topbar"><button className="btn ghost" onClick={()=>setSelected(null)}>← جميع الدورات</button><div><b>{label(selected.course.title)}</b><small>{completed} من {lessons.length} دروس مكتملة</small></div></div>
     <div className="learning-workspace">
      <aside className="lesson-sidebar"><h3>محتويات الدورة</h3><div className="progress-line"><span style={{width:lessons.length?(completed/lessons.length*100)+'%':'0%'}}/></div><small>{lessons.length?Math.round(completed/lessons.length*100):0}% مكتمل</small>
       {modules.map(m=><div className="module-group" key={m.id}><b>{label(m.title)}</b>{lessons.filter(l=>l.module_id===m.id).map(l=><button key={l.id} className={active?.id===l.id?'current':''} onClick={()=>{setActive(l);setActiveQuiz(null);setVideoWatched(false);setVideoWatchSeconds(0);setLastVideoTime(0);setVideoDuration(0);}}><PlayCircle size={15}/><span>{label(l.title)}</span>{progress.some(p=>p.lesson_id===l.id&&p.completed)&&<CheckCircle2 size={14}/>}</button>)}</div>)}{quizzes.length>0&&<div className="module-group"><b><ClipboardList size={15}/> اختبارات الدورة</b>{quizzes.map(q=><button key={q.id} className={activeQuiz?.id===q.id?'current':''} onClick={()=>{setActive(null);setActiveQuiz(q);setQuizAnswers({});setQuizResult(null);}}><ClipboardList size={15}/><span>{label(q.title)}</span></button>)}</div>}
      </aside>
      <article className="lesson-content">{activeQuiz?<form className="quiz-player" onSubmit={submitQuiz}><span className="eyebrow">اختبار الدورة</span><h2>{label(activeQuiz.title)}</h2><p>درجة النجاح المطلوبة: {activeQuiz.pass_percentage||70}%</p>{quizResult?<div className="quiz-result"><b>{quizResult.passed?'مبروك، اجتزت الاختبار':'لم تجتز الاختبار هذه المرة'}</b><strong>{quizResult.score}%</strong><span>الإجابات الصحيحة: {quizResult.correct} من {quizResult.total}</span><button type="button" className="btn outline" onClick={()=>{setQuizAnswers({});setQuizResult(null);}}>إعادة المحاولة</button></div>:<>{quizQuestions.filter(q=>q.quiz_id===activeQuiz.id).map((q,index)=><fieldset className="quiz-question" key={q.id}><legend>{index+1}. {label(q.question)}</legend>{(q.options||[]).map((option,i)=><label key={i}><input type="radio" name={q.id} checked={quizAnswers[q.id]===i} onChange={()=>setQuizAnswers(v=>({...v,[q.id]:i}))}/><span>{label(option.text)}</span></label>)}</fieldset>)}{quizQuestions.filter(q=>q.quiz_id===activeQuiz.id).length===0&&<div className="student-empty">لا توجد أسئلة منشورة في هذا الاختبار بعد.</div>}<button className="btn primary" disabled={quizBusy||quizQuestions.filter(q=>q.quiz_id===activeQuiz.id).length===0||quizQuestions.filter(q=>q.quiz_id===activeQuiz.id).length!==Object.keys(quizAnswers).length}>{quizBusy?'جار تصحيح الإجابات…':'إرسال الإجابات وتصحيح الاختبار'}</button></>}</form>:active?<><span className="eyebrow">الدرس الحالي</span><h2>{label(active.title)}</h2><div className="lesson-meta"><span><Clock size={14}/> {Math.ceil((active.duration_seconds||0)/60)} دقيقة</span>{active.is_preview&&<span>معاينة مجانية</span>}</div>
       {active.video_provider&&<div className="lesson-video-frame">
        {active.video_provider==='youtube'&&!active.video_asset_id?<div className="video-error"><Lock/><b>الفيديو غير مربوط بعد</b><span>لم يضف المدير معرّف فيديو YouTube لهذا الدرس. يمكن إصلاحه من لوحة الإدارة.</span></div>:active.video_provider==='youtube'&&active.video_asset_id?<div ref={youtubeHostRef} className="youtube-player-host" title={label(active.title)}/>:
         active.video_provider==='vimeo'&&active.video_asset_id?<iframe key={active.id} src={'https://player.vimeo.com/video/'+encodeURIComponent(active.video_asset_id)} title={label(active.title)} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen/>:
         active.video_provider==='supabase'&&videoUrl?<video key={active.id} src={videoUrl} controls playsInline preload="none" onTimeUpdate={e=>{const v=e.currentTarget;const delta=Math.max(0,Math.min(2.5,v.currentTime-lastVideoTime));if(v.duration)setVideoDuration(Math.floor(v.duration));setVideoWatchSeconds(prev=>prev+delta);setLastVideoTime(v.currentTime);}} onSeeking={e=>{const v=e.currentTarget;if(v.currentTime>videoWatchSeconds+4){v.currentTime=Math.max(0,videoWatchSeconds);setLastVideoTime(v.currentTime);}}} onLoadedMetadata={e=>setVideoDuration(Math.floor(e.currentTarget.duration||0))} onEnded={()=>{const duration=videoDuration||active.duration_seconds||0;if(duration>0&&videoWatchSeconds>=Math.max(1,Math.ceil(duration*0.95)))setVideoWatched(true);}}/>:
         <div className="video-error">{videoError?<><Lock/><b>تعذر تشغيل الفيديو</b><span>{videoError}</span></>:<><RefreshCw/><b>جار تجهيز الفيديو…</b></>}</div>}
</div>}
       {label(active.content)&&<div className="lesson-body">{label(active.content)}</div>}
       {['supabase','youtube'].includes(active.video_provider)&&!videoWatched&&<p className="lesson-watch-hint">شاهد الفيديو حتى نهايته لتفعيل إكمال الدرس. {Math.min(100,Math.round(videoWatchSeconds/Math.max(1,videoDuration||active.duration_seconds||1)*100))}% تمت مشاهدته</p>}{(!active.video_provider||['supabase','youtube'].includes(active.video_provider))&&<button className="btn primary" onClick={()=>completeLesson(active)} disabled={progress.some(p=>p.lesson_id===active.id&&p.completed)||(['supabase','youtube'].includes(active.video_provider)&&!videoWatched)}><CheckCircle2 size={16}/>{progress.some(p=>p.lesson_id===active.id&&p.completed)?'أكملت هذا الدرس':active.video_provider?'إكمال الدرس بعد المشاهدة':'تحديد الدرس كمكتمل'}</button>}{active.video_provider==='vimeo'&&<p className="lesson-watch-hint">مشاهدة Vimeo لا تدعم اعتماد الإكمال الآمن حالياً؛ استخدم فيديو YouTube أو تخزين الأكاديمية لهذا الدرس.</p>}
      </>:<div className="student-empty"><PlayCircle/><b>اختر درساً من القائمة لبدء التعلم</b><span>سيظهر الفيديو ومحتوى الدرس هنا.</span></div>}</article>
     </div>
     <CourseFilesStudent supabase={supabase} courseId={selected.course_id} notify={notify}/>
     <CourseEngagement supabase={supabase} session={session} courseId={selected.course_id} notify={notify} canReview={issuedCertificate}/>
     {certificateEligible&&!issuedCertificate&&<div className="certificate-request-action"><div><b>تهانينا! أكملت متطلبات الدورة</b><small>أكملت جميع الدروس المنشورة واجتزت كل الاختبارات. يمكنك الآن إرسال طلب اعتماد الشهادة إلى المدير.</small></div>{currentCertificateRequest?.status==='pending'?<span className="certificate-state pending">طلبك قيد مراجعة المدير</span>:<button className="btn primary" onClick={requestCourseCertificate}>{currentCertificateRequest?.status==='rejected'?'إعادة طلب اعتماد الشهادة':'طلب اعتماد الشهادة'}</button>}</div>}
     {!certificateEligible&&!issuedCertificate&&<div className="certificate-progress-note"><b>متطلبات الشهادة</b><span>الدروس: {completed} من {lessons.length} مكتملة</span><span>الاختبارات: {quizAttempts.filter(a=>a.passed&&quizzes.some(q=>q.id===a.quiz_id)).length} من {quizzes.length} مجتازة</span><small>سيظهر زر طلب الشهادة تلقائياً عند إكمال جميع الدروس واجتياز كل الاختبارات.</small></div>}
     {issuedCertificate&&<div className="certificate-progress-note success"><b>تم اعتماد شهادتك لهذه الدورة</b><span>يمكنك العثور عليها وطباعتها من قسم «شهاداتي».</span></div>}
    </>}
  </div>}


  {currentPage==='certificates'&&<div className="student-page">
   <div className="student-page-title"><div><h2>شهاداتي</h2><p>الشهادات التي أصدرتها الأكاديمية لحسابك.</p></div><span className="student-count">{certificates.length} شهادة</span></div>
   {certificateRequests.length>0&&<div className="request-list certificate-pending-list">{certificateRequests.map(req=><article className="request-card" key={req.id}><div className="request-card-main"><div className="request-icon"><Award/></div><div><b>{label(req.course?.title)||'طلب شهادة'}</b><small>طلب الشهادة · {req.status==='pending'?'بانتظار اعتماد المدير':req.status==='approved'?'تم الاعتماد والتوقيع':'مرفوض'}{req.admin_note?' · '+req.admin_note:''}</small></div></div><span className={'request-status '+(req.status==='approved'?'ok':req.status==='rejected'?'bad':'pending')}>{req.status==='pending'?'قيد المراجعة':req.status==='approved'?'معتمد':'مرفوض'}</span></article>)}</div>}
   {certificates.length?<div className="request-list">{certificates.map(cert=><article className="request-card" key={cert.id}>
    <div className="request-card-main"><div className="request-icon"><Award/></div><div><b>{label(cert.course?.title)||'شهادة دورة تعليمية'}</b><small>رقم الشهادة: {cert.certificate_code}</small></div></div>
    <div className="request-card-side"><span className="request-status ok">معتمدة</span><small>{cert.issued_at?new Date(cert.issued_at).toLocaleDateString('ar-DZ'):'—'}</small></div>
    <button className="btn primary" onClick={()=>printCertificate(cert)}><FileText size={16}/> طباعة / حفظ PDF</button>
   </article>)}</div>:<div className="student-empty"><Award/><b>لا توجد شهادات صادرة بعد</b><span>ستظهر شهاداتك هنا بعد إصدارها من إدارة الأكاديمية.</span></div>}
  </div>}


  {currentPage==='support'&&<div className="student-page">
   <div className="student-page-title"><div><h2>الدعم الفني</h2><p>أرسل استفسارك وتابع ردود فريق الأكاديمية.</p></div><span className="student-count">{tickets.length} طلب</span></div>
   <form className="student-profile-form" onSubmit={createTicket}>
    <b>إنشاء طلب دعم جديد</b>
    <label>عنوان الطلب<input value={ticketDraft.subject} maxLength={120} onChange={e=>setTicketDraft(v=>({...v,subject:e.target.value}))} placeholder="مثلاً: مشكلة في تشغيل درس"/></label>
    <label>اشرح المشكلة<textarea rows={4} maxLength={3000} value={ticketDraft.message} onChange={e=>setTicketDraft(v=>({...v,message:e.target.value}))} placeholder="اكتب تفاصيل طلبك هنا..."/></label>
    <button className="btn primary" disabled={ticketBusy}>{ticketBusy?'جار الإرسال…':'إرسال طلب الدعم'}</button>
   </form>
   <div className="request-list">{tickets.map(ticket=><article className="request-card" key={ticket.id}>
    <div className="request-card-main"><div className="request-icon"><LifeBuoy/></div><div><b>{ticket.subject}</b><small>{new Date(ticket.created_at).toLocaleString('ar-DZ')}</small></div></div>
    <div className="request-card-side"><span className={'request-status '+(['resolved','closed'].includes(ticket.status)?'ok':'wait')}>{statusLabel(ticket.status)}</span></div>
    <p className="request-note">{ticket.message}</p>
    {(ticketReplies.filter(r=>r.ticket_id===ticket.id)).map(reply=><div className="request-note" key={reply.id}><b>{reply.is_staff?'فريق الدعم':'أنت'}:</b> {reply.body}<small> · {new Date(reply.created_at).toLocaleString('ar-DZ')}</small></div>)}
    {!['resolved','closed'].includes(ticket.status)&&<form className="ticket-reply-form" onSubmit={e=>sendTicketReply(e,ticket)}><input value={replyDrafts[ticket.id]||''} onChange={e=>setReplyDrafts(v=>({...v,[ticket.id]:e.target.value}))} placeholder="اكتب رداً..." maxLength={2000}/><button className="btn outline" disabled={ticketBusy||!(replyDrafts[ticket.id]||'').trim()}>إرسال الرد</button></form>}
   </article>)}</div>
   {!tickets.length&&<div className="student-empty"><LifeBuoy/><b>لا توجد طلبات دعم بعد</b><span>يمكنك إنشاء طلب جديد وسيظهر هنا مع ردود الفريق.</span></div>}
  </div>}

  {currentPage==='account'&&<div className="student-page"><form className="student-profile-form" onSubmit={saveProfile}><div><b>بيانات حسابك</b><small>{session.user.email}</small></div><label>الاسم الكامل<input placeholder="الاسم الكامل" value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})}/></label><label>لغة الواجهة<select value={profile.preferred_language} onChange={e=>setProfile({...profile,preferred_language:e.target.value})}><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select></label><button className="btn primary" disabled={savingProfile}>{savingProfile?'جار الحفظ…':'حفظ البيانات'}</button></form></div>}
 </section>;
}
