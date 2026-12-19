/* Original, dependency-free vertical volume wheel. */
(() => {
  const clamp = (v, max = 100) => Math.min(max, Math.max(0, v));
  class ThumbwheelCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._value = 0;
      this._phase = 0;
      this._generation = 0;
      this.shadowRoot.innerHTML = `
        <style>
          :host{display:block;color:var(--primary-text-color,#e8ebee);font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif)}
          ha-card{display:flex;align-items:center;flex-direction:column;box-sizing:border-box;padding:24px 20px 18px;background:var(--ha-card-background,var(--card-background-color,#20242a));border-radius:var(--ha-card-border-radius,20px);border:1px solid var(--ha-card-border-color,rgba(150,160,170,.15))}
          .name{font-size:13px;font-weight:500;letter-spacing:.04em;margin-bottom:20px;color:var(--secondary-text-color,#a8afb7)}
          .wheel{width:var(--wheel-width,40px);height:var(--wheel-height,176px);padding:7px;box-sizing:content-box;border-radius:20px;background:linear-gradient(110deg,#090b0d,#30343a 45%,#08090b);box-shadow:0 1px 0 #ffffff20,inset 0 2px 6px #000b;cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none;outline:none;position:relative}
          .wheel:focus-visible{outline:2px solid var(--primary-color,#6cafff);outline-offset:5px}
          .wheel:active{cursor:grabbing}.wheel[aria-disabled=true]{opacity:.4;cursor:not-allowed}
          svg{display:block;width:var(--wheel-width,40px);height:var(--wheel-height,176px);border-radius:13px;overflow:hidden;pointer-events:none}
          .marker{position:absolute;right:-11px;top:calc(50% - 2px);width:5px;height:4px;border-radius:2px;background:var(--primary-color,#89b8de);opacity:.7}
          .readout{margin-top:19px;font-size:30px;font-weight:500;letter-spacing:-.05em;font-variant-numeric:tabular-nums;line-height:1.2}.unit{font-size:14px;letter-spacing:0;margin-left:5px;color:var(--secondary-text-color,#a8afb7)}
          .status{font-size:12px;line-height:1.4;text-align:center;color:var(--secondary-text-color,#a8afb7);margin-top:8px;max-width:230px}.status:empty{display:none}
          ha-card{position:relative}
          .activity{pointer-events:none;color:var(--primary-color,#7be2c0)}
          .activity-dot,.activity-meter,.activity-eq{display:none;position:absolute}
          :host([data-activity-style=dot]) .activity-dot{display:block;top:10px;right:10px;width:7px;height:7px;border-radius:50%;background:currentColor;opacity:var(--audio-active,0);box-shadow:0 0 8px currentColor}
          :host([data-activity-style=meter]) .activity-meter{display:block;right:-11px;top:7px;bottom:7px;width:4px;background:#ffffff12;border-radius:4px;overflow:hidden}
          .activity-meter i{position:absolute;bottom:0;width:100%;height:calc(var(--signal,0)*100%);background:currentColor;transition:height 80ms linear}
          :host([data-activity-style=meter]) .marker{display:none}
          :host([data-activity-style=ridges][data-audio=active]) .ridges rect:nth-child(even){fill:var(--primary-color,#7be2c0);opacity:calc(.2 + var(--signal,0)*.65)}
          :host([data-activity-style=equalizer]) .activity-eq{display:flex;bottom:4px;left:50%;transform:translateX(-50%);height:10px;gap:3px;align-items:end;opacity:var(--audio-active,0)}
          .activity-eq i{width:3px;height:calc(3px + var(--signal,0)*7px);background:currentColor;border-radius:2px;animation:audio-bars 650ms infinite alternate ease-in-out;transform-origin:bottom}
          .activity-eq i:nth-child(2){animation-delay:-330ms}.activity-eq i:nth-child(3){animation-delay:-170ms}.activity-eq i:nth-child(4){animation-delay:-480ms}
          :host(:not([data-audio=active])) .activity-eq i{animation-play-state:paused}
          @keyframes audio-bars{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
          @media(prefers-reduced-motion:reduce){.activity-eq i{animation:none}.activity-meter i{transition:none}}
        </style>
        <ha-card>
          <div class="name"></div><span class="activity activity-dot" aria-hidden="true"></span>
          <div class="wheel" role="slider" tabindex="0" aria-label="Volume" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-disabled="true">
            <svg viewBox="0 0 88 176" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="body" x2="0" y2="1"><stop stop-color="#0c0e10"/><stop offset=".2" stop-color="#41464d"/><stop offset=".48" stop-color="#727983"/><stop offset=".7" stop-color="#3b4047"/><stop offset="1" stop-color="#080a0c"/></linearGradient>
                <linearGradient id="edge"><stop stop-color="#030405" stop-opacity=".85"/><stop offset=".13" stop-color="#fff" stop-opacity=".08"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></linearGradient>
                <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".9"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>
              </defs>
              <rect width="88" height="176" fill="url(#body)"/>
              <g class="ridges"></g>
              <rect width="88" height="176" fill="url(#edge)"/>
              <rect width="88" height="176" fill="url(#shade)"/>
              <rect x=".5" y=".5" width="87" height="175" rx="13" fill="none" stroke="#ffffff18"/>
            </svg><span class="marker"></span><span class="activity activity-meter" aria-hidden="true"><i></i></span>
          </div>
          <div class="readout"><span class="number">—</span><span class="unit">%</span></div>
          <span class="activity activity-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <div class="status" role="status" aria-live="polite"></div>
        </ha-card>`;
      this._wheel = this.shadowRoot.querySelector('.wheel');
      this._wheel.addEventListener('keydown', e => {
        if (!this._available || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        this._adjust(['ArrowUp','ArrowRight'].includes(e.key) ? 1 : -1);
      });
      this._wheel.addEventListener('wheel', e => {
        if (!this._available || !e.deltaY || e.ctrlKey) return;
        e.preventDefault(); e.stopPropagation();
        this._adjust(e.deltaY < 0 ? 1 : -1);
      }, { passive: false });
      this._wheel.addEventListener('pointerdown', e => {
        if (!this._available || this._drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
        this._wheel.setPointerCapture(e.pointerId);
        this._wheel.focus({preventScroll:true});
        this._drag = {id:e.pointerId,y:e.clientY,remainder:0};
      });
      this._wheel.addEventListener('pointermove', e => {
        if (!this._drag || this._drag.id !== e.pointerId || !this._available) return;
        const drag = this._drag;
        const delta = drag.y - e.clientY;
        drag.y = e.clientY;
        drag.remainder += delta;
        const steps = Math.trunc(drag.remainder / this._config.pixels_per_percent);
        if (steps) { drag.remainder -= steps * this._config.pixels_per_percent; this._adjust(steps); }
        if ((this._value === 0 && drag.remainder < 0) || (this._value >= this._config.max_volume && drag.remainder > 0)) drag.remainder = 0;
        this._phase -= delta / (87 * this._config.height / 176);
        this._drawRidges();
      });
      for (const name of ['pointerup','pointercancel','lostpointercapture']) this._wheel.addEventListener(name, e => {
        if (this._drag?.id !== e.pointerId) return;
        this._drag = null;
        if (this._wheel.hasPointerCapture(e.pointerId)) this._wheel.releasePointerCapture(e.pointerId);
      });
      this._drawRidges();
    }
    setConfig(config) {
      if (!config || typeof config.entity !== 'string' || !/^(media_player|number|input_number)\.[\w]+$/.test(config.entity)) throw Error('Choose a media_player, number or input_number entity.');
      const pixels = config.pixels_per_percent ?? 20;
      const max = config.max_volume ?? 100;
      const width = config.width ?? 40;
      const height = config.height ?? 176;
      const ridges = config.ridges ?? 11;
      if (!Number.isFinite(width) || width < 24 || width > 200) throw Error('width must be between 24 and 200 pixels.');
      if (!Number.isFinite(height) || height < 80 || height > 600) throw Error('height must be between 80 and 600 pixels.');
      if (!Number.isInteger(ridges) || ridges < 4 || ridges > 40) throw Error('ridges must be an integer from 4 to 40.');
      if (!Number.isFinite(pixels) || pixels < 1 || pixels > 200) throw Error('pixels_per_percent must be between 1 and 200.');
      if (!Number.isInteger(max) || max < 1 || max > 100) throw Error('max_volume must be an integer from 1 to 100.');
      this._reset();
      const activityStyle = config.activity_style ?? 'none';
      if (!['none','dot','meter','ridges','equalizer'].includes(activityStyle)) throw Error('Invalid activity_style.');
      if (config.activity_entity != null && (typeof config.activity_entity !== 'string' || !/^\w+\.\w+$/.test(config.activity_entity))) throw Error('Invalid activity_entity.');
      if (config.activity_attribute != null && (typeof config.activity_attribute !== 'string' || !config.activity_attribute.trim())) throw Error('Invalid activity_attribute.');
      const activityMax = config.activity_max ?? 100;
      if (!Number.isFinite(activityMax) || activityMax <= 0) throw Error('activity_max must be positive.');
      this._config = {...config, pixels_per_percent:pixels, max_volume:max, width, height, ridges, activity_style:activityStyle, activity_max:activityMax};
      this.setAttribute('data-activity-style', activityStyle);
      this._updateActivity();
      this._domain = config.entity.split('.')[0];
      this.style.setProperty('--wheel-width', `${width}px`);
      this.style.setProperty('--wheel-height', `${height}px`);
      this._drawRidges();
      this._wheel.setAttribute('aria-valuemax', max);
      if (this._hass) this.hass = this._hass;
    }
    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      const entity = hass.states?.[this._config.entity];
      const numeric = this._domain !== 'media_player';
      const volume = numeric ? (entity?.state?.trim() ? Number(entity.state) : NaN) : entity?.attributes?.volume_level;
      const features = entity?.attributes?.supported_features;
      this._min = numeric ? Math.max(0, entity?.attributes?.min ?? 0) : 0;
      this._max = numeric ? Math.min(this._config.max_volume, entity?.attributes?.max ?? 100) : this._config.max_volume;
      this._available = !!entity && !['unavailable','unknown'].includes(entity.state) && typeof volume === 'number' && Number.isFinite(volume) && this._min <= this._max && (numeric || features === undefined || (features & 4) !== 0);
      this._wheel.setAttribute('aria-valuemin', this._min);
      this._wheel.setAttribute('aria-valuemax', this._max);
      this.shadowRoot.querySelector('.name').textContent = this._config.name ?? entity?.attributes?.friendly_name ?? 'Volume';
      if (!this._available) {
        this._reset();
        this._error = 'Volume unavailable';
      } else {
        this._reported = clamp(Math.round(numeric ? volume : volume * 100));
        if (this._error === 'Volume unavailable') this._error = '';
        if (this._target === this._reported && !this._busy && this._pending == null) this._target = null;
        if (!this._drag && this._pending == null && !this._busy && this._target == null) this._value = this._reported;
      }
      this._render();
    }
    _updateActivity() {
      const c = this._config;
      if (!c) return;
      const source = this._hass?.states?.[c.activity_entity];
      let level = 0, known = false;
      if (source && !['unknown','unavailable'].includes(source.state)) {
        const raw = c.activity_attribute ? source.attributes?.[c.activity_attribute] : source.state;
        if (raw === true || raw === 'on' || raw === 'playing') { level = 1; known = true; }
        else if (raw === false || ['off','idle','paused','standby'].includes(raw)) { known = true; }
        else if ((typeof raw === 'number' || typeof raw === 'string' && raw.trim() !== '') && Number.isFinite(Number(raw)) && Number(raw) >= 0) {
          level = Math.min(1, Number(raw) / c.activity_max); known = true;
        }
      }
      this.style.setProperty('--signal', String(level));
      this.style.setProperty('--audio-active', level > 0 ? '1' : '0');
      this.setAttribute('data-audio', known ? (level > 0 ? 'active' : 'inactive') : 'unavailable');
      this.shadowRoot.querySelector('ha-card').title = c.activity_style === 'none' ? '' : known ? (level > 0 ? 'Audio active' : 'Audio inactive') : 'Audio signal unavailable';
    }
    getCardSize() { return Math.ceil(((this._config?.height ?? 176) + 120) / 50); }
    getGridOptions() { const rows = Math.ceil(((this._config?.height ?? 176) + 120) / 56); return {columns:6,rows,min_columns:3,min_rows:rows}; }
    static getStubConfig(hass) { return {entity:Object.keys(hass.states).find(x => x.startsWith('media_player.')),pixels_per_percent:20}; }
    connectedCallback() { if (this._hass) this.hass = this._hass; }
    disconnectedCallback() { this._reset(); }
    _reset() {
      this._generation++;
      clearTimeout(this._timer); clearTimeout(this._settle);
      this._timer = null; this._settle = null;
      if (this._drag && this._wheel.hasPointerCapture(this._drag.id)) this._wheel.releasePointerCapture(this._drag.id);
      this._drag = null; this._pending = null; this._target = null; this._error = '';
    }
    _adjust(delta) {
      if (!this._available || !this.isConnected) return;
      const next = Math.max(this._min, clamp(this._value + delta, delta < 0 ? Math.max(this._value, this._max) : this._max));
      // If the device is already above our ceiling, an up gesture must not lower it.
      if (delta > 0 && next < this._value) return;
      if (next === this._value) return;
      this._value = next; this._target = next; this._pending = next; this._error = '';
      if (!this._drag) this._phase -= delta * .11;
      clearTimeout(this._settle);
      if (!this._busy && !this._timer) this._timer = setTimeout(() => {this._timer = null; this._flush();}, 120);
      this._render(); this._drawRidges();
    }
    async _flush() {
      if (this._busy || this._pending == null || !this._available || !this.isConnected) return;
      const generation = this._generation;
      const requested = this._pending;
      this._pending = null; this._busy = true;
      try {
        if (this._domain === 'media_player') await this._hass.callService('media_player','volume_set',{entity_id:this._config.entity,volume_level:requested / 100});
        else await this._hass.callService(this._domain,'set_value',{entity_id:this._config.entity,value:requested});
      } catch {
        if (generation !== this._generation) return;
        this._pending = null; this._target = null; this._value = this._reported;
        this._error = 'Unable to set volume.';
      } finally {
        // A reset cannot cancel an already dispatched HA request. Keep its lock
        // until completion, even if this card has since reconnected/reconfigured.
        this._busy = false;
        if (generation === this._generation) {
          if (this._pending != null) this._timer = setTimeout(() => {this._timer=null;this._flush();},120);
          else this._settle = setTimeout(() => {this._target=null;if(!this._drag) this._value=this._reported;this._render();},1500);
          this._render();
        } else if (this._pending != null && this.isConnected && this._available) {
          this._timer = setTimeout(() => {this._timer=null;this._flush();},120);
        }
      }
    }
    _render() {
      this._updateActivity();
      this._wheel.setAttribute('aria-disabled', String(!this._available));
      this._wheel.tabIndex = this._available ? 0 : -1;
      this._wheel.setAttribute('aria-valuenow', this._value);
      this._wheel.setAttribute('aria-valuetext', this._available ? `${this._value} %` : 'Unavailable');
      this.shadowRoot.querySelector('.number').textContent = this._available ? this._value : '—';
      this.shadowRoot.querySelector('.status').textContent = this._error || '';
    }
    _drawRidges() {
      const ridgeCount = this._config?.ridges ?? 11;
      const pitch = Math.PI / ridgeCount;
      const offset = ((this._phase % pitch) + pitch) % pitch;
      let markup = '';
      for (let i=-ridgeCount; i<=ridgeCount; i++) {
        const angle=i*pitch+offset;
        if (angle<=-Math.PI/2 || angle>=Math.PI/2) continue;
        const y=88+Math.sin(angle)*87;
        const thickness=Math.max(.35,Math.cos(angle)*2.1);
        markup+=`<rect x="3" y="${y}" width="82" height="${thickness}" rx=".5" fill="#080a0d" opacity=".8"/><rect x="4" y="${y+thickness}" width="80" height="${Math.max(.25,thickness*.46)}" fill="#d3d9e2" opacity=".36"/>`;
      }
      this.shadowRoot.querySelector('.ridges').innerHTML=markup;
    }
  }
  if (!customElements.get('thumbwheel-card')) customElements.define('thumbwheel-card',ThumbwheelCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(c=>c.type==='thumbwheel-card')) window.customCards.push({type:'thumbwheel-card',name:'Thumbwheel volume',description:'Precise vertical volume wheel, 1% per step.',preview:true});
})();
