(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const repository = 'https://github.com/vanth34/Alter';

  // Only code in the live demo participates in text selection. Keep the
  // browser's link menu, editing shortcuts and native touch scrolling intact.
  const codeArea = '.editor textarea, #rx, #rebuilt';
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.code !== 'KeyA') return;
    const block = event.target.closest?.(codeArea);
    if (block?.matches('textarea')) return;
    event.preventDefault();
    if (block) window.getSelection()?.selectAllChildren(block);
  });
  document.addEventListener('copy', event => {
    if (event.target.closest?.('.editor textarea')) return;
    const selection = window.getSelection();
    const start = selection?.anchorNode;
    const element = start?.nodeType === 1 ? start : start?.parentElement;
    const block = element?.closest(codeArea);
    if (!block || !block.contains(selection.focusNode)) event.preventDefault();
  });

  // Static Russian copy remains readable when scripts are disabled.
  const textNodes = all('[data-t]');
  const labelNodes = all('[data-label]');
  const ru = {
    audible:'Звук вкл.', unfreeze:'Возобновить анимацию',restart:'В начало',
    silent:'Звук выкл.', nextChapter:'Листайте вниз',
    pageTitle: document.title,
    pageDescription: $('meta[name=description]').content,
    light: 'Светлая тема', dark: 'Тёмная тема',
    match: 'Есть совпадение', miss: 'Нет совпадения', empty: 'Введите код',
    copied: 'Скопировано', noCopy: 'Выделите и скопируйте текст', downloads: 'скачиваний'
  };
  textNodes.forEach(node => { ru[node.dataset.t] = node.textContent; });
  labelNodes.forEach(node => { ru[node.dataset.label] = node.getAttribute('aria-label'); });
  const en = {
    "intro": "Intro",
    "zoom": "Enlarge screen",
    "play": "Play tour",
    "silent": "Sound off",
    "sound": "Sound",
    "audible": "Sound on",
    "freeze": "Pause motion",
    "unfreeze": "Resume motion",
    "stop": "Stop tour",
    "nextChapter": "Scroll down",
    "restart": "Back to top",
    "chapters": "Chapters",
    "faqLink": "Installation and FAQ",
    "pageTitle": "Alter — APK analysis tools for Android",
    "pageDescription": "DEX dumpers, IL2CPP Dumper, native dumper injection, Regex Manager and Smali in Regex on Android.",
    "skip": "Skip to content",
    "nav": "Menu",
    "tools": "Tools",
    "demo": "Smali in Regex",
    "screens": "Screens",
    "install": "Installation",
    "language": "Language",
    "light": "Use light theme",
    "dark": "Use dark theme",
    "download": "Download APK",
    "root": "Root optional",
    "reset": "Sample",
    "copy": "Copy",
    "test": "View test snippet",
    "compare": "This sample uses different register numbers and label names. Highlights show where the generated pattern adapts.",
    "prev": "Previous screenshot",
    "next": "Next screenshot",
    "shot0": "Home",
    "shot1": "Rootless DEX dump",
    "shot2": "ROOT DEX dump",
    "shot3": "IL2CPP Dumper",
    "shot4": "Regex Manager",
    "shot5": "Smali in Regex",
    "faq": "Common questions",
    "q1": "Which devices work with Alter?",
    "a1": "ARM devices running Android 8.0 (API 26) or later. Both arm64-v8a and armeabi-v7a are supported.",
    "q2": "Do I need root?",
    "a2": "Installation and most tools work without root. Only ROOT DEX dump requires root and an ARM64 device.",
    "q3": "How do I update Alter?",
    "a3": "Alter checks for updates in the app. You can also download the new APK from this page and install it over the current version.",
    "q4": "How do I transfer my regex library?",
    "a4": "Create a backup in settings, move the ZIP archive to your new device and import it into Alter.",
    "credits": "Libraries and licenses",
    "license": "License",
    "docs": "Documentation",
    "top": "Back to top",
    "close": "Close",
    "match": "Match found",
    "miss": "No match",
    "empty": "Enter a snippet",
    "copied": "Copied",
    "noCopy": "Select and copy the text",
    "downloads": "downloads"
  };
  // Only static site copy contains markup (emphasis, file names and links).
  const englishCopy = {
    "tag.noroot": "No root",
    "regex.alias": "Regular expressions",
    "rootless.h": "Rootless DEX dump",
    "pick.o1": "Regular app",
    "root.h": "ROOT DEX dump",
    "pick.o2": "Detects the sandbox, I have root",
    "il2cpp.h": "IL2CPP Dumper",
    "pick.o3": "Unity game",
    "inject.h": "Native dumper injection",
    "pick.o4": "Nothing else worked",
    "regex.h": "Regex Manager",
    "tools.eyebrow": "Toolkit",
    "tools.h": "Everything you used to do on a PC",
    "hero.lead": "Alter brings your APK tools together in a single app. It is built for modders and reverse engineers who need a convenient way to analyze, patch and modify apps. Everything you need in one place, without extra tools or complicated setup.",
    "allScreens": "All screens",
    "pick.q": "Which dumper should I use?",
    "rootless.l1": "<b>Sandbox:</b> the app runs inside a BlackDex sandbox and its DEX is taken straight from memory. The original app is not changed.",
    "rootless.l2": "<b>Deep unpacking:</b> puts method bodies removed by the packer back into the DEX, including on Android 12+.",
    "rootless.l3": "<b>Hook dump and auto call</b> for packers that load their code later.",
    "rootless.l4": "<b>32-bit targets</b> through a separate helper app.",
    "features": "Tools",
    "rootless.p": "Extract DEX from packed and protected apps without root.",
    "more": "Details",
    "root.p": "With root, Alter restarts the real app and collects every DEX it has loaded. <b>God Dump</b> mode scans ART memory for <code>DexFile</code> objects and rebuilds hidden DEX that an ordinary dump can't see.",
    "il2cpp.l1": "<b>Static mode:</b> reads <code>libil2cpp.so</code> and <code>global-metadata.dat</code> from an installed game or an <code>.apk</code>, <code>.apks</code>, <code>.xapk</code> or <code>.apkm</code> file. The game does not need to run.",
    "il2cpp.l2": "<b>Disassembler scripts:</b> ready-to-run scripts for IDA Pro, Ghidra and other popular disassemblers are saved next to <code>dump.cs</code>.",
    "il2cpp.p": "Get <code>dump.cs</code> from Unity games, with classes, fields, offsets and method addresses.",
    "inject.l1": "<b>IL2CPP Dumper:</b> dumps IL2CPP classes, methods and fields from a running Unity app.",
    "inject.l2": "<b>DEX Dumper:</b> extracts DEX files from a running app's memory.",
    "inject.l3": "Split APKs are merged into one, and both ARM architectures are included.",
    "inject.l4": "<b>Re-sign</b> the patched APK or keep the original signature.",
    "inject.p": "Alter supports native dumper injection in one tap, without manual <code>smali</code> edits or a build environment. The dump is created when the app runs.",
    "regex.l1": "<b>Your own patterns</b> in named folders by purpose.",
    "regex.l2": "<b>Syntax highlighting,</b> so mistakes stand out.",
    "regex.l3": "<b>Backup and import</b> as a <code>.zip</code> of <code>JSON</code> files. Import only adds, it never deletes.",
    "regex.p": "An organized, searchable library for the regular expressions you rely on while modding.",
    "moreTools": "More in Alter",
    "s2r.p": "Paste a smali fragment and get a regex that still matches after the app is rebuilt.",
    "s2r.try": "Try it right here",
    "dlg.h": "Alert Dialog Generator",
    "dlg.p": "Generate ready-to-use <b>Smali</b> for alert dialogs straight from a form. Pick a style, preview it, and Alter builds a <code>classes.dex</code> and the one-line call to paste into your project.",
    "screens.eyebrow": "Screens",
    "screens.h": "One minimal Material 3 interface",
    "nav.tools": "Tools",
    "nav.screens": "Screens",
    "nav.install": "Install",
    "hero.tagline": "A modern toolkit for APK modification and reverse engineering",
    "bench.eyebrow": "Live demo",
    "bench.sub": "The same conversion rules the app uses. Edit the smali and watch the pattern update. Below, the pattern is tested against the same code after a rebuild.",
    "foot.disc": "Alter is intended for security research, education and modifying apps you own or are allowed to modify. You are solely responsible for how you use it and for complying with applicable laws and third-party terms.",
    "foot.copy": "© 2026 Alter · Made by RevEx",
    "foot.channel": "Project channel",
    "foot.dev": "Developer: RevEx",
    "inst.eyebrow": "Installation",
    "inst.h": "Three steps, no PC",
    "inst.s1": "Tap <b>Download APK</b> at the top: the button always serves the latest version.",
    "inst.s2": "Open the downloaded <code>app-release.apk</code>.",
    "inst.s3": "Allow installs from your browser or file manager if Android asks.",
    "end.title": "Discover more <em>in Alter</em>",
    "end.note": "This tour covers just a few tools. Explore the full collection in the app.",
    "end.news": "What’s new",
    "inst.notes": "All versions and their changelogs are on the <a href=\"https://github.com/vanth34/Alter/releases\" target=\"_blank\" rel=\"noopener\">Releases</a> page, and an installed Alter tells you about updates itself.",
    "cr.eyebrow": "Built with",
    "cr.h": "Standing on open source",
    "look.l1": "Material 3 with Monet dynamic colours, light and dark themes.",
    "look.l2": "A floating bar with a Liquid Glass effect whose quality adapts to the device.",
    "look.l3": "The interface is translated into many languages.",
    "look.l4": "Built-in update check."
  };
  const translations = all('[data-copy]').map(node => [node, node.innerHTML]);
  const documentation = all('[data-en]').map(link => [link, link.href]);
  const t = key => (root.lang === 'en' ? en : ru)[key];
  const save = (key, value) => {
    try { localStorage.setItem('alter-' + key, value); } catch {}
  };

  const theme = $('#theme');
  const menu = $('#menu');
  const nav = $('#nav');
  const language = $('#language');
  const languages = $('#languages');
  let downloads = 0;
  function showTheme() {
    const light = root.dataset.theme === 'light';
    theme.setAttribute('aria-label', t(light ? 'dark' : 'light'));
    $('meta[name=theme-color]').content = light ? '#f8f8fc' : '#08080c';
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme', root.dataset.theme);
    showTheme();
  });
  function showLanguage() {
    document.title = t('pageTitle');
    $('meta[name=description]').content = t('pageDescription');
    textNodes.forEach(el => { el.textContent = t(el.dataset.t); });
    labelNodes.forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
    $('#docs').href = repository + '/blob/main/docs/' + (root.lang === 'ru' ? 'ru/' : '') + 'FAQ.md';
    $('#language span').textContent = root.lang.toUpperCase();
    all('[data-lang]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.lang === root.lang));
    showTheme();
    showDownloads();
    const english = root.lang === 'en';
    translations.forEach(([node, original]) => {
      node.innerHTML = english ? englishCopy[node.dataset.copy] : original;
    });
    documentation.forEach(([link, original]) => {
      link.href = english ? link.dataset.en : original;
    });
    all('[data-preview]').forEach(button => {
      $('img',button).alt = t('shot'+button.dataset.preview);
    });
    selectTool($('.options [aria-pressed=true]'));
    showShot(current);
    runBench();
  }
  function toggleNav(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  }
  function toggleLanguages(open) {
    language.setAttribute('aria-expanded', open);
    languages.hidden = !open;
  }
  menu.addEventListener('click', event => {
    toggleNav(!nav.classList.contains('open'));
    if (event.detail === 0 && nav.classList.contains('open')) $('a',nav).focus();
  });
  nav.addEventListener('click', () => toggleNav(false));
  language.addEventListener('click', () => toggleLanguages(languages.hidden));
  all('[data-lang]').forEach(btn => btn.addEventListener('click', () => {
    root.lang = btn.dataset.lang;
    save('lang', root.lang);
    showLanguage();
    toggleLanguages(false);
    language.focus({preventScroll:true});
  }));
  function closeOutside(event) {
    if (!event.target.closest('.locale')) toggleLanguages(false);
    if (!event.target.closest('#menu,#nav')) toggleNav(false);
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!languages.hidden) { toggleLanguages(false); language.focus(); }
    if (nav.classList.contains('open')) { toggleNav(false); menu.focus(); }
  });
  matchMedia('(max-width:960px)').addEventListener('change', () => toggleNav(false));

  // Match a scenario to an existing article without hiding the other tools.
  const picks = all('[data-pick]');
  const links = all('.directory a');
  function selectTool(button) {
    picks.forEach(option => option.setAttribute('aria-pressed', option === button));
    links.forEach(link => {
      const current = link.hash === '#' + button.dataset.pick;
      link.classList.toggle('picked', current);
      if (current) $('#selection').textContent = $('strong', link).textContent;
    });
  }
  picks.forEach(button => button.addEventListener('click', () => selectTool(button)));

  all('dialog').forEach(modal => {
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) modal.close();
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
    });
  });

  // Keep the screen on the device and the fullscreen viewer in sync.
  const shots = all('[data-shot]');
  const photos = all('.screen img');
  const viewer = $('#viewer');
  const fullImage = $('img', viewer);
  let current = 0;
  function showShot(index) {
    current = (index + shots.length) % shots.length;
    photos.forEach((image,i) => {
      image.alt = t('shot'+i);
      image.setAttribute('aria-hidden',i!==current);
      image.classList.toggle('show',i===current);
      shots[i].setAttribute('aria-pressed',i===current);
    });
    const caption = t('shot'+current);
    $('#shot-label span').textContent = caption;
    fullImage.src = photos[current].src;
    fullImage.alt = caption;
    $('#viewer-label').textContent = (current+1) + ' / ' + shots.length + '   ·   ' + caption;
  }
  all('[data-preview]').forEach(button => button.addEventListener('click', () => {
    showShot(Number(button.dataset.preview));
    viewer.showModal();
  }));
  shots.forEach((shot,i) => shot.addEventListener('click', () => showShot(i)));
  all('.phone,#shot-label').forEach(button => button.addEventListener('click', () => {
    if (!moved || button.id==='shot-label') viewer.showModal();
    moved=false;
  }));
  all('[data-move],[data-step]').forEach(btn => btn.addEventListener('click', () => {
    showShot(current + Number(btn.dataset.move || btn.dataset.step));
  }));
  [viewer, $('#screens')].forEach(scene=>scene.addEventListener('keydown',event=>{
    if (event.key === 'ArrowLeft'||event.key === 'ArrowRight') {
      event.preventDefault();
      showShot(current+(event.key === 'ArrowLeft'?-1:1));
    }
  }));
  let moved = false;
  [fullImage,$('.phone')].forEach(el=>{
    let touchStart;
    el.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button !== 0) return;
      touchStart={x:e.clientX,y:e.clientY,id:e.pointerId};
      moved=false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointercancel',()=>{touchStart=null;moved=false;});
    el.addEventListener('pointerup',e=>{
      if (touchStart?.id !== e.pointerId) return;
      const dx=e.clientX-touchStart.x, dy=e.clientY-touchStart.y;
      touchStart=null;
      moved=Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy);
      if (moved) showShot(current + (dx > 0 ? -1 : 1));
    });
  });
  window.alterUI={
    showShot, t,
    setLabel(id,key) {
      $(id).dataset.t=key;
      $(id).textContent=t(key);
    }
  };

  // Preserve the original text conversion rules and render input as text.
  const sample = [
    '    const/4 v0, 0x1',
    '    if-eqz p1, :cond_0',
    '    const-string v1, "Hello, Android!"',
    '    return-object v1',
    '    :cond_0',
    '    const-string v1, "Hello, Alter!"',
    '    return-object v1'
  ].join('\n');
  const TOKEN = /(\b[vp]\d+\b)|(:(cond|goto)_[A-Za-z0-9]+)/g;
  function convert(src){
    /* returns {plain, parts:[{t,c}]} */
    var parts=[],lines=src.replace(/\r\n?/g,'\n').split('\n');
    lines.forEach(function(line,i){
      if(i>0)parts.push({t:'\\n',c:'s'});
      var m=line.match(/^( {4})+/);
      if(m){for(var j=0;j<m[0].length/4;j++)parts.push({t:'\\s{4}',c:'s'});line=line.slice(m[0].length)}
      var last=0,mm;TOKEN.lastIndex=0;
      while((mm=TOKEN.exec(line))){
        if(mm.index>last)pushText(line.slice(last,mm.index));
        if(mm[1])parts.push({t:'[vp]\\d+',c:'r'});else parts.push({t:':'+mm[3]+'_[A-Za-z0-9]+',c:'l'});
        last=TOKEN.lastIndex;
      }
      if(last<line.length)pushText(line.slice(last));
    });
    function pushText(s){var re=/[\[\](){}\\$^|+*?."]/g,l=0,x;while((x=re.exec(s))){if(x.index>l)parts.push({t:s.slice(l,x.index)});parts.push({t:'\\'+x[0],c:'e'});l=re.lastIndex}if(l<s.length)parts.push({t:s.slice(l)})}
    return {plain:parts.map(function(p){return p.t}).join(''),parts:parts};
  }
  /* simulate a rebuild: renumber registers and rename labels */
  function rebuild(src){
    var regMap={},n=0,labMap={},ln=0;
    return src.replace(/\b([vp])(\d+)\b/g,function(_,k,d){var key=k+d;if(!(key in regMap)){regMap[key]=(k==='p'?'p':'v')+((parseInt(d,10)+3+n++)%16)}return regMap[key]})
              .replace(/:(cond|goto)_([A-Za-z0-9]+)/g,function(_,k,id){var key=k+id;if(!(key in labMap)){labMap[key]=(ln++ ? (7+ln).toString(16) : '2f')}return ':'+k+'_'+labMap[key]});
  }

  const input = $('#smali');
  const output = $('#rx');
  const proof = $('#rebuilt');
  const copyRx = $('#copy-rx');
  function runBench() {
    const {parts,plain} = convert(input.value);
    const comparison = rebuild(input.value);
    output.replaceChildren();
    proof.replaceChildren();
    for (const part of parts) {
      if (!part.c) output.append(part.t);
      else {
        const token = document.createElement('span');
        token.className = part.c;
        token.textContent = part.t;
        output.append(token);
      }
    }
    let end = 0;
    for (const token of comparison.matchAll(TOKEN)) {
      const mark = document.createElement('mark');
      mark.textContent = token[0];
      proof.append(comparison.slice(end,token.index),mark);
      end = token.index + token[0].length;
    }
    proof.append(comparison.slice(end));
    const empty = !input.value.trim();
    let matches = false;
    try { matches = !empty && new RegExp(plain).test(comparison); } catch {}
    $('.status').classList.toggle('bad', !matches);
    $('#proof-label').textContent = t(empty ? 'empty' : matches ? 'match' : 'miss');
    copyRx.disabled = empty;
  }
  input.value = sample;
  input.addEventListener('input',()=>{runBench()});
  $('#reset').addEventListener('click', () => {
    input.value = sample;
    input.scrollTop = 0;
    output.scrollTop = 0;
    runBench();
    input.focus({preventScroll:true});
  });

  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    const note = $('.toast');
    ($('dialog[open]') || document.body).append(note);
    note.textContent = message;
    toastTimer = setTimeout(() => { note.textContent = ''; }, 2300);
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      toast(t('copied'));
    } catch {
      const field = document.createElement('textarea');
      field.style.cssText = 'position:fixed;left:-200vw;top:0';
      field.value = value;
      const previous = document.activeElement;
      $('.editor').append(field);
      field.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch {}
      field.remove();
      previous.focus({preventScroll:true});
      if (done) toast(t('copied'));
      else window.prompt(t('noCopy'), value);
    }
  }
  copyRx.addEventListener('click', () => copy(output.textContent));

  // Links resolve on GitHub independently of this optional metadata request.
  function showDownloads() {
    if (!downloads) return;
    $('#downloads').hidden = false;
    const form = new Intl.PluralRules(root.lang).select(downloads);
    const countLabel = root.lang === 'ru'
      ? ({one:'скачивание', few:'скачивания'}[form] || t('downloads'))
      : form === 'one' ? 'download' : t('downloads');
    $('#downloads').textContent = new Intl.NumberFormat(root.lang).format(downloads) + ' ' + countLabel;
  }
  async function releases() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch('https://api.github.com/repos/vanth34/Alter/releases?per_page=100', {
        signal:controller.signal, referrerPolicy:'no-referrer'
      });
      if (!response.ok) return;
      const list = await response.json();
      const latest = list.find(item => !item.draft && !item.prerelease);
      if (!latest) return;
      const versionPattern = /(\d{4}\.\d{2}\.\d{2})\s*(.*)$/;
      const version = versionPattern.exec(latest.name) || versionPattern.exec(latest.tag_name);
      if (version) {
        $('.version').textContent = 'v' + version[1];
        $('.release-name').textContent = version[2].trim().slice(0,24);
      }
      downloads = list.reduce((sum, release) =>
        sum + release.assets.reduce((n, asset) => n + asset.download_count, 0), 0);
      showDownloads();
    } catch {
      // The bundled release name works offline too.
    } finally { clearTimeout(timeout); }
  }
  showLanguage();
  if (location.protocol !== 'file:') releases();
})();
