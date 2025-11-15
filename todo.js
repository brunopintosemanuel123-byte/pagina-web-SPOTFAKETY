// Sistema completo de reproductor con navegación
(function(){
  const audioPlayer = document.createElement('audio');
  audioPlayer.id = 'player';
  audioPlayer.style.display = 'none';
  document.body.appendChild(audioPlayer);

  let currentIndex = 0;
  let isPlaying = false;
  let trackRows = [];

  function safeEncode(path){
    return encodeURI(path);
  }

  function formatTime(secs){
    if (!isFinite(secs) || secs <= 0) return '0:00';
    const s = Math.floor(secs % 60);
    const m = Math.floor(secs / 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  document.addEventListener('DOMContentLoaded', function(){
    trackRows = Array.from(document.querySelectorAll('.track-row'));
    console.log('Filas encontradas:', trackRows.length);

    // Elementos del reproductor (footer)
    const playerTitle = document.querySelector('.reproductor .track-title');
    const playerArtist = document.querySelector('.reproductor .track-artist');
    const miniCover = document.querySelector('.reproductor-izquierda .mini-cover');
    const playBtn = document.querySelector('.reproductor .control.play');
    const prevBtn = document.querySelector('.reproductor .control.prev');
    const nextBtn = document.querySelector('.reproductor .control.next');
    const progressBar = document.querySelector('.reproductor-centro .progress .progress-bar') || document.querySelector('.reproductor-centro .progress input[type="range"]');
    const currentTimeSpan = document.querySelector('.reproductor-centro .progress .current-time');
    const totalTimeSpan = document.querySelector('.reproductor-centro .progress .total-time');
    const volumeBar = document.querySelector('.player-right .volume-bar');
    const volumeIcon = document.querySelector('.player-right .volume-icon');

    // Elementos del aside derecho (Now Playing)
    const nowPlayingCover = document.querySelector('.now-playing-cover');
    const nowPlayingTitle = document.querySelector('.now-playing-title');
    const nowPlayingArtist = document.querySelector('.now-playing-artist');

    function loadTrack(index){
      const row = trackRows[index];
      if (!row) return;
      
      currentIndex = index;
      trackRows.forEach(r => r.classList.remove('playing'));
      row.classList.add('playing');
      
      const src = row.getAttribute('data-src');
      const img = row.getAttribute('data-img');
      
      // Detectar si es una tabla (playlist.html) o divs (web.html)
      let title = '';
      let artist = '';
      
      const titleCell = row.querySelector('td:nth-child(2)');
      const artistCell = row.querySelector('td:nth-child(3)');
      
      if (titleCell && artistCell) {
        // Formato tabla (lista-reproduccion.html)
        // Clonar el contenido y eliminar badges
        const titleClone = titleCell.cloneNode(true);
        const badges = titleClone.querySelectorAll('.track-badge');
        badges.forEach(badge => badge.remove());
        title = titleClone.textContent.trim();
        artist = artistCell.textContent.trim();
      } else {
        // Formato divs (web.html)
        const trackName = row.querySelector('.track-name');
        const trackArtistName = row.querySelector('.track-artist-name');
        if (trackName) title = trackName.textContent;
        if (trackArtistName) artist = trackArtistName.textContent;
      }

      console.log('Cargando:', src);
      
      audioPlayer.src = safeEncode(src);
      if (playerTitle) playerTitle.textContent = title;
      if (playerArtist) playerArtist.textContent = artist;
      if (miniCover && img) {
        miniCover.src = safeEncode(img);
        miniCover.alt = title;
      }
      
      // Actualizar barra derecha (Now Playing)
      if (nowPlayingCover && img) {
        nowPlayingCover.src = safeEncode(img);
        nowPlayingCover.alt = title;
      }
      if (nowPlayingTitle) nowPlayingTitle.textContent = title;
      if (nowPlayingArtist) nowPlayingArtist.textContent = artist;
      
      // Cambiar color aleatorio del fondo del aside derecho (colores más oscuros)
      const rightAside = document.querySelector('.barra-derecha');
      if (rightAside) {
        const colors = [
          '#2A1729', '#1A3742', '#4A2020', '#0A2535', '#660033',
          '#663300', '#1A4D3D', '#3A1F45', '#4A1010', '#0F2844',
          '#0E3D1F', '#5A3506', '#5A071F', '#003A4A', '#2C3D10',
          '#662200', '#3A0F45'
        ];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        rightAside.style.transition = 'background-color 0.6s ease';
        rightAside.style.backgroundColor = randomColor;
      }
      
      audioPlayer.load();
    }

    function playTrack(){
      audioPlayer.play().catch(err => {
        console.error('Error al reproducir:', err);
      });
      isPlaying = true;
      if (playBtn) playBtn.textContent = '⏸';
      // Agregar efecto LED al reproductor
      const playerFooter = document.querySelector('.reproductor');
      if (playerFooter) playerFooter.classList.add('playing');
    }

    function pauseTrack(){
      audioPlayer.pause();
      isPlaying = false;
      if (playBtn) playBtn.textContent = '⏯';
      // Quitar efecto LED del reproductor
      const playerFooter = document.querySelector('.reproductor');
      if (playerFooter) playerFooter.classList.remove('playing');
    }

    // Botón Play/Pause
    if (playBtn){
      playBtn.addEventListener('click', function(){
        if (isPlaying) {
          pauseTrack();
        } else {
          playTrack();
        }
      });
    }

    // Botón Anterior
    if (prevBtn){
      prevBtn.addEventListener('click', function(){
        let newIndex = currentIndex - 1;
        if (newIndex < 0) newIndex = trackRows.length - 1;
        loadTrack(newIndex);
        playTrack();
      });
    }

    // Botón Siguiente
    if (nextBtn){
      nextBtn.addEventListener('click', function(){
        let newIndex = currentIndex + 1;
        if (newIndex >= trackRows.length) newIndex = 0;
        loadTrack(newIndex);
        playTrack();
      });
    }

    // Eventos de audio
    audioPlayer.addEventListener('play', ()=> { 
      isPlaying = true;
      if (playBtn) playBtn.textContent = '⏸';
      const playerFooter = document.querySelector('.reproductor');
      if (playerFooter) playerFooter.classList.add('playing');
    });
    
    audioPlayer.addEventListener('pause', ()=> { 
      isPlaying = false;
      if (playBtn) playBtn.textContent = '⏯';
      const playerFooter = document.querySelector('.reproductor');
      if (playerFooter) playerFooter.classList.remove('playing');
    });

    audioPlayer.addEventListener('loadedmetadata', function(){
      if (progressBar && isFinite(audioPlayer.duration)) {
        progressBar.max = Math.floor(audioPlayer.duration);
      }
      if (totalTimeSpan) totalTimeSpan.textContent = formatTime(audioPlayer.duration);
      if (currentTimeSpan) currentTimeSpan.textContent = '0:00';
    });

    audioPlayer.addEventListener('timeupdate', function(){
      const cur = audioPlayer.currentTime || 0;
      if (progressBar && !isNaN(cur)) progressBar.value = Math.floor(cur);
      if (currentTimeSpan) currentTimeSpan.textContent = formatTime(cur);
    });

    audioPlayer.addEventListener('ended', function(){
      // Auto-siguiente al terminar
      let newIndex = currentIndex + 1;
      if (newIndex >= trackRows.length) newIndex = 0;
      loadTrack(newIndex);
      playTrack();
    });

    audioPlayer.addEventListener('error', function(e){
      console.error('Error de carga de audio:', e);
    });

    // Barra de progreso seek
    if (progressBar) {
      progressBar.addEventListener('input', function(){
        audioPlayer.currentTime = Number(this.value);
      });
    }

    // Control de volumen
    if (volumeBar) {
      audioPlayer.volume = volumeBar.value / 100;
      volumeBar.addEventListener('input', function(){
        const vol = Number(this.value) / 100;
        audioPlayer.volume = vol;
        // Cambiar icono según nivel de volumen
        if (volumeIcon) {
          if (vol === 0) volumeIcon.textContent = '🔇';
          else if (vol < 0.5) volumeIcon.textContent = '🔉';
          else volumeIcon.textContent = '🔊';
        }
      });
    }

    // Click en filas
    trackRows.forEach((row, idx) => {
      row.style.cursor = 'pointer';
      
      row.addEventListener('click', function(){
        loadTrack(idx);
        playTrack();
      });

      row.addEventListener('mouseenter', function(){ 
        this.style.backgroundColor = 'rgba(255,255,255,0.06)'; 
      });
      
      row.addEventListener('mouseleave', function(){ 
        if (!this.classList.contains('playing')) this.style.backgroundColor = ''; 
      });
    });

    // Cargar primera canción al iniciar (sin reproducir)
    if (trackRows.length > 0) {
      loadTrack(0);
    }
  });
})();
