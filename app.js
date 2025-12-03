(() => {
  // ===== CONFIG =====
  const TOTAL = 2600;        // número total de fotos
  const BATCH = 60;          // fotos por carregamento
  const PAD = 3;             // padding para 001.jpg

  // ===== ELEMENTS =====
  const gallery = document.getElementById('gallery');
  const loader = document.getElementById('loader');
  const postCountEl = document.getElementById('post-count');
  const totalLikesEl = document.getElementById('total-likes');

  const modal = document.getElementById('modal');
  const modalImg = document.getElementById('modal-img');
  const closeModalBtn = document.getElementById('close-modal');
  const likeBtn = document.getElementById('like-btn');
  const downloadBtn = document.getElementById('download-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');

  let loaded = 0;
  let currentIndex = null;

  postCountEl.textContent = TOTAL;

  // ===== HELPERS =====
  const pad = n => String(n).padStart(PAD, '0');
  const filename = i => `${pad(i)}.jpg`;

  // --- FOTO LOCAL ---
  // const photoUrl = i => `photos/${filename(i)}`;

  // --- FOTO GOOGLE DRIVE PUBLIC ---
  // Substitua os links abaixo pelos links públicos do Drive
  const imageLinks = []; // ["https://drive.google.com/uc?export=view&id=XXXX", ...]
  const photoUrl = i => imageLinks.length ? imageLinks[i-1] : `photos/${filename(i)}`;

  // ===== LOCALSTORAGE =====
  const LS_PREFIX = 'wedding_gallery_v2_';
  const getLikes = name => Number(localStorage.getItem(LS_PREFIX+name) || 0);
  const setLikes = (name, n) => localStorage.setItem(LS_PREFIX+name, n);

  const sessionLiked = name => sessionStorage.getItem(LS_PREFIX+'s_'+name) === '1';
  const setSessionLiked = (name, val) => sessionStorage.setItem(LS_PREFIX+'s_'+name, val?'1':'0');

  // ===== CREATE THUMBNAIL =====
  function createThumb(i) {
    const wrapper = document.createElement('div');
    wrapper.className = 'thumb';
    wrapper.dataset.index = i-1;

    const placeholder = document.createElement('div');
    placeholder.className = 'placeholder';
    wrapper.appendChild(placeholder);

    const img = document.createElement('img');
    img.alt = `Foto ${i}`;
    img.dataset.src = photoUrl(i);
    img.loading = 'lazy';
    wrapper.appendChild(img);

    wrapper.addEventListener('click', () => openModal(i-1));
    return wrapper;
  }

  // ===== LAZY LOADING =====
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const img = entry.target.querySelector('img');
      if(img && img.dataset.src){
        img.src = img.dataset.src;
        delete img.dataset.src;
      }
      io.unobserve(entry.target);
    });
  }, { root: document.querySelector('main'), rootMargin:'200px', threshold:0.01 });

  // ===== LOAD NEXT BATCH =====
  function loadNextBatch(){
    const start = loaded + 1;
    if(start > TOTAL){ loader.textContent = 'Fim das fotos'; return; }
    const end = Math.min(loaded + BATCH, TOTAL);
    for(let i=start;i<=end;i++){
      const node = createThumb(i);
      gallery.appendChild(node);
      io.observe(node);
    }
    loaded = end;
    if(loaded>=TOTAL) loader.textContent = 'Fim das fotos';
  }

  // ===== INFINITE SCROLL =====
  const loaderObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting) loadNextBatch(); });
  }, { root: document.querySelector('main'), threshold: 0.1 });

  // ===== MODAL =====
  function openModal(index){
    currentIndex = index;
    const i1 = index+1;
    const name = filename(i1);
    modalImg.src = photoUrl(i1);

    // atualizar like no modal
    likeBtn.classList.toggle('liked', sessionLiked(name));
    totalLikesEl.textContent = getLikes(name);

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(){
    modal.classList.add('hidden');
    modalImg.src = '';
    document.body.style.overflow = '';
  }

  // ===== TOGGLE LIKE =====
  function toggleLike(){
    if(currentIndex===null) return;
    const i1 = currentIndex+1;
    const name = filename(i1);
    let likes = getLikes(name);
    const liked = sessionLiked(name);

    if(!liked){
      likes++;
      setSessionLiked(name,true);
      likeBtn.classList.add('liked');
      likeBtn.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}], {duration:260, easing:'ease-out'});
    } else {
      likes = Math.max(0, likes-1);
      setSessionLiked(name,false);
      likeBtn.classList.remove('liked');
    }
    setLikes(name,likes);
    totalLikesEl.textContent = likes;
  }

  // ===== DOWNLOAD =====
  function downloadCurrent(){
    if(currentIndex===null) return;
    const i1 = currentIndex+1;
    const a = document.createElement('a');
    a.href = photoUrl(i1);
    a.download = filename(i1);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ===== EVENTS =====
  closeModalBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  likeBtn.addEventListener('click', toggleLike);
  downloadBtn.addEventListener('click', downloadCurrent);

  window.addEventListener('keydown', e=>{
    if(e.key==='Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  // ===== INIT =====
  loadNextBatch();
  loaderObserver.observe(loader);

})();
