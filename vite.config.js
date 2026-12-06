import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const seoPages = [
  { path: 'courses', title: 'الدورات التعليمية في البرمجة | Algeria Coding Academy', description: 'اكتشف الدورات التعليمية المنشورة في البرمجة وPython وتطوير الويب والمهارات الرقمية في Algeria Coding Academy.' },
  { path: 'features', title: 'مميزات الأكاديمية | Algeria Coding Academy', description: 'تعرف على تجربة التعلم والدروس المنظمة والاختبارات ومتابعة التقدم في Algeria Coding Academy.' },
  { path: 'about', title: 'عن Algeria Coding Academy | أكاديمية البرمجة الجزائرية', description: 'تعرف على رسالة الأكاديمية ورؤيتها في تعليم البرمجة والمهارات الرقمية من الجزائر.' },
  { path: 'privacy', title: 'سياسة الخصوصية | Algeria Coding Academy', description: 'سياسة الخصوصية والتعامل مع بيانات الحساب والتعلم والدفع في Algeria Coding Academy.' }
];

function staticSeoPages() {
  return {
    name: 'aca-static-seo-pages',
    apply: 'build',
    async closeBundle() {
      const base = await readFile(join(process.cwd(), 'dist/index.html'), 'utf8');
      for (const page of seoPages) {
        const url = 'https://algeria-academy.vercel.app/' + page.path;
        let html = base.replace(/<title>[^<]*<\\/title>/, '<title>' + page.title + '</title>');
        html = html.replace(/<meta name="description" content="[^"]*"\\s*\\/>/, '<meta name="description" content="' + page.description + '" />');
        html = html.replace(/<link rel="canonical" href="[^"]*"\\s*\\/>/, '<link rel="canonical" href="' + url + '" />');
        html = html.replace(/<meta property="og:title" content="[^"]*"\\s*\\/>/, '<meta property="og:title" content="' + page.title + '" />');
        html = html.replace(/<meta property="og:description" content="[^"]*"\\s*\\/>/, '<meta property="og:description" content="' + page.description + '" />');
        html = html.replace(/<meta property="og:url" content="[^"]*"\\s*\\/>/, '<meta property="og:url" content="' + url + '" />');
        await mkdir(dirname(join(process.cwd(), 'dist', page.path, 'index.html')), { recursive: true });
        await writeFile(join(process.cwd(), 'dist', page.path, 'index.html'), html, 'utf8');
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), staticSeoPages()]
});
