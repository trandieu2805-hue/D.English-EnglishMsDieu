const fs = require('fs'), esbuild = require('esbuild'), { execSync } = require('child_process');
execSync('npx tailwindcss -i src/styles.css -o dist/app.css --minify', { stdio: 'pipe' });
const css = fs.readFileSync('dist/app.css', 'utf8');
const fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Lexend:wght@600;700;800&display=swap">';
for (const artifact of [false, true]) {
  const js = esbuild.buildSync({ entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, charset: 'utf8', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', __ARTIFACT__: String(artifact) } }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  const head = `<title>Quản lý D.English</title>\n<meta name="claude:search" content="Ứng dụng mẫu quản lý trung tâm tiếng Anh D.English: lớp học, điểm danh, học phí, phiếu báo, bài tập, flashcard và góc phụ huynh. Giao diện xanh dương, chuyển đổi giữa giáo viên và học viên.">\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts}\n<style>${css}</style>`;
  const body = `<div id="root"></div>\n<script>${js}</script>`;
  fs.writeFileSync(artifact ? 'dist/artifact.html' : 'dist/D-English.html', artifact ? head + body : `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${head}</head><body>${body}</body></html>`);
}
