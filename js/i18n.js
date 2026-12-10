import { ZH_EXACT, ZH_PATTERNS, translateTextToZh } from './i18n-zh.js';

const STORAGE_KEY = 'tapetrust_lang';

export const TRANSLATIONS = {
  en: {
    'nav.registry': 'Registry',
    'nav.contract': 'Contract',
    'nav.clones': 'Clones',
    'nav.radar': 'Radar',
    'nav.foundation': 'Foundation',
    'nav.why': 'Why',
    'nav.method': 'Method',
    'home.title': 'Verify TapeOut tokens, repos, and grants',
    'home.sub': 'Check real contracts, Proof-of-Build slots, and duplicates in 30 seconds.',
    'nand.title': 'How NAND gates work in TapeTrust',
    'nand.sub': 'A NAND gate outputs 0 only when both inputs are 1. Flip inputs or flip one gate in a netlist to see how Proof-of-Build hashes react.',
    'registry.title': 'Proof-of-Build Registry',
    'registry.sub': 'Live Proof-of-Build slots stand at 0 of 14. Seeded examples below carry DEMO badges until verified builds ship.',
    'contract.title': 'BEM Contract and Minter Verification',
    'contract.sub': 'Direct BNB Smart Chain RPC and GoPlus Security reads comparing the canonical BEM token, UUPS minter proxy, and Mining Factory note.',
    'clones.title': 'Clone Watch',
    'clones.sub': '10 BSC copy tokens, Solana listings, and live GoPlus checks with zero scam labels.',
    'radar.title': 'Radar Audit',
    'radar.sub': '405 Radar projects, 4 duplicate pairs, dead links, and excluded ASIC repos.',
    'foundation.title': 'Foundation Transparency',
    'foundation.sub': 'Live grants status, 3/5 multisig balance, rate staleness, and missing docs.',
    'why.title': 'Why TapeTrust Exists',
    'why.sub': 'Five verified or contradicted problems from primary sources on 2026-12-09 and 2026-12-10.',
    'method.title': 'Verification Method',
    'method.sub': 'Proof types, 3-layer checks, evidence rules, name check, and 10 open questions.',
    'footer.disclaimer': 'TapeTrust is an independent community verification tool, not an official TapeOut product. Snapshot data verified on 2026-12-09 and 2026-12-10.',
    'footer.apiLabel': 'JSON feeds:',
    'common.reverify': 'Re-verify live',
    'common.search': 'Check'
  },
  zh: {
    'nav.registry': '构建登记',
    'nav.contract': '合约透明',
    'nav.clones': '仿盘监控',
    'nav.radar': '重复检测',
    'nav.foundation': '基金会透明',
    'nav.why': '问题清单',
    'nav.method': '验证方法',
    'home.title': '30 秒核验 TapeOut 代币、仓库与资助',
    'home.sub': '快速查验真实合约、Proof-of-Build 名额与仓库查重状态。',
    'nand.title': 'NAND 逻辑门在 TapeTrust 中的作用',
    'nand.sub': '与非门仅在两个输入同为 1 时输出 0。切换输入或翻转网表中的单个逻辑门，观察 Proof-of-Build 指纹哈希的变化。',
    'registry.title': 'Proof-of-Build 构建登记',
    'registry.sub': '实时 Proof-of-Build 名额目前为 0 / 14。下方预设示例均标为 DEMO，不代表已验证上线槽位。',
    'contract.title': 'BEM 代币与铸造代理合约核验',
    'contract.sub': '通过 BSC 节点 RPC 与 GoPlus 接口直接对照规范 BEM 代币、UUPS 铸造代理与工厂多签说明。',
    'clones.title': '仿盘监控',
    'clones.sub': '10 个 BSC 同名合约、Solana 挂牌与 GoPlus 实时核验，不做诈骗定性。',
    'radar.title': 'Radar 查重审计',
    'radar.sub': '405 个 Radar 项目、4 组重复仓库、死链监控与排除的硬件项目。',
    'foundation.title': '基金会透明度',
    'foundation.sub': '实时 grants 状态、3/5 多签余额、汇率偏差与缺失治理文档。',
    'why.title': '五项核心可验证问题',
    'why.sub': '基于 2026-12-09 与 2026-12-10 一手来源的五项核验或矛盾结论。',
    'method.title': '验证方法',
    'method.sub': '五类证明能力、三层核验流程、证据规则、重名核查与十个待解问题。',
    'footer.disclaimer': 'TapeTrust 是独立社区验证工具，非 TapeOut 官方产品。静态快照核验日期为 2026-12-09 与 2026-12-10。',
    'footer.apiLabel': 'JSON 数据接口：',
    'common.reverify': '实时复核',
    'common.search': '核验'
  }
};

const ORIGINAL_TEXT = new WeakMap();
const ORIGINAL_PLACEHOLDER = new WeakMap();
let originalTitle = null;

function isPureIdentifier(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return true;
  if (/^0x[0-9a-fA-F…]+$/i.test(trimmed)) return true;
  if (/^[a-fA-F0-9]{16,}$/.test(trimmed)) return true;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return true;
  if (/^\/?api\/[\w.-]+$/i.test(trimmed)) return true;
  if (/^[\d.,%+\-$~x/:()\s]+$/.test(trimmed)) return true;
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(trimmed)) return true;
  return false;
}

function shouldSkipElement(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.closest('script, style, code, pre, #lang-toggle, .addr, [data-i18n]')) {
    return true;
  }
  if (el.closest('.mono')) {
    const txt = el.textContent || '';
    if (isPureIdentifier(txt)) return true;
  }
  return false;
}

export function getCurrentLang() {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return saved === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export function t(enText, lang = getCurrentLang()) {
  if (lang === 'zh') {
    return translateTextToZh(enText);
  }
  return enText;
}

export function applyTranslations(lang) {
  if (typeof document === 'undefined') return;
  const resolved = lang === 'zh' ? 'zh' : 'en';
  const dict = TRANSLATIONS[resolved] || TRANSLATIONS.en;

  if (originalTitle === null) {
    originalTitle = document.title;
  }
  document.documentElement.lang = resolved === 'zh' ? 'zh-CN' : 'en';
  document.title = resolved === 'zh' ? translateTextToZh(originalTitle) : originalTitle;

  const roots = document.querySelectorAll('.skip-link, header, main, footer');
  const walkerRoots = roots.length ? [...roots] : [document.body];

  for (const root of walkerRoots) {
    if (!root) continue;
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || shouldSkipElement(parent)) continue;

      if (!ORIGINAL_TEXT.has(node)) {
        ORIGINAL_TEXT.set(node, node.nodeValue || '');
      }
      const orig = ORIGINAL_TEXT.get(node);
      if (resolved === 'zh') {
        const next = translateTextToZh(orig);
        if (next !== node.nodeValue) {
          node.nodeValue = next;
        }
      } else if (node.nodeValue !== orig) {
        node.nodeValue = orig;
      }
    }
  }

  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
    if (!ORIGINAL_PLACEHOLDER.has(el)) {
      ORIGINAL_PLACEHOLDER.set(el, el.getAttribute('placeholder') || '');
    }
    const orig = ORIGINAL_PLACEHOLDER.get(el);
    el.setAttribute('placeholder', resolved === 'zh' ? translateTextToZh(orig) : orig);
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    if (!el.dataset.i18nEn) {
      el.dataset.i18nEn = el.textContent || '';
    }
    if (resolved === 'zh' && dict[key]) {
      el.textContent = dict[key];
    } else if (resolved === 'en') {
      el.textContent = el.dataset.i18nEn || TRANSLATIONS.en[key] || el.textContent;
    }
  });
}

export function initLangToggle(buttonSelector = '#lang-toggle') {
  if (typeof document === 'undefined') return;
  let current = getCurrentLang();
  const button = document.querySelector(buttonSelector);

  const syncButton = (lang) => {
    if (!button) return;
    button.setAttribute('aria-pressed', lang === 'zh' ? 'true' : 'false');
    button.textContent = lang === 'zh' ? 'EN / 中文' : '中文 / EN';
  };

  applyTranslations(current);
  syncButton(current);

  if (!button) return;
  button.addEventListener('click', () => {
    current = current === 'zh' ? 'en' : 'zh';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, current);
      }
    } catch {
      // Ignore storage failures in restricted contexts.
    }
    applyTranslations(current);
    syncButton(current);
    window.dispatchEvent(new CustomEvent('tapetrust:langchange', { detail: { lang: current } }));
  });
}

export { ZH_EXACT, ZH_PATTERNS, translateTextToZh };
