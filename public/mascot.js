/**
 * Custom geometric Chubby Bear SVG mascot with Cozy Chai & Sunset moods.
 * Moods: 'wave' | 'chai' | 'chill' | 'happy' | 'heartEyes' | 'plead' | 'cry' | 'dance'
 */
window.BearMascot = (function () {
  const MASCOT_HTML = `
    <svg class="bear-svg" viewBox="0 0 180 164" data-mood="wave" aria-hidden="true">
      <!-- Ground shadow -->
      <ellipse cx="90" cy="152" rx="46" ry="8" fill="rgba(54, 32, 27, 0.09)" />

      <g class="bear-body-group">
        <!-- Ears -->
        <g id="bear-ears">
          <circle cx="46" cy="40" r="18" fill="#B67C56" />
          <circle cx="46" cy="41" r="10" fill="#F8C2AE" />
          <circle cx="134" cy="40" r="18" fill="#B67C56" />
          <circle cx="134" cy="41" r="10" fill="#F8C2AE" />
        </g>

        <!-- Chubby body -->
        <ellipse cx="90" cy="120" rx="44" ry="34" fill="#C98D63" />
        <ellipse cx="90" cy="124" rx="27" ry="22" fill="#FCE9D8" />

        <!-- Head -->
        <ellipse cx="90" cy="72" rx="54" ry="44" fill="#C98D63" />

        <!-- Cheeks -->
        <ellipse id="bear-cheek-l" cx="54" cy="82" rx="10" ry="6" fill="#F59AA0" opacity="0.68" />
        <ellipse id="bear-cheek-r" cx="126" cy="82" rx="10" ry="6" fill="#F59AA0" opacity="0.68" />

        <!-- Snout -->
        <ellipse cx="90" cy="83" rx="21" ry="15" fill="#FCE9D8" />
        <ellipse cx="90" cy="77" rx="7" ry="5" fill="#36201B" />

        <!-- Eyes & Brows (updated dynamically) -->
        <g id="bear-face-eyes">
          <circle cx="66" cy="68" r="5.5" fill="#36201B" />
          <circle cx="64.5" cy="66.2" r="2" fill="#FFFFFF" />
          <circle cx="114" cy="68" r="5.5" fill="#36201B" />
          <circle cx="112.5" cy="66.2" r="2" fill="#FFFFFF" />
        </g>
        <g id="bear-brows"></g>

        <!-- Mouth -->
        <path
          id="bear-mouth"
          d="M82 88 Q86 93 90 88 Q94 93 98 88"
          fill="none"
          stroke="#36201B"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Tears (shown on 'cry') -->
        <g class="bear-tear">
          <path d="M58 76 C55 82 61 85 61 80 Z" fill="#8CD2F4" />
          <path d="M122 76 C119 82 125 85 125 80 Z" fill="#8CD2F4" />
        </g>

        <!-- Paws -->
        <ellipse cx="54" cy="118" rx="14" ry="11" transform="rotate(-18 54 118)" fill="#B67C56" />

        <!-- Warm Chai Kulhad Cup (shown on 'chai') -->
        <g class="bear-chai-cup" aria-hidden="true">
          <path class="chai-steam chai-steam-1" d="M142 96 Q139 89 143 83" fill="none" stroke="#D9822B" stroke-width="2" stroke-linecap="round" />
          <path class="chai-steam chai-steam-2" d="M151 95 Q154 88 150 82" fill="none" stroke="#D9822B" stroke-width="2" stroke-linecap="round" />
          <!-- Kulhad body -->
          <path d="M132 105 L160 105 L155 129 Q146 133 137 129 Z" fill="#D4743B" stroke="#36201B" stroke-width="2" stroke-linejoin="round" />
          <!-- Chai rim & brew -->
          <ellipse cx="146" cy="105" rx="14" ry="4" fill="#F2B880" stroke="#36201B" stroke-width="2" />
          <ellipse cx="146" cy="105.5" rx="10.8" ry="2.3" fill="#A95C2B" />
          <!-- Cute little heart on cup -->
          <path d="M146 122c-2.2-1.8-4.8-4.2-4.8-6.6a2.6 2.6 0 0 1 4.8-1.4 2.6 2.6 0 0 1 4.8 1.4c0 2.4-2.6 4.8-4.8 6.6z" fill="#FFF6EE" />
        </g>

        <g class="bear-paw-wave">
          <ellipse cx="126" cy="112" rx="14" ry="11" transform="rotate(24 126 112)" fill="#B67C56" />
        </g>
      </g>

      <!-- Twinkle star accent (clear of the left ear) -->
      <g class="bear-sparkle-pop">
        <path
          d="M27 17 L29.5 23 L35.5 25.5 L29.5 28 L27 34 L24.5 28 L18.5 25.5 L24.5 23 Z"
          fill="#D9822B"
        />
      </g>

      <!-- Floating heart accent (clear of the right ear) -->
      <g class="bear-heart-pop">
        <path
          d="M153 33c-4.4-3.8-9.6-8.4-9.6-13.2a5.2 5.2 0 0 1 9.6-2.8 5.2 5.2 0 0 1 9.6 2.8c0 4.8-5.2 9.4-9.6 13.2z"
          fill="#B8383B"
        />
      </g>
    </svg>
  `;

  function mount(container) {
    container.innerHTML = MASCOT_HTML;
    return container.querySelector('.bear-svg');
  }

  function setMood(svg, mood) {
    if (!svg) return;
    svg.setAttribute('data-mood', mood);

    const eyes = svg.querySelector('#bear-face-eyes');
    const brows = svg.querySelector('#bear-brows');
    const mouth = svg.querySelector('#bear-mouth');
    const cheekL = svg.querySelector('#bear-cheek-l');
    const cheekR = svg.querySelector('#bear-cheek-r');

    if (mood === 'chill') {
      eyes.innerHTML = `
        <path d="M59 68 Q66 72 73 68" fill="none" stroke="#36201B" stroke-width="2.8" stroke-linecap="round" />
        <path d="M107 68 Q114 72 121 68" fill="none" stroke="#36201B" stroke-width="2.8" stroke-linecap="round" />
      `;
      brows.innerHTML = `
        <path d="M58 59 Q66 57 73 59" fill="none" stroke="#36201B" stroke-width="2.2" stroke-linecap="round" />
        <path d="M107 59 Q114 57 122 59" fill="none" stroke="#36201B" stroke-width="2.2" stroke-linecap="round" />
      `;
      mouth.setAttribute('d', 'M84 89 Q90 92 96 89');
      cheekL.setAttribute('opacity', '0.55');
      cheekR.setAttribute('opacity', '0.55');
    } else if (mood === 'plead' || mood === 'cry') {
      const sparkle = mood === 'cry' ? 2.6 : 2.2;
      eyes.innerHTML = `
        <circle cx="66" cy="68" r="6.2" fill="#36201B" />
        <circle cx="64" cy="65.8" r="${sparkle}" fill="#FFFFFF" />
        <circle cx="68.5" cy="70.5" r="1.2" fill="#FFFFFF" />
        <circle cx="114" cy="68" r="6.2" fill="#36201B" />
        <circle cx="112" cy="65.8" r="${sparkle}" fill="#FFFFFF" />
        <circle cx="116.5" cy="70.5" r="1.2" fill="#FFFFFF" />
      `;
      brows.innerHTML = `
        <path d="M56 61 Q64 56 72 58" fill="none" stroke="#36201B" stroke-width="2.4" stroke-linecap="round" />
        <path d="M124 61 Q116 56 108 58" fill="none" stroke="#36201B" stroke-width="2.4" stroke-linecap="round" />
      `;
      mouth.setAttribute(
        'd',
        mood === 'cry' ? 'M81 92 Q90 85 99 92' : 'M83 90 Q90 87 97 90'
      );
      cheekL.setAttribute('opacity', '0.82');
      cheekR.setAttribute('opacity', '0.82');
    } else if (mood === 'heartEyes') {
      eyes.innerHTML = `
        <path d="M66 74c-4.4-3.7-9.6-8.4-9.6-13.2a5.2 5.2 0 0 1 9.6-2.8 5.2 5.2 0 0 1 9.6 2.8c0 4.8-5.2 9.5-9.6 13.2z" fill="#B8383B" />
        <path d="M114 74c-4.4-3.7-9.6-8.4-9.6-13.2a5.2 5.2 0 0 1 9.6-2.8 5.2 5.2 0 0 1 9.6 2.8c0 4.8-5.2 9.5-9.6 13.2z" fill="#B8383B" />
      `;
      brows.innerHTML = '';
      mouth.setAttribute('d', 'M80 86 Q85 93 90 88 Q95 93 100 86');
      cheekL.setAttribute('opacity', '0.9');
      cheekR.setAttribute('opacity', '0.9');
    } else if (mood === 'happy' || mood === 'dance') {
      eyes.innerHTML = `
        <path d="M59 69 Q66 61 73 69" fill="none" stroke="#36201B" stroke-width="3" stroke-linecap="round" />
        <path d="M107 69 Q114 61 121 69" fill="none" stroke="#36201B" stroke-width="3" stroke-linecap="round" />
      `;
      brows.innerHTML = '';
      mouth.setAttribute('d', 'M80 86 Q85 93 90 88 Q95 93 100 86');
      cheekL.setAttribute('opacity', '0.9');
      cheekR.setAttribute('opacity', '0.9');
    } else if (mood === 'chai') {
      eyes.innerHTML = `
        <path d="M59 68 Q66 61 73 68" fill="none" stroke="#36201B" stroke-width="2.9" stroke-linecap="round" />
        <path d="M107 68 Q114 61 121 68" fill="none" stroke="#36201B" stroke-width="2.9" stroke-linecap="round" />
      `;
      brows.innerHTML = '';
      mouth.setAttribute('d', 'M83 87 Q90 93 97 87');
      cheekL.setAttribute('opacity', '0.84');
      cheekR.setAttribute('opacity', '0.84');
    } else {
      // 'wave' default
      eyes.innerHTML = `
        <circle cx="66" cy="68" r="5.5" fill="#36201B" />
        <circle cx="64.5" cy="66.2" r="2" fill="#FFFFFF" />
        <circle cx="114" cy="68" r="5.5" fill="#36201B" />
        <circle cx="112.5" cy="66.2" r="2" fill="#FFFFFF" />
      `;
      brows.innerHTML = '';
      mouth.setAttribute('d', 'M82 88 Q86 93 90 88 Q94 93 98 88');
      cheekL.setAttribute('opacity', '0.72');
      cheekR.setAttribute('opacity', '0.72');
    }
  }

  return { mount, setMood };
})();
