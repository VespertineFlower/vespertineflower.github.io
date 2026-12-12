// Enhance native audio controls without a library; no autoplay or preloading.
document.querySelectorAll('.music-corner').forEach((corner) => {
  const audio = corner.querySelector('audio');
  const player = corner.querySelector('.music-player');
  if (!audio || !player) return;

  const play = player.querySelector('.player-play');
  const mute = player.querySelector('.player-mute');
  const seek = player.querySelector('.player-seek');
  const volume = player.querySelector('.player-volume');
  const current = player.querySelector('.player-current');
  const duration = player.querySelector('.player-duration');
  const status = corner.querySelector('.player-status');
  const format = (seconds) => {
    if (!Number.isFinite(seconds)) return '—:—';
    const total = Math.max(0, Math.floor(seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  };
  const message = (text = '') => {
    status.textContent = text;
    status.hidden = !text;
  };
  const fill = (input, percent) => input.style.setProperty('--range-fill', `${percent}%`);
  const updateTime = () => {
    const ready = Number.isFinite(audio.duration) && audio.duration > 0;
    const position = ready ? Math.min(1000, audio.currentTime / audio.duration * 1000) : 0;
    current.textContent = format(audio.currentTime);
    duration.textContent = ready ? format(audio.duration) : '—:—';
    seek.disabled = !ready;
    seek.value = position;
    seek.setAttribute('aria-valuetext', ready ? `${format(audio.currentTime)} / ${format(audio.duration)}` : '尚未加载');
    fill(seek, position / 10);
  };
  const updatePlayback = () => {
    const playing = !audio.paused && !audio.ended;
    corner.querySelector('summary small').textContent = playing ? '播放中' : '听一会儿';
    play.setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
    play.setAttribute('aria-pressed', String(playing));
    player.querySelector('.icon-play').hidden = playing;
    player.querySelector('.icon-pause').hidden = !playing;
  };
  const updateVolume = () => {
    const silent = audio.muted || audio.volume === 0;
    const level = silent ? 0 : Math.round(audio.volume * 100);
    volume.value = level;
    volume.setAttribute('aria-valuetext', `${level}%`);
    fill(volume, level);
    mute.setAttribute('aria-label', silent ? '取消静音' : '静音');
    mute.setAttribute('aria-pressed', String(silent));
    player.querySelector('.icon-volume').hidden = silent;
    player.querySelector('.icon-muted').hidden = !silent;
  };

  play.addEventListener('click', async () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    message('');
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') message('暂时无法播放，请稍后重试。');
    }
  });
  seek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Number(seek.value) / 1000 * audio.duration;
      updateTime();
    }
  });
  mute.addEventListener('click', () => {
    if (audio.volume === 0) {
      audio.volume = 0.5;
      audio.muted = false;
    } else {
      audio.muted = !audio.muted;
    }
  });
  volume.addEventListener('input', () => {
    audio.muted = false;
    audio.volume = Number(volume.value) / 100;
  });
  ['loadedmetadata', 'durationchange', 'timeupdate', 'ended', 'emptied'].forEach((event) => audio.addEventListener(event, updateTime));
  ['play', 'pause', 'ended'].forEach((event) => audio.addEventListener(event, updatePlayback));
  audio.addEventListener('volumechange', updateVolume);
  audio.addEventListener('waiting', () => message('正在缓冲…'));
  audio.addEventListener('playing', () => message(''));
  audio.addEventListener('pause', () => message(''));
  audio.addEventListener('error', () => message('暂时无法播放，请稍后重试。'));

  audio.volume = 0.5;
  updateTime();
  updatePlayback();
  updateVolume();
  // Keep working native controls if JavaScript is unavailable or setup fails.
  audio.hidden = true;
  audio.controls = false;
  player.hidden = false;
});
