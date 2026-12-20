(()=>{'use strict';
const $=s=>document.querySelector(s);
const form=$('#chatForm'),body=$('#chatBody'),input=$('#chatInput');
const knowledge=[
[/معین|مؤسس|بنیان.?گذار|برنامه.?نویس|سازنده/,'مؤسس و برنامه‌نویس KROVEX، معین فتح‌آبادی است؛ یک نوجوان ایرانی که با تلاش شخصی در حال پژوهش، ساخت و توسعه این پروژه است. شناسه عمومی اعلام‌شده مؤسس: @Pv_VEXORX.'],
[/روبیکا|کانال رسمی|KROVEXSTUDIO/,'کانال رسمی روبیکای معرفی‌شده برای KROVEX: @KROVEXSTUDIO. پیوند کانال: https://rubika.ir/KROVEXSTUDIO'],
[/قابلیت|توانایی|چه کار|امکانات|کاربرد/,'چشم‌انداز KROVEX AI شامل گفت‌وگوی فارسی و صوتی، کمک در نوشتن و یادگیری، خلاصه‌سازی و تحلیل، برنامه‌ریزی، حافظه قابل‌کنترل، اتصال کنترل‌شده به ابزارهای مجاز و اپراتورهای محدود است. این‌ها اهداف طراحی‌اند و نباید همه را قابلیت فعال محصول فعلی دانست.'],
[/هوش مصنوعی|krovex ai|دستیار|ربات/,'KROVEX AI پروژه دستیار هوشمند فارسی‌محور است. معماری هدف می‌تواند چند مدل هوش مصنوعی را هماهنگ کند و برای اجرای عملیات از لایه مجوزدهی مستقل استفاده کند. نسخه حاضر سایت فقط پاسخ‌گوی نمایشی است و به مدل واقعی متصل نیست.'],
[/امنیت|حریم خصوصی|اطلاعات شخصی|رمز|کلید/,'اصول امنیتی اعلام‌شده KROVEX شامل حداقل‌سازی دسترسی، تفکیک داده عمومی و خصوصی، ثبت رویدادهای مدیریتی، کنترل مجوز پیش از عملیات حساس و جلوگیری از انتشار کلیدها و رمزهاست. جزئیات امنیتی داخلی عمومی نیستند.'],
[/پروژه|وضعیت|پیشرفت|مرحله|ساخت/,'KROVEX در مسیر پژوهش، طراحی و توسعه مرحله‌ای است. وضعیت هر قابلیت باید همراه با برچسب روشن «ایده»، «در حال توسعه»، «آزمایشی» یا «فعال و آزموده‌شده» منتشر شود. چک‌لیست این صفحه برای هر بازدیدکننده محلی و آزمایشی است.'],
[/اخبار|اطلاعیه|خبر/,'اخبار عمومی KROVEX باید فقط پس از بررسی و تأیید مدیر منتشر شوند. در نسخه فعلی، پنل امن انتشار خبر هنوز به بک‌اند و احراز هویت متصل نشده است.'],
[/سایت|وب.?سایت|آدرس/,'وب‌سایت رسمی KROVEX: https://moienvx27-hash.github.io/krovex-official-website/ . این نسخه روی GitHub Pages میزبانی می‌شود.'],
[/سلام|درود|خسته نباشی/,'سلام! من راهنمای نمایشی KROVEX هستم. می‌توانم اطلاعات عمومی برند، مؤسس، کانال رسمی، چشم‌انداز KROVEX AI و اصول امنیتی منتشرشده را توضیح بدهم.']
];
if(form&&body&&input){form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();const q=input.value.trim();if(!q)return;const add=(cls,txt)=>{const d=document.createElement('div');d.className='bubble '+cls;d.textContent=txt;body.append(d)};add('you',q);const found=knowledge.find(([re])=>re.test(q));add('ai',found?found[1]:'من راهنمای اطلاعات عمومی KROVEX هستم. درباره مؤسس، کانال روبیکا، پروژه KROVEX AI، قابلیت‌های هدف، امنیت، اخبار یا وضعیت وب‌سایت بپرس. توجه: قابلیت‌های در حال طراحی را با امکانات فعال اشتباه نگیر.');input.value='';body.scrollTop=body.scrollHeight;},true);}
let installEvent=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;let b=$('#installApp');if(!b){b=document.createElement('button');b.id='installApp';b.type='button';b.className='tool';b.textContent='⬇ نصب اپ';b.setAttribute('aria-label','نصب KROVEX روی گوشی');document.querySelector('.tools')?.prepend(b);}b.hidden=false;b.addEventListener('click',async()=>{if(!installEvent)return;installEvent.prompt();await installEvent.userChoice;installEvent=null;b.hidden=true;},{once:true});});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
})();