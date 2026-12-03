import { CommentaryPacket, PowerupType, Team, WeatherType } from '../types';

type Priority = 1 | 2 | 3;

const POWERUP_TR: Record<PowerupType, string> = {
  hawk: 'Şahin Vuruşu',
  fire: 'Alevli Şut',
  speed: 'Hızlı Koşu',
  magnet: 'Mıknatıs',
  giant: 'Dev Oyuncu'
};

const WEATHER_TR: Record<WeatherType, string> = {
  clear: 'Hava açtı, zemin tamamen normale döndü.',
  rain: 'Yağmur başladı! Saha ağırlaşıyor, pas kontrolü çok önemli olacak.',
  snow: 'Kar yağışı sahayı beyaza bürüdü! Oyuncular zeminde kayabilir.',
  sunny: 'Güneş yüzünü gösterdi! Tempoyla birlikte şutlar daha da sertleşecek.',
  night: 'Stadyum projektörleri yandı, gece atmosferinde harika bir mücadele!'
};

function teamLabel(tm?: Team): string {
  return tm === 'blue' ? 'Mavi Takım' : 'Kırmızı Takım';
}

export function buildCommentaryLine(
  pkt: CommentaryPacket,
  lastVariantMap: Map<string, number>,
  scoreRed = 0,
  scoreBlue = 0
): { text: string; priority: Priority; rate: number; pitch: number } {
  const pick = (key: string, variants: string[]): string => {
    let idx = Math.floor(Math.random() * variants.length);
    if (variants.length > 1 && lastVariantMap.get(key) === idx) {
      idx = (idx + 1) % variants.length;
    }
    lastVariantMap.set(key, idx);
    return variants[idx];
  };

  const p = pkt.p || 'Oyuncu';
  const a = pkt.a || '';
  const team = teamLabel(pkt.tm);

  switch (pkt.k) {
    case 'start':
      return {
        text: pick('start', [
          'Hakem ilk düdüğü çaldı ve dev mücadele başladı!',
          'Santra yapıldı, iki takıma da başarılar diliyoruz!',
          'Top oyunda! Nefes kesen bir karşılaşma bizleri bekliyor.'
        ]),
        priority: 2,
        rate: 1.06,
        pitch: 1.04
      };

    case 'own_goal':
      return {
        text: pick('own_goal', [
          `TALİHSİZ AN! ${p} topu kendi ağlarına gönderdi! (${scoreRed}-${scoreBlue})`,
          `İnanılmaz bir şanssızlık! ${p}'ın ters dokunuşunda top ağlarda!`,
          `Eyvah eyvah! ${p} kendi kalesine gol attı, skor ${scoreRed}-${scoreBlue}!`
        ]),
        priority: 3,
        rate: 1.12,
        pitch: 1.02
      };

    case 'goal': {
      if (pkt.s === 'hawk' || pkt.s === 'fire') {
        return {
          text: pick('goal_pwr', [
            `ROKET GİBİ FÜZE! ${p} adeta kaleyi deldi! GOOOOL!`,
            `ALEV ALDI SAHA! ${p}'dan muhteşem süper şut golü! (${scoreRed}-${scoreBlue})`,
            `KALECİ TOPU SADECE İZLEDİ! ${p}'dan durdurulamaz gol!`
          ]),
          priority: 3,
          rate: 1.15,
          pitch: 1.14
        };
      }
      if (a) {
        return {
          text: pick('goal_ast', [
            `${a} adrese teslim bıraktı, ${p} affetmedi! GOOOOL!`,
            `HARİKA ORGANİZASYON! ${a}'ın pasında ${p} topu ağlara yolladı! (${scoreRed}-${scoreBlue})`,
            `Müthiş verkaç! ${a} hazırladı, ${p} bitirdi: GOOOOL!`
          ]),
          priority: 3,
          rate: 1.14,
          pitch: 1.12
        };
      }
      if (scoreRed === scoreBlue && scoreRed > 0) {
        return {
          text: pick('goal_eq', [
            `EŞİTLİK GELDİ! ${p} ağları sarstı, skor şimdi ${scoreRed}-${scoreBlue}!`,
            `PES ETMEDİLER! ${p} beraberlik golünü attı, maç yeniden başlıyor!`
          ]),
          priority: 3,
          rate: 1.14,
          pitch: 1.1
        };
      }
      return {
        text: pick('goal', [
          `GOOOOL! ${p} köşeyi harika gördü ve topu ağlara gönderdi!`,
          `VE GOOOOL! ${p} sahneye çıktı, ${team} öne geçiyor! (${scoreRed}-${scoreBlue})`,
          `İNANILMAZ BİTİRİCİLİK! ${p} şutunu çekti ve golünü attı!`
        ]),
        priority: 3,
        rate: 1.15,
        pitch: 1.12
      };
    }

    case 'save':
      return {
        text: pick('save', [
          `MUHTEŞEM KURTARIŞ! ${p} kalesinde devleşti, gole izin vermedi!`,
          `SON ANDA ${p}! İnanılmaz bir refleksle topu çıkardı!`,
          `KALESİNDE DUVAR ÖRDÜ! ${p} mutlak golü önledi!`
        ]),
        priority: 2,
        rate: 1.1,
        pitch: 1.08
      };

    case 'offside':
      return {
        text: pick('offside', [
          `YARDIMCI HAKEM BAYRAĞI KALDIRDI! ${p} ofsayt pozisyonunda yakalandı!`,
          `OFSAYT! ${p} savunma arkasına erken sarktı, karar ofsayt!`,
          `Milimetrik tespit, hakem düdüğü çaldı: ${p} için ofsayt bayrağı havada!`
        ]),
        priority: 3,
        rate: 1.12,
        pitch: 1.08
      };

    case 'near_miss':
      return {
        text: pick('near_miss', [
          'DİREKTEN DÖNDÜ! Az kalsın gol oluyordu, stadyum ayağa kalktı!',
          'ÇATALDA PATLADI! Top direkten geri döndü, inanılmaz an!',
          'SANTİMLERLE KAÇTI! Çok sert şut direkten oyuna döndü!'
        ]),
        priority: 2,
        rate: 1.1,
        pitch: 1.08
      };

    case 'pass_chain':
      return {
        text: pick('chain', [
          `${team} tiki-taka yapıyor! Üst üste nefis paslaşmalar!`,
          `Harika pas trafiği! ${team} oyunu çok akıllı kuruyor.`,
          `Tek pas, iki pas, üç pas! ${team} rakibi sahada koşturuyor!`
        ]),
        priority: 1,
        rate: 1.05,
        pitch: 1.03
      };

    case 'pass':
      return {
        text: pick('pass', [
          `${p}, ${a || 'arkadaşına'} oyunu güzel açtı.`,
          `${p}'dan şık bir pas denemesi ${a || 'boş alana'} doğru!`,
          `Zekice bir ara pas ${p}'dan!`
        ]),
        priority: 1,
        rate: 1.04,
        pitch: 1.02
      };

    case 'powerup': {
      const pwName = POWERUP_TR[(pkt.s as PowerupType) || 'speed'] || 'Süper Güç';
      return {
        text: pick('powerup', [
          `DİKKAT! ${p}, ${pwName} gücünü aldı!`,
          `${p} sahadaki ${pwName} avantajını kaptı, işler kızışıyor!`
        ]),
        priority: 2,
        rate: 1.08,
        pitch: 1.06
      };
    }

    case 'weather': {
      const wText = WEATHER_TR[(pkt.s as WeatherType) || 'clear'] || WEATHER_TR.clear;
      return { text: wText, priority: 1, rate: 1.02, pitch: 1.0 };
    }

    case 'end':
      if (scoreRed === scoreBlue) {
        return {
          text: `SON DÜDÜK ÇALDI! Müthiş mücadele ${scoreRed}-${scoreBlue} beraberlikle sona erdi!`,
          priority: 3,
          rate: 1.08,
          pitch: 1.05
        };
      }
      return {
        text: `MAÇ BİTTİ! ${scoreRed > scoreBlue ? 'Kırmızı Takım' : 'Mavi Takım'} ${scoreRed}-${scoreBlue} galibiyetle sahadan zaferle ayrılıyor!`,
        priority: 3,
        rate: 1.1,
        pitch: 1.08
      };
  }
}

export class TurkishCommentator {
  private enabled = true;
  private voiceEnabled = true;
  private volume = 0.7;
  private trVoice: SpeechSynthesisVoice | null = null;
  private voicesBound = false;
  private lastSpokenAt = new Map<string, number>();
  private lastVariantMap = new Map<string, number>();
  private currentPriority: Priority = 1;
  private onCaption: (text: string, kind: CommentaryPacket['k']) => void;
  private onSpeaking?: (speaking: boolean) => void;
  private speakSafetyTimer: number | null = null;

  constructor(
    onCaption: (text: string, kind: CommentaryPacket['k']) => void,
    onSpeaking?: (speaking: boolean) => void
  ) {
    this.onCaption = onCaption;
    this.onSpeaking = onSpeaking;
    this.bindVoices();
  }

  private bindVoices(): void {
    if (this.voicesBound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voicesBound = true;
    const refresh = () => {
      try {
        const voices = window.speechSynthesis.getVoices() || [];
        const trVoices = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('tr'));
        this.trVoice =
          trVoices.find((v) => /google|emel|ahmet|yelda|natural/i.test(v.name)) ||
          trVoices[0] ||
          null;
      } catch {
        this.trVoice = null;
      }
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
    } catch {
      // Safari / older fallback
    }
  }

  setConfig(enabled: boolean, voiceEnabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.voiceEnabled = voiceEnabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (!this.enabled || !this.voiceEnabled) {
      this.stopSpeech();
    }
  }

  stopSpeech(): void {
    if (this.speakSafetyTimer !== null) {
      clearTimeout(this.speakSafetyTimer);
      this.speakSafetyTimer = null;
    }
    this.onSpeaking?.(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation error
      }
    }
  }

  trigger(pkt: CommentaryPacket, scoreRed = 0, scoreBlue = 0): void {
    if (!this.enabled) return;

    const now = performance.now();
    const { text, priority, rate, pitch } = buildCommentaryLine(pkt, this.lastVariantMap, scoreRed, scoreBlue);

    // Rate-limit low/mid frequency commentary lines so the broadcast sounds natural
    const lastKindTime = this.lastSpokenAt.get(pkt.k) ?? 0;
    const cooldownMs =
      priority === 3 ? 350 :
      pkt.k === 'save' || pkt.k === 'near_miss' ? 2800 :
      pkt.k === 'powerup' ? 3200 :
      pkt.k === 'pass' ? 5200 :
      pkt.k === 'pass_chain' ? 5800 :
      4500;
    if (now - lastKindTime < cooldownMs) return;

    this.lastSpokenAt.set(pkt.k, now);
    this.onCaption(text, pkt.k);

    if (!this.voiceEnabled || this.volume <= 0) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      const synth = window.speechSynthesis;
      if (synth.speaking) {
        if (priority >= 3) {
          synth.cancel();
        } else if (priority <= this.currentPriority) {
          return;
        }
      }
      this.currentPriority = priority;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      if (this.trVoice) utter.voice = this.trVoice;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = Math.max(0.15, Math.min(1, this.volume));
      const finishSpeak = () => {
        if (this.speakSafetyTimer !== null) {
          clearTimeout(this.speakSafetyTimer);
          this.speakSafetyTimer = null;
        }
        this.currentPriority = 1;
        this.onSpeaking?.(false);
      };
      utter.onstart = () => {
        this.onSpeaking?.(true);
        if (this.speakSafetyTimer !== null) clearTimeout(this.speakSafetyTimer);
        this.speakSafetyTimer = window.setTimeout(finishSpeak, 4800);
      };
      utter.onend = finishSpeak;
      utter.onerror = finishSpeak;
      this.onSpeaking?.(true);
      if (this.speakSafetyTimer !== null) clearTimeout(this.speakSafetyTimer);
      this.speakSafetyTimer = window.setTimeout(finishSpeak, 4800);
      synth.speak(utter);
    } catch {
      // Ignore Web Speech API restrictions prior to gesture
    }
  }
}
