// ============================================================================
// PENGATURAN UTAMA (Ganti email di bawah ini dengan alamat email aslimu)
// ============================================================================
const EMAIL_PENGAJAR = 'EMAIL_KAMU@gmail.com';

// Daftar nama file MP3 lokal yang otomatis dicek di dalam folder proyek
const DAFTAR_FILE_LAGU_LOKAL = [
  'about-you.mp3',
  'About You.mp3',
  'about_you.mp3',
  'about-you.m4a',
  'about-you.mpeg',
  'lagu.mp3',
];

// Cadangan ID YouTube jika file MP3 lokal belum ada di folder
const DAFTAR_VIDEO_ABOUT_YOU = [
  '8vvAGfT6Vc4',
  'LZLZ36Vtah4',
  'Ex7xvJV9xFc',
  'tGv7CUutzqU',
];

document.addEventListener('DOMContentLoaded', () => {
  // 1. Transisi Foto Latar Belakang ("About You") saat Halaman Dibuka
  const bgPhoto = document.getElementById('bgPhoto');
  if (bgPhoto) {
    const possibleNames = [
      'image_8602bc.png',
      'bg.jpg',
      'bg.png',
      'bg.jpeg',
      'about-you.jpg',
      'about-you.png',
      'image_8602bc.jpg',
    ];
    let nameIdx = 0;

    bgPhoto.addEventListener('load', () => {
      bgPhoto.classList.add('loaded');
    });

    bgPhoto.addEventListener('error', () => {
      nameIdx++;
      if (nameIdx < possibleNames.length) {
        bgPhoto.src = possibleNames[nameIdx];
      } else {
        bgPhoto.style.display = 'none';
      }
    });

    if (bgPhoto.complete && bgPhoto.naturalWidth > 0) {
      bgPhoto.classList.add('loaded');
    }
  }

  // 2. Pemutar Lagu Otomatis: "About You" - The 1975 (Kompatibel HP & Desktop)
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicStatusLabel = document.getElementById('musicStatusLabel');
  const localAudio = document.getElementById('localAudio');

  let useLocalMp3 = false;
  let localFileIdx = 0;
  let ytPlayer = null;
  let ytIndex = 0;
  let ytStarted = false;
  let isMusicPlaying = false;
  let hasUserInteracted = false;

  function updateMusicUI(playing, needsTap = false) {
    if (!musicToggleBtn || !musicStatusLabel) return;
    isMusicPlaying = playing;
    musicToggleBtn.classList.toggle('playing', playing && !needsTap);
    musicToggleBtn.classList.toggle('needs-tap', needsTap);

    if (needsTap) {
      musicStatusLabel.textContent = '🔊 Ketuk layar untuk suara: About You';
    } else if (playing) {
      musicStatusLabel.textContent = 'About You — The 1975 (Diputar)';
    } else {
      musicStatusLabel.textContent = '🎵 Putar: About You — The 1975';
    }
  }

  // Jalankan cadangan YouTube hanya jika tidak ada file MP3 lokal di folder
  function initYouTubeFallback() {
    if (useLocalMp3 || ytStarted) return;
    ytStarted = true;

    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(ytScript);

    window.onYouTubeIframeAPIReady = function () {
      if (useLocalMp3) return;

      ytPlayer = new YT.Player('ytPlayerMount', {
        height: '200',
        width: '200',
        videoId: DAFTAR_VIDEO_ABOUT_YOU[ytIndex],
        playerVars: {
          autoplay: 1,
          loop: 1,
          playlist: DAFTAR_VIDEO_ABOUT_YOU[ytIndex],
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            event.target.mute();
            event.target.playVideo();
            updateMusicUI(true, true);

            if (hasUserInteracted) {
              event.target.unMute();
              event.target.setVolume(80);
              updateMusicUI(true, false);
            }
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.PLAYING) {
              const muted =
                typeof event.target.isMuted === 'function' && event.target.isMuted();
              updateMusicUI(true, muted && !hasUserInteracted);
            } else if (event.data === YT.PlayerState.ENDED) {
              event.target.playVideo();
            } else if (event.data === YT.PlayerState.PAUSED) {
              updateMusicUI(false, false);
            }
          },
          onError: () => {
            ytIndex++;
            if (ytIndex < DAFTAR_VIDEO_ABOUT_YOU.length && ytPlayer) {
              ytPlayer.loadVideoById(DAFTAR_VIDEO_ABOUT_YOU[ytIndex]);
            }
          },
        },
      });
    };
  }

  // Prioritas Utama: Cek & putar file MP3 lokal di dalam folder proyek
  if (localAudio) {
    localAudio.volume = 0.85;

    const onLocalReady = () => {
      if (useLocalMp3) return;
      useLocalMp3 = true;
      localAudio
        .play()
        .then(() => updateMusicUI(true, false))
        .catch(() => updateMusicUI(false, true));
    };

    localAudio.addEventListener('canplay', onLocalReady);
    localAudio.addEventListener('loadedmetadata', () => {
      useLocalMp3 = true;
      updateMusicUI(false, true);
    });

    localAudio.addEventListener('error', () => {
      if (useLocalMp3) return;
      localFileIdx++;
      if (localFileIdx < DAFTAR_FILE_LAGU_LOKAL.length) {
        localAudio.src = DAFTAR_FILE_LAGU_LOKAL[localFileIdx];
        localAudio.load();
      } else {
        initYouTubeFallback();
      }
    });

    localAudio.src = DAFTAR_FILE_LAGU_LOKAL[0];
    localAudio.load();
  } else {
    initYouTubeFallback();
  }

  // Nyalakan suara pada klik/ketukan valid pertama di layar HP maupun Desktop
  function unmuteOnFirstInteraction() {
    if (hasUserInteracted) return;

    if (useLocalMp3 && localAudio) {
      localAudio
        .play()
        .then(() => {
          hasUserInteracted = true;
          updateMusicUI(true, false);
          cleanupInteractionListeners();
        })
        .catch(() => {
          updateMusicUI(false, true);
        });
    } else if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
      hasUserInteracted = true;
      ytPlayer.unMute();
      ytPlayer.setVolume(80);
      ytPlayer.playVideo();
      updateMusicUI(true, false);
      cleanupInteractionListeners();
    }
  }

  function cleanupInteractionListeners() {
    ['click', 'touchend', 'keydown'].forEach((evt) =>
      document.removeEventListener(evt, unmuteOnFirstInteraction)
    );
  }

  ['click', 'touchend', 'keydown'].forEach((evt) =>
    document.addEventListener(evt, unmuteOnFirstInteraction, { passive: true })
  );

  // Tombol Play / Pause manual di bagian bawah layar
  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();

      if (useLocalMp3 && localAudio) {
        if (!localAudio.paused) {
          localAudio.pause();
          hasUserInteracted = true;
          cleanupInteractionListeners();
          updateMusicUI(false, false);
        } else {
          localAudio
            .play()
            .then(() => {
              hasUserInteracted = true;
              cleanupInteractionListeners();
              updateMusicUI(true, false);
            })
            .catch(() => updateMusicUI(false, true));
        }
        return;
      }

      if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') return;

      hasUserInteracted = true;
      cleanupInteractionListeners();
      const muted = typeof ytPlayer.isMuted === 'function' && ytPlayer.isMuted();
      if (isMusicPlaying && !muted) {
        ytPlayer.pauseVideo();
        updateMusicUI(false, false);
      } else {
        ytPlayer.unMute();
        ytPlayer.setVolume(80);
        ytPlayer.playVideo();
        updateMusicUI(true, false);
      }
    });
  }

  // 3. Animasi Confetti Perayaan
  const confettiCanvas = document.getElementById('confettiCanvas');
  const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;

  function launchConfetti() {
    if (!confettiCanvas || !ctx) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ['#2b5b84', '#f4b942', '#e06d53', '#2e7d5b', '#5c9ead'];
    const particles = Array.from({ length: 85 }).map(() => ({
      x: confettiCanvas.width * (0.25 + Math.random() * 0.5),
      y: confettiCanvas.height * 0.55,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 13 - 4,
      w: Math.random() * 8 + 5,
      h: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 10,
      alpha: 1,
    }));

    function animate() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let active = 0;

      particles.forEach((p) => {
        if (p.alpha <= 0.02) return;
        active++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.angle += p.spin;
        if (p.y > confettiCanvas.height * 0.82) p.alpha -= 0.025;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.angle * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (active > 0) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    animate();
  }

  // 4. Pesan Singkat Mentor untuk Kartu Kenangan Setelah Kirim Form
  const pythonQuotes = [
    {
      text: '"Terima kasih sudah belajar Python bareng! Semoga setelah ini gak sering drama lupa titik dua (:) lagi ya. Sukses terus buat langkah kalian ke depannya!"',
    },
  ];
  let currentQuoteIndex = 0;

  // 5. Interaksi Formulir & Pengiriman ke FormSubmit.co
  const feedbackForm = document.getElementById('feedbackForm');
  const studentNameInput = document.getElementById('studentName');
  const anonToggleBtn = document.getElementById('anonToggleBtn');
  const topicPills = document.querySelectorAll('.topic-pill');
  const messageText = document.getElementById('messageText');
  const charCounter = document.getElementById('charCounter');
  const errorBanner = document.getElementById('errorBanner');
  const submitBtn = document.getElementById('submitBtn');

  const formWrapper = document.getElementById('formWrapper');
  const successView = document.getElementById('successView');
  const celebrateAgainBtn = document.getElementById('celebrateAgainBtn');
  const writeAnotherBtn = document.getElementById('writeAnotherBtn');

  let isAnonymous = false;

  if (anonToggleBtn && studentNameInput) {
    anonToggleBtn.addEventListener('click', () => {
      isAnonymous = !isAnonymous;
      anonToggleBtn.classList.toggle('active', isAnonymous);
      if (isAnonymous) {
        anonToggleBtn.textContent = '🙈 Anonim Aktif';
        studentNameInput.value = 'Murid Rahasia 🐍';
        studentNameInput.disabled = true;
      } else {
        anonToggleBtn.textContent = '👤 Mau Anonim?';
        studentNameInput.value = '';
        studentNameInput.disabled = false;
        studentNameInput.focus();
      }
    });
  }

  topicPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const topic = pill.getAttribute('data-topic');
      const selected = pill.classList.toggle('selected');
      pill.textContent = selected ? `✓ ${topic}` : topic;
    });
  });

  if (messageText && charCounter) {
    messageText.addEventListener('input', () => {
      charCounter.textContent = `${messageText.value.length} karakter`;
    });
  }

  function showSuccessCard(senderName, moodValue) {
    document.getElementById('successHeading').textContent = `Terima Kasih Banyak, ${senderName}! 🎉`;
    document.getElementById('cardStudentName').textContent = senderName;
    document.getElementById('cardMood').textContent = moodValue;
    document.getElementById('cardMentorQuote').textContent = pythonQuotes[currentQuoteIndex].text;
    document.getElementById('cardDate').textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    formWrapper.style.display = 'none';
    successView.classList.add('show');
    launchConfetti();
  }

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorBanner.classList.remove('show');

      const pesan = messageText.value.trim();
      if (!pesan) {
        errorBanner.textContent = 'Tulis dulu kesan, pesan, atau saranmu sebelum dikirim ya!';
        errorBanner.classList.add('show');
        return;
      }

      const namaFinal = isAnonymous
        ? 'Murid Rahasia 🐍'
        : studentNameInput.value.trim() || 'Murid Kelas Python';

      const kesanChecked = document.querySelector('input[name="Kesan_Belajar"]:checked');
      const kesanFinal = kesanChecked ? kesanChecked.value : '🐍 Seru & Gampang Dipahami!';

      const materiTerpilih = Array.from(document.querySelectorAll('.topic-pill.selected')).map(
        (el) => el.getAttribute('data-topic')
      );

      const payload = {
        Nama_Murid: namaFinal,
        Kesan_Belajar: kesanFinal,
        Materi_Favorit:
          materiTerpilih.length > 0 ? materiTerpilih.join(', ') : 'Semua pertemuan seru!',
        Pesan_dan_Saran: pesan,
        _subject: 'Pesan & Saran Penutup Kelas Dasar Python!',
        _template: 'table',
        _captcha: 'false',
      };

      if (EMAIL_PENGAJAR === 'EMAIL_KAMU@gmail.com') {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sedang Mengirim Pesanmu...';
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = '🚀 Kirim Pesan ke Mentor';
          showSuccessCard(namaFinal, kesanFinal);
        }, 500);
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sedang Mengirim ke Email Mentor...';

      try {
        const response = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(EMAIL_PENGAJAR)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          showSuccessCard(namaFinal, kesanFinal);
        } else {
          throw new Error('Gagal mengirim');
        }
      } catch (err) {
        errorBanner.textContent =
          'Maaf, koneksi sempat terganggu. Coba tekan tombol kirim sekali lagi ya!';
        errorBanner.classList.add('show');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '🚀 Kirim Pesan ke Mentor';
      }
    });
  }

  if (celebrateAgainBtn) {
    celebrateAgainBtn.addEventListener('click', launchConfetti);
  }

  if (writeAnotherBtn) {
    writeAnotherBtn.addEventListener('click', () => {
      successView.classList.remove('show');
      formWrapper.style.display = 'block';
      messageText.value = '';
      charCounter.textContent = '0 karakter';
      errorBanner.classList.remove('show');
    });
  }
});