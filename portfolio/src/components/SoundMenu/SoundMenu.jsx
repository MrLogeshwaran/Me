export default function SoundMenu() {
  return (
    <div className="sound">
      <button className="sound-btn" id="sound-btn" type="button" popoverTarget="sound-menu" aria-label="Sound settings">
        <span className="sound-ico sound-note" aria-hidden="true"><svg viewBox="0 0 24 24">
            <mask id="sound-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" /><path className="sound-cut" d="M3 3l18 18" pathLength="1" /></mask>
            <g mask="url(#sound-gap)"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></g>
            <path className="sound-x" d="M3 3l18 18" pathLength="1" />
          </svg></span>
        <span className="sound-ico sound-shut" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></span>
      </button>
      <div className="sound-menu" id="sound-menu" popover="" role="dialog" aria-labelledby="sound-title">
        <div className="sound-head">
          <span className="sound-eq" aria-hidden="true"><b><i></i><i></i><i></i><i></i></b></span>
          <div>
            <span className="label">Volume</span>
            <h2 className="sound-title" id="sound-title">Sound check</h2>
          </div>
          <button className="sound-mute" type="button" aria-pressed="false" aria-label="Mute"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" /><path className="sound-waves" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /><path className="sound-cross" d="M16 9.5l5 5M21 9.5l-5 5" /></svg></button>
        </div>
        <div className="sound-row" style={{ '--c': 'var(--pink)', '--i': '0' }}>
          <b className="sound-n" aria-hidden="true">A1</b><label htmlFor="vol-music">Music</label><span className="sound-val" aria-hidden="true"></span>
          <input type="range" id="vol-music" min="0" max="100" step="5" defaultValue="50" />
        </div>
        <div className="sound-row" style={{ '--c': 'var(--blue)', '--i': '1' }}>
          <b className="sound-n" aria-hidden="true">A2</b><label htmlFor="vol-sfx">Sound effects</label><span className="sound-val" aria-hidden="true"></span>
          <input type="range" id="vol-sfx" min="0" max="100" step="5" defaultValue="70" />
        </div>
        <div className="sound-song" style={{ '--i': '2' }}>
          <label className="label" htmlFor="song">Now playing</label>
          <select id="song" autoComplete="off" aria-describedby="song-credit">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="Sounds/main music/default-theme-song.mp3" style={{ '--c': 'var(--pink)' }} data-credit="">Default Theme Song</option>
            <option value="Sounds/main music/pixelated-game-music.mp3" style={{ '--c': 'var(--blue)' }} data-credit="" data-gain=".52">Press Start</option>
            <option value="Sounds/main music/disco.mp3" style={{ '--c': 'color-mix(in srgb, var(--pink), var(--blue))' }} data-credit="" data-gain=".54">Disco</option>
            <option value="Sounds/main music/indie-pop.mp3" style={{ '--c': 'var(--mint)' }} data-credit="" data-gain=".34">Indie Pop-up</option>
            <option value="Sounds/main music/beach.mp3" style={{ '--c': 'var(--yellow)' }} data-credit="" data-gain=".61">Out of Office</option>
          </select>
          <p className="sound-credit" id="song-credit"></p>
        </div>
      </div>
    </div>
  )
}
