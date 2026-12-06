import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const pages = [
  {
    path: '',
    title: 'Algeria Coding Academy | تعلم البرمجة من الصفر إلى الاحتراف',
    description: 'Algeria Coding Academy أكاديمية جزائرية للتعلم الرقمي والبرمجة باللغة العربية. اكتشف مسارات تعلم البرمجة وتطوير الويب وPython وابدأ رحلتك التعليمية.',
    heading: 'تعلم البرمجة من الصفر واصنع مستقبلك الرقمي',
    lead: 'Algeria Coding Academy منصة تعليمية جزائرية تهدف إلى جعل تعلم البرمجة والمهارات الرقمية أكثر وضوحاً وتنظيماً، من المبادئ الأولى إلى بناء المشاريع العملية.',
    sections: [
      ['مسارات تعلم البرمجة', 'اكتشف موضوعات التعلم في البرمجة وتطوير الويب وPython والمهارات الرقمية، واختر المسار الذي يناسب مستواك وأهدافك.'],
      ['تعلم باللغة العربية', 'محتوى موجّه للمتعلمين في الجزائر والمنطقة العربية، مع تجربة استخدام واضحة وإمكانية الوصول إلى معلومات الأكاديمية من أي جهاز.'],
      ['ابدأ رحلتك التعليمية', 'تعرّف على الدورات المتاحة، واستكشف طريقة التعلم، واقرأ عن رسالة الأكاديمية قبل إنشاء حسابك.']
    ]
  },
  {
    path: 'courses',
    title: 'الدورات التعليمية في البرمجة | Algeria Coding Academy',
    description: 'تعرّف على الدورات والمسارات التعليمية في البرمجة وPython وتطوير الويب والمهارات الرقمية لدى Algeria Coding Academy.',
    heading: 'الدورات التعليمية في البرمجة والمهارات الرقمية',
    lead: 'تصفّح صفحة الدورات في Algeria Coding Academy لاكتشاف المسارات التعليمية المتاحة ومحتوى كل دورة ومستواها ومتطلبات الالتحاق بها.',
    sections: [
      ['أساسيات البرمجة', 'ابدأ بفهم المنطق البرمجي والمفاهيم الأساسية، ثم انتقل تدريجياً إلى كتابة الشيفرات وحل المشكلات.'],
      ['تطوير الويب', 'تعرّف على أساسيات بناء صفحات ومواقع الويب وتقنيات الواجهة الأمامية ومفاهيم تطوير التطبيقات.'],
      ['Python والمهارات الرقمية', 'استكشف Python ومجالات الاستخدام الرقمي، وابنِ معرفة تساعدك على مواصلة التعلم وتنفيذ مشاريعك.']
    ]
  },
  {
    path: 'features',
    title: 'مميزات الأكاديمية | Algeria Coding Academy',
    description: 'اكتشف تجربة التعلم ومسارات البرمجة والدروس المنظمة في Algeria Coding Academy، منصة تعليمية رقمية من الجزائر.',
    heading: 'تجربة تعلم رقمية منظمة',
    lead: 'تسعى Algeria Coding Academy إلى جمع المحتوى التعليمي ومسارات التعلم في مكان واحد، مع تجربة استخدام مناسبة للهاتف والحاسوب.',
    sections: [
      ['مسارات واضحة', 'تنظيم موضوعات التعلم حسب المجال والمستوى لمساعدة المتعلم على معرفة الخطوة التالية.'],
      ['تعلم مرن', 'الوصول إلى المنصة عبر الويب من الهاتف أو الحاسوب ومتابعة المحتوى وفق وتيرة التعلم المناسبة.'],
      ['مجتمع تعليمي', 'مساحة للتواصل وتبادل الأسئلة والخبرات حول البرمجة والتعلم الرقمي.']
    ]
  },
  {
    path: 'about',
    title: 'عن Algeria Coding Academy | أكاديمية البرمجة الجزائرية',
    description: 'تعرف على رسالة Algeria Coding Academy ورؤيتها في تسهيل تعلم البرمجة والمهارات الرقمية من الجزائر إلى العالم.',
    heading: 'عن Algeria Coding Academy',
    lead: 'Algeria Coding Academy مبادرة تعليمية رقمية جزائرية تهدف إلى تقريب البرمجة والتقنيات الحديثة من المتعلمين، وتوفير نقطة انطلاق واضحة للراغبين في تطوير مهاراتهم.',
    sections: [
      ['رؤيتنا', 'المساهمة في بناء مجتمع متعلم رقمياً، قادر على فهم التكنولوجيا واستخدامها وصناعة حلول ومشاريع مفيدة.'],
      ['رسالتنا', 'تقديم تجربة تعليمية منظمة وسهلة الوصول، تساعد المبتدئ على البدء وتمنح المتعلم مساحة لمواصلة التطور.'],
      ['من الجزائر إلى العالم', 'نرحب بالمتعلمين من الجزائر وخارجها، ونسعى إلى جعل المعرفة التقنية متاحة باللغة العربية.']
    ]
  },
  {
    path: 'privacy',
    title: 'سياسة الخصوصية | Algeria Coding Academy',
    description: 'اطّلع على سياسة الخصوصية في Algeria Coding Academy وكيفية التعامل مع بيانات الحساب واستخدام المنصة.',
    heading: 'سياسة الخصوصية',
    lead: 'توضح هذه الصفحة المبادئ العامة المتعلقة بخصوصية المستخدم عند زيارة Algeria Coding Academy أو استخدام خدماتها التعليمية.',
    sections: [
      ['بيانات الحساب', 'قد تُستخدم المعلومات التي يقدمها المستخدم عند إنشاء الحساب أو التواصل مع الأكاديمية لتشغيل الخدمات وتقديم الدعم.'],
      ['استخدام البيانات', 'تُستخدم البيانات اللازمة لتشغيل المنصة وتحسين التجربة التعليمية وحماية الحسابات ومعالجة طلبات المستخدمين.'],
      ['الاستفسارات', 'يمكن للمستخدم التواصل مع إدارة الأكاديمية عبر قنوات التواصل المنشورة على الموقع بخصوص طلبات الخصوصية.']
    ]
  }
];

function seoShell(page) {
  const cards = page.sections.map(([heading, body]) =>
    '<section><h2>' + heading + '</h2><p>' + body + '</p></section>'
  ).join('');
  const links = [
    ['الدورات', '/courses'],
    ['مميزات الأكاديمية', '/features'],
    ['عن الأكاديمية', '/about'],
    ['سياسة الخصوصية', '/privacy']
  ].map(([label, href]) => '<a href="' + href + '">' + label + '</a>').join(' · ');
  return '<main class="seo-prerender" lang="ar" dir="rtl" style="max-width:1040px;margin:0 auto;padding:36px 22px;color:#edf5ff;font-family:Arial,sans-serif;line-height:2">' +
    '<p><strong>Algeria Coding Academy</strong> · أكاديمية تعليم البرمجة والمهارات الرقمية</p>' +
    '<h1 style="font-size:2rem;line-height:1.5">' + page.heading + '</h1>' +
    '<p style="font-size:1.1rem;max-width:850px">' + page.lead + '</p>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:26px 0">' + cards + '</div>' +
    '<p><a href="/courses">استكشف الدورات التعليمية</a></p>' +
    '<nav aria-label="روابط الأكاديمية">' + links + '</nav>' +
    '</main>';
}

function staticSeoPages() {
  return {
    name: 'aca-static-seo-pages',
    apply: 'build',
    async closeBundle() {
      const base = await readFile(join(process.cwd(), 'dist/index.html'), 'utf8');
      for (const page of pages) {
        const path = page.path ? '/' + page.path : '/';
        const url = 'https://algeria-academy.vercel.app' + path;
        let html = base;
        html = html.replace('<title>Algeria Coding Academy | أكاديمية تعليم البرمجة</title>', '<title>' + page.title + '</title>');
        html = html.replace('<meta name="description" content="Algeria Coding Academy — أكاديمية جزائرية لتعلم البرمجة وتطوير الويب وPython والمهارات الرقمية عبر دورات عملية، دروس فيديو واختبارات وشهادات." />', '<meta name="description" content="' + page.description + '" />');
        html = html.replace('<link rel="canonical" href="https://algeria-academy.vercel.app/" />', '<link rel="canonical" href="' + url + '" />');
        html = html.replace('<meta property="og:title" content="Algeria Coding Academy | تعلم البرمجة من الصفر إلى الاحتراف" />', '<meta property="og:title" content="' + page.title + '" />');
        html = html.replace('<meta property="og:description" content="تعلم البرمجة والمهارات الرقمية عبر مسارات عملية ودروس منظمة." />', '<meta property="og:description" content="' + page.description + '" />');
        html = html.replace('<meta property="og:url" content="https://algeria-academy.vercel.app/" />', '<meta property="og:url" content="' + url + '" />');
        html = html.replace('<div id="root"></div>', '<div id="root">' + seoShell(page) + '</div>');
        const destination = page.path
          ? join(process.cwd(), 'dist', page.path, 'index.html')
          : join(process.cwd(), 'dist', 'index.html');
        await mkdir(dirname(destination), { recursive: true });
        await writeFile(destination, html, 'utf8');
      }
    }
  };
}

export default defineConfig({ plugins: [react(), staticSeoPages()] });
