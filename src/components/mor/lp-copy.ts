/**
 * MOR ランディングページ（/mor/ と /mor/en/）の文言。
 * 日本語が正。英語は日本語の訳なので、日本語を直したら英語も合わせる。
 * 機能名の英語表記は英語版の利用規約（/mor/en/terms/）に合わせている
 * （Morse Exam / Signal Dictionary / Full Unlock）。
 */
import companyData from '@/lib/company-data.json';
import { LEGAL_INFO, LEGAL_LINKS, LEGAL_LINKS_EN, type LegalLink } from '@/lib/legal-info';

export type LpLang = 'ja' | 'en';

/** 見出しの中で欧文フォント（Outfit）に切り替える部分 */
interface Latin {
  en: string;
}
/** 途中で折り返さない 1 かたまり */
export type Phrase = readonly (string | Latin)[];

interface Signal {
  name: string;
  /** '.' がトン、'-' がツー、空白が文字の区切り */
  pattern: string;
  mean: string;
}

interface Plan {
  name: string;
  /** 名前の横に欧文フォントで出す価格（任意） */
  price?: string;
  text: string;
  isPaid?: boolean;
}

/** ストアのページへのリンクと、Apple 公式バッジ（言語別の画像。加工しない） */
interface StoreLink {
  url: string;
  badgeSrc: string;
  badgeAlt: string;
  badgeWidth: number;
  badgeHeight: number;
}

/**
 * Google Play への導線。公式バッジ (PNG) は周りに透明な余白を含むので、
 * 黒い本体が App Store のバッジと同じ高さになる大きさで出す。
 */
interface PlayLink extends StoreLink {
  /** 画像の左右にある透明な余白 (表示時の px)。この分だけ外側へ寄せて並びをそろえる */
  badgeInsetX: number;
}

export interface LpCopy {
  path: string;
  ogLocale: string;
  title: string;
  description: string;
  /** かたまり同士の間に入れる文字。日本語は詰め、英語は空白 */
  phraseGap: string;
  /** 符号の表示に使う記号 */
  dot: string;
  dash: string;
  skip: string;
  nav: { label: string; play: string; drill: string; book: string; price: string };
  hero: {
    eyebrow: readonly Phrase[];
    title: readonly Phrase[];
    keyLead: readonly Phrase[];
    marksLabel: string;
    gaugeDot: string;
    gaugeDash: string;
    cutinTag: string;
    cutinMean: string;
    cutinDone: string;
    keyButtonLabel: string;
    points: readonly string[];
  };
  cta: string;
  appStore: StoreLink;
  googlePlay: PlayLink;
  play: { kicker: string; title: readonly Phrase[]; lines: readonly string[]; shotAlt: string };
  drill: {
    kicker: string;
    title: readonly Phrase[];
    lines: readonly string[];
    speedTitle: string;
    speedLegend: readonly [string, string, string];
    note: string;
    keyingCaption: string;
    keyingAlt: string;
    listeningCaption: string;
    listeningAlt: string;
  };
  book: {
    kicker: string;
    title: readonly Phrase[];
    points: readonly string[];
    signals: readonly Signal[];
    more: string;
  };
  price: { title: string; plans: readonly Plan[] };
  closing: { title: readonly Phrase[] };
  footer: { label: string; links: readonly LegalLink[]; company: string };
}

export const SIGNAL_TOTAL = 200;

const APP_STORE_ID = 'id6841817161';
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=jp.co.variantcode.mor';
/** 公式バッジの表示の高さ（Apple の指定で 40px 以上）。幅は元の画像の縦横比から出す */
const BADGE_HEIGHT = 44;
const badgeWidth = (sourceWidth: number, sourceHeight: number) => Math.round((sourceWidth / sourceHeight) * BADGE_HEIGHT);

/** Google Play の公式バッジ画像の大きさ (px)。言語によって余白の取り方が違う */
const PLAY_BADGE_SOURCE = { width: 646, height: 250 };

/**
 * 黒い本体が BADGE_HEIGHT になる表示サイズを返す。
 * body* は元画像の中で本体が占める範囲 (px。bodyBottom はその行を含む)。
 */
function playBadgeSize(body: { bodyTop: number; bodyBottom: number; bodyLeft: number }) {
  const scale = BADGE_HEIGHT / (body.bodyBottom - body.bodyTop + 1);
  return {
    badgeWidth: Math.round(PLAY_BADGE_SOURCE.width * scale),
    badgeHeight: Math.round(PLAY_BADGE_SOURCE.height * scale),
    badgeInsetX: Math.round(body.bodyLeft * scale),
  };
}

/** 図鑑から抜き出して載せる符牒。並びと符号は両言語で共通 */
const SIGNAL_PATTERNS = [
  { name: 'SOS', pattern: '... --- ...' },
  { name: 'CQ', pattern: '-.-. --.-' },
  { name: 'DE', pattern: '-.. .' },
  { name: 'K', pattern: '-.-' },
  { name: 'R', pattern: '.-.' },
  { name: 'AS', pattern: '.- ...' },
  { name: 'GM', pattern: '--. --' },
  { name: 'TU', pattern: '- ..-' },
  { name: 'QTH', pattern: '--.- - ....' },
  { name: '73', pattern: '--... ...--' },
  { name: '88', pattern: '---.. ---..' },
  { name: 'SK', pattern: '... -.-' },
] as const;

type SignalName = (typeof SIGNAL_PATTERNS)[number]['name'];

function withMeanings(meanings: Record<SignalName, string>): Signal[] {
  return SIGNAL_PATTERNS.map(signal => ({ ...signal, mean: meanings[signal.name] }));
}

const SIGNAL_REST = SIGNAL_TOTAL - SIGNAL_PATTERNS.length;

/** サポートを先頭に出す */
function supportFirst(links: readonly LegalLink[]): LegalLink[] {
  const isSupport = (link: LegalLink) => link.path === '/mor/support/';
  return [...links.filter(isSupport), ...links.filter(link => !isSupport(link))];
}

const ja: LpCopy = {
  path: '/mor/',
  ogLocale: 'ja_JP',
  title: 'MOR｜モールス信号を、打って覚えるアプリ',
  description:
    `9 回押せば、SOS。モールス信号を打って覚えるアプリ MOR（iOS・Android）。電鍵と符牒図鑑 ${SIGNAL_TOTAL} 件は無料。`,
  phraseGap: '',
  dot: '・',
  dash: '―',
  skip: '本文へ移動',
  nav: { label: 'ページ内', play: '打つ', drill: '検定', book: '符牒図鑑', price: '料金' },
  hero: {
    eyebrow: [['モールス信号を、打って覚えるアプリ'], ['／ iOS・Android']],
    title: [[{ en: '9' }, ' 回押せば、'], [{ en: 'SOS' }, '。']],
    keyLead: [['短く 3 回、長く 3 回、短く 3 回。'], ['いま、ここで打てます。']],
    marksLabel: 'SOS の符号。押すたびに 1 つずつ光る',
    gaugeDot: 'トン',
    gaugeDash: '線を越えたらツー',
    cutinTag: '遭難',
    cutinMean: '国際遭難信号',
    cutinDone: '打てました。',
    keyButtonLabel: '電鍵。短く押すとトン、長く押すとツー',
    points: [
      'SOS の次は、「ありがとう」も打てる',
      '映画で流れるあの音が、読めるようになる',
      `合図の意味が ${SIGNAL_TOTAL} 件わかる`,
    ],
  },
  cta: '9 回、押してみる',
  appStore: {
    url: `https://apps.apple.com/jp/app/${APP_STORE_ID}`,
    badgeSrc: '/images/mor/app-store-badge-ja.svg',
    badgeAlt: 'App Store からダウンロード',
    badgeWidth: badgeWidth(108.85157, 40),
    badgeHeight: BADGE_HEIGHT,
  },
  googlePlay: {
    url: `${GOOGLE_PLAY_URL}&hl=ja`,
    badgeSrc: '/images/mor/google-play-badge-ja.png',
    badgeAlt: 'Google Play で手に入れよう',
    ...playBadgeSize({ bodyTop: 29, bodyBottom: 220, bodyLeft: 0 }),
  },
  play: {
    kicker: '01 ／ 打つ',
    title: [['打つと、'], ['画面が応える。']],
    lines: [
      '打ったトンツーが、その場で文字になる',
      'どの文字も、枝をたどれば打ち方がわかる',
      '音と振動があるから、長さの違いを指で覚えられる',
    ],
    shotAlt: 'TOP 画面。SOS を打つと符牒が表示される',
  },
  drill: {
    kicker: '02 ／ 検定',
    title: [['見ないで打てる。'], ['聞いてわかる。']],
    lines: [
      'ヒントを見ながらでいい。丸暗記はいらない',
      '1 章は 5 問。すきま時間に終わる',
      '音を出せない場所でも、光と振動で練習できる',
    ],
    speedTitle: '自分の速さで進められる',
    speedLegend: ['5 WPM ゆっくり', '15', '速く 25 WPM'],
    note: '※アプリ内の練習で、公的な資格・検定試験ではありません',
    keyingCaption: '打つ',
    keyingAlt: '打鍵の検定画面',
    listeningCaption: '聞く',
    listeningAlt: '聞き取りの検定画面',
  },
  book: {
    kicker: '03 ／ 符牒図鑑',
    title: [['あの合図には、'], ['意味がある。']],
    points: ['タイタニックも打った SOS。来歴まで読める', '気になった合図は、その場で音で聞ける'],
    // 意味の表記はアプリの符牒図鑑（morse-signal-inventory）に合わせる
    signals: withMeanings({
      SOS: '国際遭難信号',
      CQ: '各局呼び出し',
      DE: 'こちらは',
      K: 'どうぞ・送信許可',
      R: '受信了解',
      AS: '少々待て',
      GM: 'おはよう',
      TU: 'ありがとう',
      QTH: '現在地',
      '73': '敬意・ご健闘を',
      '88': '愛を込めて',
      SK: '交信終了',
    }),
    more: `ほかに ${SIGNAL_REST} 件。ぜんぶ無料で読める`,
  },
  price: {
    title: 'まずは無料で。',
    plans: [
      { name: '無料', text: `打つ 3 章・聞く 1 章と、図鑑 ${SIGNAL_TOTAL} 件。SOS も挨拶もここで打てる` },
      {
        name: '毎日少しずつ',
        text: '払わなくても先へ進める。動画広告を最後まで見ると 1 日 3 章（その日・その端末限り）',
      },
      {
        name: '買い切り',
        price: LEGAL_INFO.productPrice,
        text: '待たずに、全部の章を好きなだけ。広告も消える。月額なし',
        isPaid: true,
      },
    ],
  },
  closing: { title: [[{ en: 'SOS' }, ' の続きは、'], ['アプリで。']] },
  footer: { label: 'フッター', links: supportFirst(LEGAL_LINKS), company: LEGAL_INFO.companyName },
};

const en: LpCopy = {
  path: '/mor/en/',
  ogLocale: 'en_US',
  title: 'MOR | Learn Morse code by tapping it out',
  description:
    `Nine taps. That’s SOS. MOR is an iOS and Android app for learning Morse code by tapping it out. The telegraph key and all ${SIGNAL_TOTAL} Signal Dictionary entries are free.`,
  phraseGap: ' ',
  dot: '•',
  dash: '–',
  skip: 'Skip to content',
  nav: { label: 'On this page', play: 'Tap', drill: 'Exam', book: 'Dictionary', price: 'Pricing' },
  hero: {
    eyebrow: [['Learn Morse code by tapping it out'], ['/ iOS · Android']],
    title: [['Nine taps.'], ['That’s SOS.']],
    keyLead: [['Three short, three long, three short.'], ['Try it right here.']],
    marksLabel: 'The SOS code. One mark lights up with each press',
    gaugeDot: 'dit',
    gaugeDash: 'hold past the line for a dah',
    cutinTag: 'Distress',
    cutinMean: 'International distress signal',
    cutinDone: 'You did it.',
    keyButtonLabel: 'Telegraph key. Press briefly for a dit, hold for a dah',
    points: [
      'After SOS, you can send “thank you” too',
      'That beeping in the movies? You’ll be able to read it',
      `Learn what ${SIGNAL_TOTAL} signals mean`,
    ],
  },
  cta: 'Tap it 9 times',
  // 国を指定しない URL。開いた人の地域のストアへ送られる
  appStore: {
    url: `https://apps.apple.com/app/${APP_STORE_ID}`,
    badgeSrc: '/images/mor/app-store-badge-en.svg',
    badgeAlt: 'Download on the App Store',
    badgeWidth: badgeWidth(119.66407, 40),
    badgeHeight: BADGE_HEIGHT,
  },
  // 言語を指定しない URL。開いた人の端末の言語で表示される
  googlePlay: {
    url: GOOGLE_PLAY_URL,
    badgeSrc: '/images/mor/google-play-badge-en.png',
    badgeAlt: 'Get it on Google Play',
    ...playBadgeSize({ bodyTop: 41, bodyBottom: 208, bodyLeft: 41 }),
  },
  play: {
    kicker: '01 / Tap',
    title: [['Tap,'], ['and the screen answers.']],
    lines: [
      'Your dits and dahs turn into letters as you tap',
      'Follow the branches to find the code for any letter',
      'Sound and vibration teach your fingers to tell short from long',
    ],
    shotAlt: 'Home screen. Tapping out SOS brings up the signal',
  },
  drill: {
    kicker: '02 / Exam',
    title: [['Send without looking.'], ['Read by ear.']],
    lines: [
      'Keep the hints on. No memorizing required',
      'Five questions per chapter. Done in a spare minute',
      'Can’t play sound? Practice with light and vibration',
    ],
    speedTitle: 'Go at your own pace',
    speedLegend: ['5 WPM (slow)', '15', '25 WPM (fast)'],
    note: '* In-app practice only. Not an official qualification or certification exam',
    keyingCaption: 'Sending',
    keyingAlt: 'Sending exam screen',
    listeningCaption: 'Listening',
    listeningAlt: 'Listening exam screen',
  },
  book: {
    kicker: '03 / Signal Dictionary',
    title: [['Every signal'], ['means something.']],
    points: ['SOS, the call the Titanic sent. Read the history behind it', 'Curious about a signal? Hear it on the spot'],
    signals: withMeanings({
      SOS: 'International distress signal',
      CQ: 'Calling any station',
      DE: 'From (this is)',
      K: 'Go ahead',
      R: 'Received',
      AS: 'Stand by',
      GM: 'Good morning',
      TU: 'Thank you',
      QTH: 'My location',
      '73': 'Best regards',
      '88': 'Love and kisses',
      SK: 'End of contact',
    }),
    more: `Plus ${SIGNAL_REST} more, all free to read`,
  },
  price: {
    title: 'Start for free.',
    plans: [
      {
        name: 'Free',
        text: `3 sending chapters, 1 listening chapter and all ${SIGNAL_TOTAL} dictionary entries. Enough to send SOS and say hello`,
      },
      {
        name: 'A little each day',
        text: 'Keep going without paying. Watch a video ad to the end to unlock a chapter, up to 3 a day (for that day, on that device only)',
      },
      {
        name: 'Pay once',
        price: LEGAL_INFO.productPrice,
        text: 'Every chapter, anytime, no waiting. No ads. No subscription',
        isPaid: true,
      },
    ],
  },
  closing: { title: [['SOS is just'], ['the start.']] },
  footer: { label: 'Footer', links: supportFirst(LEGAL_LINKS_EN), company: companyData.companyNameEn },
};

export const LP_COPY: Record<LpLang, LpCopy> = { ja, en };

/** 言語切り替えリンクの表示（切り替え先の言語で書く） */
export const LANG_LABEL: Record<LpLang, string> = { ja: '日本語', en: 'English' };

/** '.' と '-' の並びを、その言語の記号で表示用に直す */
export function formatPattern(pattern: string, copy: Pick<LpCopy, 'dot' | 'dash'>): string {
  return pattern.replaceAll('.', copy.dot).replaceAll('-', copy.dash);
}
