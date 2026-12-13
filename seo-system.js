/* JPMangaatlas SEO System — isolated metadata/canonical/structured-data layer. */
(async()=>{
  if(location.pathname.startsWith('/admin')) return;
  if(document.documentElement.dataset.mangaAtlasSeo==='ready') return;
  document.documentElement.dataset.mangaAtlasSeo='ready';

  const esc=v=>String(v??'').replace(/[&<>\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]));
  const base='https://mangarawsjap.github.io';
  const upsert=(selector,attrs)=>{
    let el=document.head.querySelector(selector);
    if(!el){el=document.createElement('meta');document.head.appendChild(el)}
    Object.keys(attrs).forEach(k=>el.setAttribute(k,attrs[k]));
    return el;
  };
  const canonical=url=>{
    let el=document.head.querySelector('link[rel="canonical"]');
    if(!el){el=document.createElement('link');el.rel='canonical';document.head.appendChild(el)}
    el.href=url; return el;
  };
  const jsonLd=data=>{
    const old=document.head.querySelector('script[data-manga-atlas-seo-jsonld]');
    if(old) old.remove();
    const s=document.createElement('script');
    s.type='application/ld+json';
    s.dataset.mangaAtlasSeoJsonld='1';
    s.textContent=JSON.stringify(data);
    document.head.appendChild(s);
  };

  try{
    const path=location.pathname;
    const params=new URLSearchParams(location.search);
    const slug=params.get('slug');

    if(path==='/chapter.html'||path==='/chapter'){
      if(!slug) return;
      const [content,manual]=await Promise.all([
        fetch('/data/content.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})),
        fetch('/data/manual-chapters.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))
      ]);
      const rows=[...(content.chapters||[]),...(manual.chapters||[])];
      const c=rows.find(x=>String(x.slug||'')===String(slug));
      if(!c) return;
      const title=String(c.title||c.name||'Manga Chapter Raw').trim();
      const series=String(c.mangaTitle||c.manga||c.series||c.mangaId||'Manga').trim();
      const number=c.number!=null?String(c.number):'';
      const special={
        'one-piece-raw-1202-eng':{
          title:'One Piece Raw Chapter 1202 | ENG | JPMangaatlas',
          headline:'One Piece Raw Chapter 1202 | ENG',
          desc:'Read One Piece raw Chapter 1202 in English on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/one-piece/chapter-one-piece-raw-1202-eng/.upload-1797183198796/0001-_877_2026_6_1_30_.jpg'
        },
        'ultimate-exorcist-kiyoshi-raw-120':{
          title:'Ultimate Exorist Kiyoshi Raw Chapter 120 | JAP | JPMangaatlas',
          headline:'Ultimate Exorist Kiyoshi Raw Chapter 120 | JAP',
          desc:'Read Ultimate Exorist Kiyoshi raw Chapter 120 in Japanese on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/ultimate-exorcist-kiyoshi/chapter-ultimate-exorcist-kiyoshi-raw-120/.upload-1797151051470/0001-_877_2026_6_1_38_.jpg'
        },
        'Kagurabacjp-raw-143':{
          title:'Kagurabachi Raw Chapter 143 | JAP | JPMangaatlas',
          headline:'Kagurabachi Raw Chapter 143 | JAP',
          desc:'Read Kagurabachi raw Chapter 143 in Japanese on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/Kagurabacjp/chapter-Kagurabacjp-raw-143/.upload-1797148929665/0001-_877_2026_6_1_34_.jpg'
        },
        'blue-lock-raw-372':{
          title:'Blue Lock Raw Chapter 372 | JAP | JPMangaatlas',
          headline:'Blue Lock Raw Chapter 372 | JAP',
          desc:'Read Blue Lock raw Chapter 372 in Japanese on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/blue-lock/chapter-blue-lock-raw-372/.upload-1797148266705/0001-_877_2026_6_1_33_.jpg'
        },
        'kingdom-raw-eng-898':{
          title:'Kingdom Raw Chapter 898 | ENG | JPMangaatlas',
          headline:'Kingdom Raw Chapter 898 | ENG',
          desc:'Read Kingdom raw Chapter 898 in English on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/kingdom/chapter-kingdom-raw-eng-898/.upload-1797149558831/0001-_877_2026_6_1_32_.jpg'
        },
        'kingdom-raw-898':{
          title:'Kingdom Raw Chapter 898 | JAP | JPMangaatlas',
          headline:'Kingdom Raw Chapter 898 | JAP',
          desc:'Read Kingdom raw Chapter 898 in Japanese on JPMangaatlas.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/MangarawsJap/MangarawsJap.github.io/main/chapter-images/kingdom/chapter-kingdom-raw-898/.upload-1797149256412/0001-_877_2026_6_1_32_.jpg'
        },
        'blue-lock-raw-371':{
          title:'Blue Lock Raw Chapter 371 | JAP | JPMangaatlas',
          headline:'Blue Lock Raw Chapter 371 | JAP',
          desc:'Read Blue Lock raw Chapter 371 in Japanese on JPMangaatlas. View all 19 chapter pages on JPMangaatlas.',
          date:'2026-12-07',
          image:'https://raw.githubusercontent.com/mangraweng/mangraweng.github.io/main/chapter-images/blue-lock/chapter-blue-lock-raw-371/.upload-1796645217318/0001-0.png'
        }
      }[slug];
      const seoTitle=(special?.title||(title+' | JPMangaatlas')).slice(0,70);
      const desc=special?.desc||((number?series+' chapter '+number+' raw release. ':'')+'Read '+title+' on JPMangaatlas.');
      const url=base+'/chapter.html?slug='+encodeURIComponent(slug);
      const pages=Array.isArray(c.pages)?c.pages:[];
      const image=special?.image||(pages.length?String(pages[0]):'');
      document.title=seoTitle;
      upsert('meta[name="description"]',{name:'description',content:desc.slice(0,155)});
      upsert('meta[property="og:title"]',{'property':'og:title',content:seoTitle});
      upsert('meta[property="og:description"]',{'property':'og:description',content:desc.slice(0,200)});
      upsert('meta[property="og:url"]',{'property':'og:url',content:url});
      if(image) upsert('meta[property="og:image"]',{'property':'og:image',content:image});
      upsert('meta[name="twitter:title"]',{name:'twitter:title',content:seoTitle});
      upsert('meta[name="twitter:description"]',{name:'twitter:description',content:desc.slice(0,200)});
      if(image) upsert('meta[name="twitter:image"]',{name:'twitter:image',content:image});
      canonical(url);
      jsonLd({
        '@context':'https://schema.org',
        '@type':'Article',
        headline:special?.headline||title,
        name:special?.headline||title,
        description:desc.slice(0,200),
        url:url,
        mainEntityOfPage:{'@type':'WebPage','@id':url},
        isPartOf:{'@type':'WebSite',name:'JPMangaatlas',url:base+'/'},
        about:{'@type':'Thing',name:series},
        keywords:[series,'manga raw','manga chapter','chapter '+number].filter(Boolean).join(', '),
        image:image||undefined,
        primaryImageOfPage:image?{'@type':'ImageObject',url:image}:undefined,
        datePublished:special?.date||c.createdAt||c.created_at||undefined,
        dateModified:special?.date||c.updatedAt||c.updated_at||c.createdAt||c.created_at||undefined
      });
      return;
    }

    if(path==='/'){
      document.title='JPMangaatlas — Latest Manga Chapters & Raw Releases';
      upsert('meta[name="description"]',{name:'description',content:'JPMangaatlas — discover the latest manga chapters, raw releases and new chapter updates.'});
      canonical(base+'/');
      jsonLd({'@context':'https://schema.org','@type':'WebSite',name:'JPMangaatlas',url:base+'/',description:'Latest manga chapters and raw releases on JPMangaatlas.'});
      return;
    }

    if(path==='/latest-chapters.html'){
      canonical(base+'/latest-chapters.html');
      jsonLd({'@context':'https://schema.org','@type':'CollectionPage',name:'Latest Manga Chapters & Raw Releases | JPMangaatlas',url:base+'/latest-chapters.html',isPartOf:{'@type':'WebSite',name:'JPMangaatlas',url:base+'/'}});
    }
  }catch(e){console.warn('JPMangaatlas SEO System unavailable',e)}
})();
