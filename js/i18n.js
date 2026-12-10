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
    'clones.title': 'Clone and Impersonator Watch',
    'clones.sub': 'Observed BSC and Solana pairs sharing BEM, TapeOut, or Behemoth names, listed with objective flags and zero scam accusations.',
    'radar.title': 'TapeOut Radar Duplicate and Dead-Link Audit',
    'radar.sub': 'Snapshot verification of 405 Radar projects, 4 duplicate repository pairs with fork false status, dead links, and excluded ASIC projects.',
    'foundation.title': 'Foundation Grants and Multisig Transparency',
    'foundation.sub': 'Live grants feed, on-chain 3/5 multisig balance, missing governance documents, and USD-to-BEM staleness calculator.',
    'why.title': 'Five Core Verification Gaps',
    'why.sub': 'Dated primary-source findings showing what is verified, what is contradicted, and where evidence is missing.',
    'method.title': 'Verification Method and Open Questions',
    'method.sub': 'Proof types, three-layer verifier roles, evidence rules, ecosystem comparisons, pre-launch name check, and ten open questions.',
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
    'nand.sub': '与非门仅在两个输入同为 1 时输出 0。切换输入或翻转网表中的单个逻辑门，观察 Proof-of-Build 指纹哈希的雪崩变化。',
    'registry.title': 'Proof-of-Build 构建登记',
    'registry.sub': '实时 Proof-of-Build 名额目前为 0 / 14。下方预设示例均标为 DEMO，不代表已验证上线槽位。',
    'contract.title': 'BEM 代币与铸造代理合约核验',
    'contract.sub': '通过 BSC 节点 RPC 与 GoPlus 接口直接对照规范 BEM 代币、UUPS 铸造代理与工厂多签说明。',
    'clones.title': '同名合约与仿盘监控',
    'clones.sub': '记录 BSC 与 Solana 上使用 BEM、TapeOut 或 Behemoth 名称的交易对，仅列示客观标记，不做诈骗定性。',
    'radar.title': 'TapeOut Radar 查重与死链核验',
    'radar.sub': '基于 405 个 Radar 项目的快照核验，包含 4 组 fork 为 false 的重复仓库、死链记录及排除的硬件项目。',
    'foundation.title': '基金会资助与多签透明度',
    'foundation.sub': '实时读取 grants.json、链上 3/5 多签余额、缺失治理文档以及 USD 与 BEM 换算偏差计算器。',
    'why.title': '五项核心可验证问题',
    'why.sub': '按日期与原始来源记录已验证、相互矛盾及待补充的一手核验结论。',
    'method.title': '验证方法与十个待解问题',
    'method.sub': '五类证明能力边界、三层核验流程、证据命名规范、生态对比、上线前重名核查及十个公开问题。',
    'footer.disclaimer': 'TapeTrust 是独立社区验证工具，非 TapeOut 官方产品。静态快照核验日期为 2026-12-09 与 2026-12-10。',
    'footer.apiLabel': 'JSON 数据接口:',
    'common.reverify': '实时复核',
    'common.search': '核验'
  }
};

export function getCurrentLang() {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    return saved === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export function applyTranslations(lang) {
  if (typeof document === 'undefined') return;
  const resolved = lang === 'zh' ? 'zh' : 'en';
  const dict = TRANSLATIONS[resolved] || TRANSLATIONS.en;

  document.documentElement.lang = resolved === 'zh' ? 'zh-CN' : 'en';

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
  });
}
