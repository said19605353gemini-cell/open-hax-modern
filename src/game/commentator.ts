import { Lang } from '../i18n';
import { CommentaryPacket, CommentatorTone, PowerupType, Team, WeatherType } from '../types';
import { COMMENTATOR_LOCALES, CommentatorLocalePack } from './commentatorLocales';

type Priority = 1 | 2 | 3;

export interface CommentatorVoiceOption {
  uri: string;
  label: string;
  lang: string;
  confirmedMale: boolean;
}

const MALE_VOICE_RX =
  /\b(male|man|boy|erkek|homme|hombre|uomo|mann|männlich|ahmet|tolga|mehmet|ali|cem|baris|barış|burak|emre|sinan|serkan|levent|onur|mert|erdogan|erdoğan|yusuf|mustafa|hasan|ibrahim|ismail|ismayil|ramin|samir|tamer|selim|orhan|kemal|kaan|murat|babek|babək|ryan|guy|christopher|eric|andrew|brian|roger|steffan|davis|tony|jason|jacob|brandon|daniel|arthur|oliver|george|thomas|alex|fred|aaron|david|mark|liam|william|james|connor|conrad|killian|kasper|florian|stefan|markus|yannick|martin|viktor|henri|remy|rémy|alain|jerome|jérôme|antoine|claude|nicolas|thierry|alvaro|álvaro|jorge|diego|pablo|raul|raúl|carlos|tomas|tomás|juan|rodrigo|alonso|gerardo|enrique|antonio|antónio|duarte|fabio|fábio|donato|julio|humberto|nicolau|valerio|cristiano|luciano|felipe|giuseppe|benigno|calimero|cataldo|gianni|luca|cosimo|rodolfo|alessandro|paolo|maarten|arnaud|xander|frank|ruben|marek|krzysztof|adam|piotr|dmitry|pavel|maxim|yuri|hamed|shakir|tarik|maged|bassel|hamdan|jamal|rami|laith|fahed|salman|omar|moaz|naayf|ostap|emil|andrei|nestoras|nikos|antonin|jakub|tamas|tamás|mattias|oskar|finn|henrik|jeppe|harri|borislav|ivan|nicholas|srecko|giorgi|daulet|sardor|farid|dariush|avri|asaf|madhur|hemant|rishi|neel|ardi|andika|namminh|niwat|keita|ichiro|otoya|naoki|injoon|hyunsu|bongjin|gookmin|minsu|yunxi|yunyang|yunjian|yunze|kangkang|danny|wanlung|yunjhe|rafiki|daudi|ameha|themba|willem|muuse|abeo|enyinnaya|reed|rocko|eddy|grandpa|junior|albert|ralph|jester|organ|bells|boing|bubbles|zarvox|trinoids)\b/i;

const FEMALE_VOICE_RX =
  /\b(female|woman|girl|kadın|bayan|femme|mujer|donna|frau|weiblich|emel|yelda|filiz|aylin|seda|defne|ipek|banu|leyla|zira|hazel|susan|samantha|victoria|karen|moira|tessa|fiona|serena|sonia|libby|maisie|jenny|aria|ana|ashley|michelle|monica|emma|ava|natasha|clara|katja|amala|hedda|anna|petra|helena|denise|hortense|julie|amelie|amélie|celine|céline|aurelie|aurélie|brigitte|sylvie|marie|laura|elvira|dalia|paulina|sabina|lucia|francisca|raquel|maria|camila|leticia|thalita|elsa|isabella|alice|federica|silvia|fabiola|colette|fenna|dena|lotte|ellen|claire|zofia|agnieszka|maja|ewa|svetlana|dariya|irina|milena|katya|zariyah|salma|laila|mariam|hoda|amina|fatima|lesya|alina|ioana|athina|melina|vlasta|zuzana|iveta|noemi|mariska|sofie|hillevi|klara|astrid|pernille|iselin|nora|ingrid|christel|nanna|sara|ida|heidi|noora|selma|satu|kalina|daria|sophie|gabrijela|lana|eka|aigul|madina|dilara|hila|carmit|swara|lekha|heera|kalpana|gadis|damayanti|hoaimy|linh|premwadee|achara|kanya|pattara|nanami|haruka|ayumi|kyoko|sayaka|sunhi|heami|yuna|xiaoxiao|xiaoyi|huihui|yaoyao|tingting|meijia|sin-ji|hsiaochen|zuri|rehema|mekdes|adri|thando|ngozi|ebere|ubax|flo|sandy|shelley|grandma|kathy)\b/i;

// Unnamed Chrome cloud voices (e.g. "Google Türkçe", "Google US English") are female by default except explicit Male ones
const GOOGLE_DEFAULT_FEMALE_RX = /^Google\s+(?!.*\bMale\b)/i;

const TR_DIGIT_WORDS: Record<string, string> = {
  '0': 'sıfır',
  '1': 'bir',
  '2': 'iki',
  '3': 'üç',
  '4': 'dört',
  '5': 'beş',
  '6': 'altı',
  '7': 'yedi',
  '8': 'sekiz',
  '9': 'dokuz',
  '10': 'on',
  '20': 'yirmi',
  '30': 'otuz',
  '40': 'kırk',
  '50': 'elli',
  '60': 'altmış',
  '70': 'yetmiş',
  '80': 'seksen',
  '90': 'doksan'
};

export function trInflect(word: string): { gen: string; abl: string; dat: string } {
  const raw = (word || '').trim();
  if (!raw) return { gen: '', abl: '', dat: '' };

  let phonetic = raw.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]+$/i, '');
  const tensMatch = phonetic.match(/(?:^|[^0-9])([1-9]0)$/);
  const digitMatch = phonetic.match(/([0-9])$/);
  if (tensMatch) {
    phonetic = TR_DIGIT_WORDS[tensMatch[1]] || phonetic;
  } else if (digitMatch) {
    phonetic = TR_DIGIT_WORDS[digitMatch[1]] || phonetic;
  }

  const endsVowel = /[aeıioöuü]$/.test(phonetic);
  const voiceless = /[fstkçşhp]$/.test(phonetic);
  const vowels = phonetic.match(/[aeıioöuü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : 'e';

  let v4 = 'i';
  let v2 = 'e';
  if (lastVowel === 'a' || lastVowel === 'ı') {
    v4 = 'ı';
    v2 = 'a';
  } else if (lastVowel === 'o' || lastVowel === 'u') {
    v4 = 'u';
    v2 = 'a';
  } else if (lastVowel === 'ö' || lastVowel === 'ü') {
    v4 = 'ü';
    v2 = 'e';
  }

  return {
    gen: `${raw}'${endsVowel ? 'n' : ''}${v4}n`,
    abl: `${raw}'${voiceless ? 't' : 'd'}${v2}n`,
    dat: `${raw}'${endsVowel ? 'y' : ''}${v2}`
  };
}

function getPack(lang?: Lang): CommentatorLocalePack {
  return (lang && COMMENTATOR_LOCALES[lang]) || COMMENTATOR_LOCALES.tr;
}

function formatLine(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '');
}

function baseLangOf(code: string): string {
  const norm = (code || '').toLowerCase().split(/[-_]/)[0];
  return norm === 'nb' || norm === 'nn' ? 'no' : norm;
}

function classifyVoiceGender(v: SpeechSynthesisVoice): 'male' | 'female' | 'unknown' {
  const name = v.name || '';
  if (MALE_VOICE_RX.test(name)) return 'male';
  if (FEMALE_VOICE_RX.test(name) || GOOGLE_DEFAULT_FEMALE_RX.test(name)) return 'female';
  return 'unknown';
}

export function buildCommentaryLine(
  pkt: CommentaryPacket,
  lastVariantMap: Map<string, number>,
  scoreRed = 0,
  scoreBlue = 0,
  lang: Lang = 'tr'
): { text: string; priority: Priority; rate: number; pitch: number; bcp47: string } {
  const pack = getPack(lang);
  const pick = (key: string, variants: string[]): string => {
    const list = variants && variants.length > 0 ? variants : ['...'];
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && lastVariantMap.get(key) === idx) {
      idx = (idx + 1) % list.length;
    }
    lastVariantMap.set(key, idx);
    return list[idx];
  };

  const p = pkt.p || pack.defaultPlayer;
  const a = pkt.a || '';
  const tm: Team = pkt.tm === 'blue' ? 'blue' : 'red';
  const team = tm === 'blue' ? pack.blueTeam : pack.redTeam;
  const sc = `${scoreRed}-${scoreBlue}`;
  const pInf = trInflect(p);
  const aInf = a ? trInflect(a) : { gen: '', abl: '', dat: '' };
  const vars: Record<string, string> = {
    p,
    p_in: pInf.gen,
    p_dan: pInf.abl,
    p_a: pInf.dat,
    a,
    a_in: aInf.gen,
    a_dan: aInf.abl,
    a_a: aInf.dat,
    tm: team,
    sc,
    n: String(pkt.n || 3)
  };

  switch (pkt.k) {
    case 'start':
      return {
        text: formatLine(pick('start', pack.lines.start), vars),
        priority: 2,
        rate: 1.03,
        pitch: 0.98,
        bcp47: pack.bcp47
      };

    case 'own_goal':
      return {
        text: formatLine(pick('own_goal', pack.lines.own_goal), vars),
        priority: 3,
        rate: 1.08,
        pitch: 0.96,
        bcp47: pack.bcp47
      };

    case 'double':
      return {
        text: formatLine(pick('double', pack.lines.double || pack.lines.goal), vars),
        priority: 3,
        rate: 1.12,
        pitch: 1.05,
        bcp47: pack.bcp47
      };

    case 'hattrick':
      return {
        text: formatLine(pick('hattrick', pack.lines.hattrick || pack.lines.goal), vars),
        priority: 3,
        rate: 1.14,
        pitch: 1.06,
        bcp47: pack.bcp47
      };

    case 'goal': {
      if (
        pkt.s === 'hawk' ||
        pkt.s === 'fire' ||
        pkt.s === 'longshot' ||
        pkt.s === 'curve' ||
        pkt.s === 'heavy' ||
        pkt.s === 'star'
      ) {
        return {
          text: formatLine(pick('goal_pwr', pack.lines.goal_pwr), vars),
          priority: 3,
          rate: 1.12,
          pitch: 1.05,
          bcp47: pack.bcp47
        };
      }
      if (a) {
        return {
          text: formatLine(pick('goal_ast', pack.lines.goal_ast), vars),
          priority: 3,
          rate: 1.11,
          pitch: 1.04,
          bcp47: pack.bcp47
        };
      }
      if (scoreRed === scoreBlue && scoreRed > 0) {
        return {
          text: formatLine(pick('goal_eq', pack.lines.goal_eq), vars),
          priority: 3,
          rate: 1.11,
          pitch: 1.03,
          bcp47: pack.bcp47
        };
      }
      return {
        text: formatLine(pick('goal', pack.lines.goal), vars),
        priority: 3,
        rate: 1.12,
        pitch: 1.04,
        bcp47: pack.bcp47
      };
    }

    case 'save':
      return {
        text: formatLine(pick('save', pack.lines.save), vars),
        priority: 2,
        rate: 1.06,
        pitch: 1.01,
        bcp47: pack.bcp47
      };

    case 'offside':
      return {
        text: formatLine(pick('offside', pack.lines.offside), vars),
        priority: 3,
        rate: 1.08,
        pitch: 1.0,
        bcp47: pack.bcp47
      };

    case 'rule3':
      return {
        text: formatLine(pick('rule3', pack.lines.rule3 || pack.lines.offside), vars),
        priority: 2,
        rate: 1.06,
        pitch: 1.0,
        bcp47: pack.bcp47
      };

    case 'steal':
      return {
        text: formatLine(pick('steal', pack.lines.steal || pack.lines.pass), {
          ...vars,
          a: a || pack.teammate || pack.openSpace,
          a_a: a ? aInf.dat : pack.teammate || pack.openSpace
        }),
        priority: 2,
        rate: 1.05,
        pitch: 1.0,
        bcp47: pack.bcp47
      };

    case 'pressure':
      return {
        text: formatLine(pick('pressure', pack.lines.pressure || pack.lines.near_miss), vars),
        priority: 2,
        rate: 1.06,
        pitch: 1.02,
        bcp47: pack.bcp47
      };

    case 'near_miss':
      return {
        text: formatLine(pick('near_miss', pack.lines.near_miss), vars),
        priority: 2,
        rate: 1.07,
        pitch: 1.01,
        bcp47: pack.bcp47
      };

    case 'pass_chain':
      return {
        text: formatLine(pick('chain', pack.lines.pass_chain), vars),
        priority: 1,
        rate: 1.02,
        pitch: 0.97,
        bcp47: pack.bcp47
      };

    case 'pass': {
      const target = a || pack.teammate || pack.openSpace;
      return {
        text: formatLine(pick('pass', pack.lines.pass), {
          ...vars,
          a: target,
          a_a: a ? aInf.dat : target
        }),
        priority: 1,
        rate: 1.01,
        pitch: 0.96,
        bcp47: pack.bcp47
      };
    }

    case 'powerup': {
      const pw = pack.powerups[(pkt.s as PowerupType) || 'speed'] || 'Boost';
      return {
        text: formatLine(pick('powerup', pack.lines.powerup), { ...vars, pw }),
        priority: 2,
        rate: 1.05,
        pitch: 1.0,
        bcp47: pack.bcp47
      };
    }

    case 'weather': {
      const wText = pack.weather[(pkt.s as WeatherType) || 'clear'] || pack.weather.clear;
      return { text: wText, priority: 1, rate: 0.99, pitch: 0.95, bcp47: pack.bcp47 };
    }

    case 'end': {
      if (scoreRed === scoreBlue) {
        return {
          text: formatLine(pick('end_draw', pack.lines.end_draw), vars),
          priority: 3,
          rate: 1.05,
          pitch: 0.99,
          bcp47: pack.bcp47
        };
      }
      const winTeam = scoreRed > scoreBlue ? pack.redTeam : pack.blueTeam;
      return {
        text: formatLine(pick('end_win', pack.lines.end_win), { ...vars, tm: winTeam }),
        priority: 3,
        rate: 1.07,
        pitch: 1.01,
        bcp47: pack.bcp47
      };
    }
  }
}

export class LiveCommentator {
  private enabled = true;
  private voiceEnabled = true;
  private volume = 0.7;
  private lang: Lang = 'tr';
  private tone: CommentatorTone = 'hype';
  private preferredVoiceUri = 'auto';
  private voicesCache: SpeechSynthesisVoice[] = [];
  private voicesBound = false;
  private lastSpokenAt = new Map<string, number>();
  private lastVariantMap = new Map<string, number>();
  private currentPriority: Priority = 1;
  private isSpeaking = false;
  private speakStartedAt = 0;
  private utterSeq = 0;
  private pendingHighPriority: { pkt: CommentaryPacket; scoreRed: number; scoreBlue: number } | null = null;
  private queueDrainTimer: number | null = null;
  private onCaption: (text: string, kind: CommentaryPacket['k']) => void;
  private onSpeaking?: (speaking: boolean) => void;
  private onVoicesUpdated?: () => void;
  private speakSafetyTimer: number | null = null;

  constructor(
    onCaption: (text: string, kind: CommentaryPacket['k']) => void,
    onSpeaking?: (speaking: boolean) => void,
    onVoicesUpdated?: () => void
  ) {
    this.onCaption = onCaption;
    this.onSpeaking = onSpeaking;
    this.onVoicesUpdated = onVoicesUpdated;
    this.bindVoices();
  }

  private bindVoices(): void {
    if (this.voicesBound || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voicesBound = true;
    const refresh = (notify: boolean) => {
      try {
        this.voicesCache = window.speechSynthesis.getVoices() || [];
      } catch {
        this.voicesCache = [];
      }
      if (notify) this.onVoicesUpdated?.();
    };
    refresh(false);
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => refresh(true));
    } catch {
      // Safari / older fallback
    }
  }

  setConfig(
    enabled: boolean,
    voiceEnabled: boolean,
    volume: number,
    lang: Lang = 'tr',
    tone: CommentatorTone = 'hype',
    voiceUri = 'auto'
  ): void {
    this.enabled = enabled;
    this.voiceEnabled = voiceEnabled;
    this.volume = Math.max(0, Math.min(1, volume));
    this.lang = lang;
    this.tone = tone;
    this.preferredVoiceUri = voiceUri || 'auto';
    if (!this.enabled || !this.voiceEnabled) {
      this.stopSpeech();
    }
  }

  getMaleVoiceOptions(lang: Lang = this.lang): CommentatorVoiceOption[] {
    if (this.voicesCache.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        this.voicesCache = window.speechSynthesis.getVoices() || [];
      } catch { /* ignore */ }
    }
    const targetBase = baseLangOf(getPack(lang).bcp47);
    const matching = this.voicesCache.filter((v) => baseLangOf(v.lang) === targetBase);
    const nonFemaleMatching = matching.filter((v) => classifyVoiceGender(v) !== 'female');
    const pool = nonFemaleMatching.length > 0
      ? nonFemaleMatching
      : matching.length > 0
        ? matching
        : this.voicesCache.filter((v) => classifyVoiceGender(v) === 'male');

    const sorted = [...pool].sort((a, b) => {
      const ga = classifyVoiceGender(a) === 'male' ? 1 : 0;
      const gb = classifyVoiceGender(b) === 'male' ? 1 : 0;
      if (gb !== ga) return gb - ga;
      const na = /natural|online|neural/i.test(a.name) ? 1 : 0;
      const nb = /natural|online|neural/i.test(b.name) ? 1 : 0;
      return nb - na || a.name.localeCompare(b.name);
    });

    return sorted.map((v) => {
      const confirmedMale = classifyVoiceGender(v) === 'male';
      return {
        uri: v.voiceURI,
        label: v.name,
        lang: v.lang,
        confirmedMale
      };
    });
  }

  private resolveMaleVoice(lang: Lang): { voice: SpeechSynthesisVoice | null; gender: 'male' | 'female' | 'unknown' } {
    if (this.voicesCache.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        this.voicesCache = window.speechSynthesis.getVoices() || [];
      } catch { /* ignore */ }
    }
    const voices = this.voicesCache;
    if (voices.length === 0) return { voice: null, gender: 'unknown' };

    if (this.preferredVoiceUri && this.preferredVoiceUri !== 'auto') {
      const picked = voices.find((v) => v.voiceURI === this.preferredVoiceUri);
      if (picked && classifyVoiceGender(picked) !== 'female') {
        return { voice: picked, gender: classifyVoiceGender(picked) };
      }
    }

    const pack = getPack(lang);
    const targetBase = baseLangOf(pack.bcp47);
    const matching = voices.filter((v) => baseLangOf(v.lang) === targetBase);
    if (matching.length === 0) {
      return { voice: null, gender: 'unknown' };
    }

    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -99999;
    for (const v of matching) {
      const gender = classifyVoiceGender(v);
      let score = 0;
      if (gender === 'male') score += 600;
      else if (gender === 'female') score -= 1200;
      if ((v.lang || '').toLowerCase() === pack.bcp47.toLowerCase()) score += 45;
      if (/natural|online|neural|desktop/i.test(v.name)) score += 40;
      if (v.localService && gender !== 'female') score += 15;
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    return {
      voice: best,
      gender: best ? classifyVoiceGender(best) : 'unknown'
    };
  }

  stopSpeech(): void {
    this.utterSeq++;
    this.isSpeaking = false;
    this.speakStartedAt = 0;
    this.currentPriority = 1;
    this.pendingHighPriority = null;
    if (this.queueDrainTimer !== null) {
      clearTimeout(this.queueDrainTimer);
      this.queueDrainTimer = null;
    }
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

  testVoice(samplePlayer = 'Kaptan'): void {
    this.lastSpokenAt.delete('goal');
    this.trigger(
      {
        k: 'goal',
        p: samplePlayer,
        tm: 'red'
      },
      2,
      1,
      true
    );
  }

  trigger(pkt: CommentaryPacket, scoreRed = 0, scoreBlue = 0, forceTest = false): void {
    if (!this.enabled && !forceTest) return;

    const now = performance.now();
    const line = buildCommentaryLine(pkt, this.lastVariantMap, scoreRed, scoreBlue, this.lang);

    if (!forceTest) {
      const lastKindTime = this.lastSpokenAt.get(pkt.k) ?? 0;
      const cooldownMs =
        line.priority === 3 ? 350 :
        pkt.k === 'save' || pkt.k === 'near_miss' ? 2600 :
        pkt.k === 'steal' || pkt.k === 'pressure' ? 3200 :
        pkt.k === 'powerup' ? 3200 :
        pkt.k === 'pass' ? 5000 :
        pkt.k === 'pass_chain' ? 5500 :
        4200;
      if (now - lastKindTime < cooldownMs) return;
    }

    const canSpeak = (this.voiceEnabled && this.volume > 0) || forceTest;
    if (canSpeak && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.paused) {
          try {
            synth.resume();
          } catch {
            // Ignore resume failure
          }
        }
        // Recover from Chromium speechSynthesis getting permanently stuck in speaking state
        if ((synth.speaking || this.isSpeaking) && this.speakStartedAt > 0 && now - this.speakStartedAt > 4400) {
          synth.cancel();
          this.isSpeaking = false;
          this.speakStartedAt = 0;
          this.currentPriority = 1;
        }
        const activelySpeaking = Boolean(synth.speaking || this.isSpeaking);
        if (!forceTest && activelySpeaking && line.priority >= 3 && this.currentPriority >= 3 && pkt.k === 'end') {
          this.pendingHighPriority = { pkt, scoreRed, scoreBlue };
          return;
        }
      } catch {
        // Ignore speech state query failure
      }
    }

    if (!forceTest) {
      this.lastSpokenAt.set(pkt.k, now);
    }

    this.onCaption(line.text, pkt.k);

    if (!canSpeak) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || this.isSpeaking) {
        if (forceTest || line.priority >= 3) {
          this.pendingHighPriority = null;
          synth.cancel();
        } else if (line.priority <= this.currentPriority) {
          return;
        }
      }

      const mySeq = ++this.utterSeq;
      this.currentPriority = line.priority;
      this.isSpeaking = true;
      this.speakStartedAt = now;
      const utter = new SpeechSynthesisUtterance(line.text);
      utter.lang = line.bcp47;

      const { voice, gender } = this.resolveMaleVoice(this.lang);
      if (voice) utter.voice = voice;

      // Enforce strictly masculine male-broadcaster vocal range across all languages & tones
      const tonePitchBase = this.tone === 'baritone' ? 0.74 : this.tone === 'classic' ? 0.82 : 0.88;
      const toneRateMul = this.tone === 'baritone' ? 0.94 : this.tone === 'classic' ? 0.99 : 1.05;
      const fallbackDeepen = gender === 'male' ? 1.0 : gender === 'unknown' ? 0.88 : 0.76;

      utter.rate = Math.max(0.82, Math.min(1.24, line.rate * toneRateMul));
      utter.pitch = Math.max(0.62, Math.min(0.95, tonePitchBase * line.pitch * fallbackDeepen));
      utter.volume = Math.max(0.18, Math.min(1, this.volume));

      const finishSpeak = (fromTimeout = false) => {
        if (mySeq !== this.utterSeq) return;
        if (this.speakSafetyTimer !== null) {
          clearTimeout(this.speakSafetyTimer);
          this.speakSafetyTimer = null;
        }
        if (fromTimeout) {
          try {
            synth.cancel();
          } catch {
            // Ignore cancellation failure
          }
        }
        this.isSpeaking = false;
        this.speakStartedAt = 0;
        this.currentPriority = 1;
        this.onSpeaking?.(false);
        const queued = this.pendingHighPriority;
        if (queued) {
          this.pendingHighPriority = null;
          this.lastSpokenAt.delete(queued.pkt.k);
          if (this.queueDrainTimer !== null) clearTimeout(this.queueDrainTimer);
          this.queueDrainTimer = window.setTimeout(() => {
            this.queueDrainTimer = null;
            this.trigger(queued.pkt, queued.scoreRed, queued.scoreBlue);
          }, 80);
        }
      };

      utter.onstart = () => {
        if (mySeq !== this.utterSeq) return;
        this.isSpeaking = true;
        this.speakStartedAt = performance.now();
        this.onSpeaking?.(true);
        if (this.speakSafetyTimer !== null) clearTimeout(this.speakSafetyTimer);
        this.speakSafetyTimer = window.setTimeout(() => finishSpeak(true), 4800);
      };
      utter.onend = () => finishSpeak(false);
      utter.onerror = () => finishSpeak(false);
      this.onSpeaking?.(true);
      if (this.speakSafetyTimer !== null) clearTimeout(this.speakSafetyTimer);
      this.speakSafetyTimer = window.setTimeout(() => finishSpeak(true), 4800);
      synth.speak(utter);
    } catch {
      this.isSpeaking = false;
      this.speakStartedAt = 0;
      this.currentPriority = 1;
      // Ignore Web Speech API restrictions prior to gesture
    }
  }
}

export const TurkishCommentator = LiveCommentator;
