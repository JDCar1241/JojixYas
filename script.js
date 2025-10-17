// ============================================
// CONFIGURACIÓN Y CONSTANTES
// ============================================
const CONFIG = {
  scrollOffset: 80,
  animationDuration: 1000,
  typingSpeed: 50 // Milisegundos por carácter para el efecto de escritura
};

// ============================================
// UTILIDADES
// ============================================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ============================================
// AUDIO PLAYER MANAGER - Para el Karaoke
// ============================================
class AudioPlayerManager {
  constructor() {
    console.log('🎵 Inicializando reproductor de audio...');
    
    this.audio = $('#audio');
    this.playPauseBtn = $('#playPauseBtn');
    this.restartBtn = $('#restartBtn');
    this.muteBtn = $('#muteBtn');
    this.likeBtn = $('#likeBtn');
    this.volumeControl = $('#volumeControl');
    this.progressBar = $('#progressBar');
    this.currentTimeDisplay = $('#currentTime');
    this.durationDisplay = $('#duration');
    this.lyricsContainer = $('#lyricsContainer');
    this.cancionesGrid = $('#canciones-grid');
    this.totalCanciones = $('#totalCanciones');
    this.songTitle = $('#song-title');
    this.songInfoContent = $('#songInfoContent');
    this.toggleInfoBtn = $('#toggleInfoBtn');
    this.searchInput = $('#searchInput');
    this.clearSearchBtn = $('#clearSearch');
    this.searchResults = $('#searchResults');
    this.resultCount = $('#resultCount');
    this.noResults = $('#noResults');
    this.resetSearchBtn = $('#resetSearch');
    this.songLikes = $('#song-likes');
    
    if (!this.audio || !this.cancionesGrid || !this.totalCanciones || !this.songInfoContent || !this.progressBar || !this.songLikes) {
      console.warn('⚠️ Elementos requeridos no encontrados');
      return;
    }
    
    this.songs = [
      {
        id: 'slow-dancing',
        title: 'Slow Dancing In The Dark',
        artist: 'Joji',
        album: 'BALLADS 1',
        year: '2018',
        genre: 'R&B, Lo-fi',
        audioSrc: './assets/music/Slow_Dancing_In_The_Dark.mp3',
        audioSrcOgg: './assets/music/Slow_Dancing_In_The_Dark.ogg',
        coverSrc: './assets/images/FotoSong.png',
        lrc: `
[00:11.56]I don't want a friend (Just one more night)
[00:25.32]I want my life in two (My life in two)
[00:28.86]Please one more night
[00:31.13]Waiting to get there
[00:36.40]Waiting for you (Waiting for you)
[00:45.64]When I'm around slow dancing in the dark
[00:50.87]Don't follow me, you'll end up in my arms
[00:56.12]You done made up your mind
[00:58.12]I don't need no more signs
[01:00.88]Can you?
[01:03.37]Can you?
[01:07.37]Give me reasons we should be complete
[01:12.62]You should be with him, I can't compete
[01:18.12]You looked at me like I was someone else, oh well
[01:24.86]Can't you see? (Can't you see?)
[01:30.38]I don't wanna slow dance (I don't wanna slow dance)
[01:35.62]In the dark
[01:42.17]Dark
[01:48.69]When you gotta run
[01:51.70]Just hear my voice in you (My voice in you)
[01:57.18]Shutting me out you (Shutting me out)
[02:02.66]Doing so great (So great, so great)
[02:06.18]You
[02:10.43]Used to be the one to hold you when you fall
[02:17.19]Yeah, yeah, yeah (When you fall, when you fall)
[02:19.52]I don't fuck with your tone (I don't fuck with your tone)
[02:21.97]I don't wanna go home (I don't wanna go home)
[02:24.74]Can it be one night?
[02:27.49]Can you?
[02:29.82]Can you?
[02:33.55]Give me reasons we should be complete
[02:39.06]You should be with him, I can't compete
[02:44.33]You looked at me like I was someone else, oh well
[02:51.06]Can't you see?
[02:56.55]I don't wanna slow dance (I don't wanna slow dance)
[03:01.80]In the dark
[03:08.56]Dark
[03:12.82]In the dark
[03:19.31]Dark
`
      },
      {
        id: 'sanctuary',
        title: 'Sanctuary',
        artist: 'Joji',
        album: 'Nectar',
        year: '2020',
        genre: 'R&B, Pop',
        audioSrc: './assets/music/Sanctuary.mp3',
        audioSrcOgg: './assets/music/Sanctuary.ogg',
        coverSrc: './assets/images/Portada_sanctuary.png',
        lrc: `
[00:10.00]Go ahead and park after dark
[00:15.00]Fallen star, I'm your one call away
[00:20.00]Motel halls, neon walls
[00:25.00]When night falls, I am your escape
[00:30.00]When you lay alone, I ache
[00:35.00]Something I wanted to feel
[00:40.00]If you've been waiting for fallin' in love
[00:45.00]Babe, you don't have to wait on me
[00:50.00]'Cause I've been aiming for heaven above
[00:55.00]But an angel ain't what I need
`
      }
    ];
    
    // Initialize likes for each song
    this.songs.forEach(song => {
      song.likes = parseInt(localStorage.getItem(`song-${song.id}-likes`) || '0');
      song.liked = localStorage.getItem(`song-${song.id}-liked`) === 'true';
    });
    
    this.currentSong = null;
    this.typingInterval = null;
    this.currentFilter = 'all';
    
    this.init();
  }

  parseLRC(lrc) {
    const lines = lrc.trim().split('\n');
    const lyrics = [];
    lines.forEach(line => {
      const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
      if (match) {
        const min = parseInt(match[1]);
        const sec = parseFloat(match[2]);
        const time = min * 60 + sec;
        const text = match[3].trim();
        if (text) lyrics.push({ time, text });
      }
    });
    return lyrics;
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  init() {
    this.setupSongs();
    this.setupControls();
    this.setupProgressBar();
    this.setupLyrics();
    this.setupInfoToggle();
  }

  filterSongs(query = '', filterType = 'all') {
    query = query.toLowerCase().trim();
    let filteredSongs = this.songs;

    if (query) {
      filteredSongs = this.songs.filter(song =>
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query)
      );
    }

    if (filterType === 'genre') {
      filteredSongs.sort((a, b) => a.genre.localeCompare(b.genre));
    } else if (filterType === 'artist') {
      filteredSongs.sort((a, b) => a.artist.localeCompare(b.artist));
    }

    this.cancionesGrid.innerHTML = '';
    if (filteredSongs.length === 0) {
      this.searchResults.style.display = 'block';
      this.resultCount.textContent = '0';
      this.noResults.style.display = 'block';
      this.cancionesGrid.style.display = 'none';
    } else {
      this.searchResults.style.display = 'block';
      this.resultCount.textContent = filteredSongs.length;
      this.noResults.style.display = 'none';
      this.cancionesGrid.style.display = 'grid';

      filteredSongs.forEach(song => {
        const item = document.createElement('div');
        item.classList.add('cancion-item');
        item.dataset.section = 'cancion';
        item.dataset.songId = song.id;
        item.setAttribute('aria-label', `Seleccionar ${song.title} de ${song.artist}`);
        item.innerHTML = `
          <img src="${song.coverSrc}" alt="${song.title} - ${song.artist}" />
          <h4 class="song-title">${song.title}</h4>
          <p>${song.artist}</p>
        `;
        if (this.currentSong && this.currentSong.id === song.id) {
          item.classList.add('selected');
        }
        this.cancionesGrid.appendChild(item);
      });

      $$('.cancion-item .song-title').forEach(title => {
        title.addEventListener('click', (e) => {
          const songId = e.target.closest('.cancion-item').dataset.songId;
          this.loadSong(songId);
          const sidebarNav = new SidebarNavigation();
          sidebarNav.switchSection('cancion');
        });
      });
    }

    this.totalCanciones.textContent = filteredSongs.length;
  }

  setupSongs() {
    this.totalCanciones.textContent = this.songs.length;
    
    this.filterSongs();

    if (this.searchInput && this.clearSearchBtn && this.searchResults && this.noResults && this.resetSearchBtn) {
      this.searchInput.addEventListener('input', () => {
        this.clearSearchBtn.style.display = this.searchInput.value ? 'block' : 'none';
        this.filterSongs(this.searchInput.value, this.currentFilter);
      });

      this.clearSearchBtn.addEventListener('click', () => {
        this.searchInput.value = '';
        this.clearSearchBtn.style.display = 'none';
        this.filterSongs('', this.currentFilter);
      });

      $$('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          $$('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentFilter = btn.dataset.filter;
          this.filterSongs(this.searchInput.value, this.currentFilter);
        });
      });

      this.resetSearchBtn.addEventListener('click', () => {
        this.searchInput.value = '';
        this.clearSearchBtn.style.display = 'none';
        this.currentFilter = 'all';
        $$('.filter-btn').forEach(b => b.classList.remove('active'));
        $('.filter-btn[data-filter="all"]').classList.add('active');
        this.filterSongs();
      });
    }

    if (this.songs.length > 0) {
      this.loadSong(this.songs[0].id);
    }
  }

  toggleLike() {
    if (!this.currentSong) return;
    
    this.currentSong.liked = !this.currentSong.liked;
    this.currentSong.likes += this.currentSong.liked ? 1 : -1;
    
    // Update localStorage
    localStorage.setItem(`song-${this.currentSong.id}-liked`, this.currentSong.liked);
    localStorage.setItem(`song-${this.currentSong.id}-likes`, this.currentSong.likes);
    
    // Update UI
    this.likeBtn.classList.toggle('liked', this.currentSong.liked);
    this.likeBtn.setAttribute('aria-label', this.currentSong.liked ? 'Quitar me gusta' : 'Dar me gusta');
    this.songLikes.textContent = this.currentSong.likes;
  }

  loadSong(songId) {
    if (!this.audio.paused) {
      this.audio.pause();
      this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
      this.playPauseBtn.setAttribute('aria-label', 'Reproducir');
    }
    
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
      this.typingInterval = null;
    }
    
    const song = this.songs.find(s => s.id === songId);
    if (!song) return;
    
    // Highlight selected song
    $$('.cancion-item').forEach(item => item.classList.remove('selected'));
    const selectedItem = this.cancionesGrid.querySelector(`[data-song-id="${songId}"]`);
    if (selectedItem) selectedItem.classList.add('selected');
    
    this.currentSong = song;
    this.lyrics = this.parseLRC(song.lrc);
    
    this.audio.innerHTML = `
      <source src="${song.audioSrc}" type="audio/mpeg" />
      <source src="${song.audioSrcOgg}" type="audio/ogg" />
      Tu navegador no soporta el elemento de audio.
    `;
    this.audio.load();
    
    this.songTitle.textContent = `${song.title} - ${song.artist}`;
    
    $('#song-cover').src = song.coverSrc;
    $('#song-cover').alt = `Portada de ${song.title} - ${song.artist}`;
    
    $('#song-artist').textContent = song.artist;
    $('#song-album').textContent = song.album;
    $('#song-year').textContent = song.year;
    $('#song-genre').textContent = song.genre;
    this.songLikes.textContent = song.likes;
    
    this.lyricsContainer.innerHTML = '';
    
    this.songInfoContent.style.display = 'none';
    this.toggleInfoBtn.setAttribute('aria-expanded', 'false');
    this.toggleInfoBtn.querySelector('i').className = 'fas fa-chevron-down';
    
    // Update like button state
    this.likeBtn.classList.toggle('liked', song.liked);
    this.likeBtn.setAttribute('aria-label', song.liked ? 'Quitar me gusta' : 'Dar me gusta');
    
    // Actualizar duración al cargar la canción
    this.audio.addEventListener('loadedmetadata', () => {
      this.progressBar.max = this.audio.duration;
      this.durationDisplay.textContent = this.formatTime(this.audio.duration);
    }, { once: true });
  }

  setupControls() {
    if (this.playPauseBtn) {
      this.playPauseBtn.addEventListener('click', () => {
        if (this.audio.paused) {
          this.audio.play();
          this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
          this.playPauseBtn.setAttribute('aria-label', 'Pausar');
        } else {
          this.audio.pause();
          this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
          this.playPauseBtn.setAttribute('aria-label', 'Reproducir');
        }
      });
    }

    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        this.audio.currentTime = 0;
        this.audio.play();
        this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        this.playPauseBtn.setAttribute('aria-label', 'Pausar');
      });
    }

    if (this.muteBtn) {
      this.muteBtn.addEventListener('click', () => {
        this.audio.muted = !this.audio.muted;
        this.muteBtn.innerHTML = this.audio.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
        this.muteBtn.setAttribute('aria-label', this.audio.muted ? 'Activar sonido' : 'Silenciar');
      });
    }

    if (this.likeBtn) {
      this.likeBtn.addEventListener('click', () => {
        this.toggleLike();
      });
    }

    if (this.volumeControl) {
      this.volumeControl.addEventListener('input', (e) => {
        this.audio.volume = e.target.value;
        const volDown = this.volumeControl.parentElement.querySelector('.fa-volume-down');
        if (e.target.value == 0) {
          volDown.className = 'fas fa-volume-mute';
        } else if (e.target.value < 0.5) {
          volDown.className = 'fas fa-volume-down';
        } else {
          volDown.className = 'fas fa-volume-up';
        }
      });
    }
  }

  setupProgressBar() {
    if (!this.progressBar || !this.currentTimeDisplay || !this.durationDisplay) return;

    this.audio.addEventListener('timeupdate', () => {
      this.progressBar.value = this.audio.currentTime;
      this.currentTimeDisplay.textContent = this.formatTime(this.audio.currentTime);
    });

    this.progressBar.addEventListener('input', () => {
      this.audio.currentTime = this.progressBar.value;
    });
  }

  setupLyrics() {
    if (!this.audio || !this.lyricsContainer) return;
    
    let currentLyricIndex = -1;
    
    this.audio.addEventListener('timeupdate', () => {
      if (!this.currentSong) return;
      
      const currentTime = this.audio.currentTime;
      let newLyricIndex = -1;
      
      // Encontrar la letra actual
      for (let i = 0; i < this.lyrics.length; i++) {
        if (currentTime >= this.lyrics[i].time && (i === this.lyrics.length - 1 || currentTime < this.lyrics[i + 1].time)) {
          newLyricIndex = i;
          break;
        }
      }
      
      // Actualizar letras si el índice cambió
      if (newLyricIndex !== currentLyricIndex) {
        currentLyricIndex = newLyricIndex;
        
        if (this.typingInterval) {
          clearInterval(this.typingInterval);
          this.typingInterval = null;
        }
        
        this.lyricsContainer.innerHTML = '';
        
        // Mostrar al menos 3 líneas (anterior, actual, siguiente si están disponibles)
        const startIndex = Math.max(0, newLyricIndex - 2);
        const endIndex = Math.min(this.lyrics.length, newLyricIndex + 1);
        
        for (let i = startIndex; i < endIndex; i++) {
          const lyricP = document.createElement('p');
          lyricP.className = i === newLyricIndex ? 'lyric current' : 'lyric';
          lyricP.textContent = this.lyrics[i].text || '';
          
          if (i === newLyricIndex && this.lyrics[i].text) {
            lyricP.textContent = '';
            lyricP.classList.add('typing');
            let charIndex = 0;
            const lyricText = this.lyrics[i].text;
            
            this.typingInterval = setInterval(() => {
              if (charIndex < lyricText.length) {
                lyricP.textContent += lyricText[charIndex];
                charIndex++;
              } else {
                clearInterval(this.typingInterval);
                this.typingInterval = null;
                lyricP.classList.remove('typing');
              }
            }, CONFIG.typingSpeed);
          }
          
          this.lyricsContainer.appendChild(lyricP);
        }
      }
    });
  }

  setupInfoToggle() {
    if (this.toggleInfoBtn && this.songInfoContent) {
      this.toggleInfoBtn.addEventListener('click', () => {
        const isExpanded = this.toggleInfoBtn.getAttribute('aria-expanded') === 'true';
        this.toggleInfoBtn.setAttribute('aria-expanded', !isExpanded);
        this.songInfoContent.style.display = isExpanded ? 'none' : 'block';
        this.toggleInfoBtn.querySelector('i').className = isExpanded ? 'fas fa-chevron-down' : 'fas fa-chevron-up';
      });
    }
  }
}

// ============================================
// SIDEBAR NAVIGATION
// ============================================
class SidebarNavigation {
  constructor() {
    console.log('📍 Inicializando navegación...');
    
    this.navBar = $('#nav-bar');
    this.navLinks = $$('.nav-link');
    this.sections = $$('.dashboard-section');
    
    if (!this.navBar || this.navLinks.length === 0) {
      console.warn('⚠️ Elementos de navegación no encontrados');
      return;
    }
    
    this.init();
  }

  init() {
    this.setupNavigation();
  }

  setupNavigation() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionName = link.dataset.section;
        this.switchSection(sectionName);
      });
    });
  }

  switchSection(sectionName) {
    this.sections.forEach(section => {
      section.classList.toggle('active', section.dataset.section === sectionName);
    });
    this.navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionName);
      link.setAttribute('aria-current', link.dataset.section === sectionName ? 'page' : 'false');
    });
  }
}

// ============================================
// FORM HANDLER - EMAILJS CONFIGURATION
// ============================================
class FormHandler {
  constructor() {
    console.log('📧 Inicializando FormHandler...');
    
    this.form = $('#contact-form');
    
    if (!this.form) {
      console.warn('⚠️ Formulario NO encontrado');
      return;
    }
    
    console.log('✅ Formulario encontrado');
    
    this.config = {
      serviceID: 'service_9zhpw16',
      templateID: 'template_qyht7hg',
      publicKey: 'IHVBATkYWGe77IBoy'
    };
    
    if (typeof emailjs === 'undefined') {
      console.error('❌ EmailJS NO está cargado');
      return;
    }
    
    console.log('✅ EmailJS disponible');
    
    try {
      emailjs.init(this.config.publicKey);
      console.log('✅ EmailJS inicializado');
    } catch (error) {
      console.error('❌ Error al inicializar EmailJS:', error);
      return;
    }
    
    this.setupForm();
  }
  
  setupForm() {
    console.log('🎯 Configurando formulario...');
    
    this.form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const nombre = $('#name').value;
      const email = $('#email').value;
      const mensaje = $('#message').value;
      
      if (!nombre || !email || !mensaje) {
        alert('Por favor completa todos los campos');
        return;
      }
      
      const templateParams = {
        from_name: nombre,
        reply_to: email,
        message: mensaje,
        current_date: new Date().toLocaleString('es-PE')
      };
      
      const submitBtn = this.form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      
      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        
        console.log('🚀 Enviando email...');
        
        const response = await emailjs.send(
          this.config.serviceID,
          this.config.templateID,
          templateParams
        );
        
        console.log('✅ EMAIL ENVIADO');
        alert('¡Sugerencia enviada con éxito! 🎉\nTe responderé pronto.');
        this.form.reset();
        
      } catch (error) {
        console.error('❌ ERROR AL ENVIAR:', error);
        alert('Error al enviar el mensaje. Por favor intenta de nuevo.');
        
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
    
    console.log('✅ Formulario configurado');
  }
}

// ============================================
// CONSOLE MESSAGE
// ============================================
class ConsoleMessage {
  constructor() {
    this.init();
  }

  init() {
    console.log('%c¡Hola Developer! 👋', 'font-size: 20px; font-weight: bold; color: #f4a261;');
    console.log('%c¿Curioseando el código? ¡Me gusta! 🔍', 'font-size: 14px; color: #2a9d8f;');
    console.log('%cSi tienes sugerencias, contáctame: Cardenasjairo006@gmail.com', 'font-size: 12px; color: #8892b0;');
  }
}

// ============================================
// INICIALIZACIÓN PRINCIPAL
// ============================================
class App {
  constructor() {
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
    } else {
      this.initializeComponents();
    }
  }

  initializeComponents() {
    try {
      console.log('🚀 Inicializando aplicación...');
      
      new AudioPlayerManager();
      new SidebarNavigation();
      new FormHandler();
      new ConsoleMessage();

      console.log('✅ Aplicación lista');
      console.log('📧 EmailJS configurado y listo');
      
    } catch (error) {
      console.error('❌ Error al inicializar:', error);
    }
  }
}

// ============================================
// INICIAR APP
// ============================================
const app = new App();
window.app = app;