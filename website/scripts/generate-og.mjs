import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { ImageResponse } = require('next/dist/compiled/@vercel/og/index.node.js');

const OUT_DIR = path.resolve(process.cwd(), 'public/og');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SITE_NAME = 'CN Android Optimizer';
const VERSION = '3.0.0';
const LAST_VERIFIED = '2026-12-25';

function makeElement(type, props, ...children) {
  const flat = children.flat().filter((c) => c !== null && c !== undefined && c !== false);
  return {
    type,
    props: {
      ...(props || {}),
      children: flat.length === 0 ? undefined : flat.length === 1 ? flat[0] : flat,
    },
  };
}

async function renderCard(filename, { kicker, title, subtitle, localeBadge, statusTag }) {
  const tree = makeElement(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#F5F7FA',
        color: '#171E26',
        padding: '56px 64px',
        fontFamily: 'sans-serif',
      },
    },
    makeElement(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '2px solid #D8E0E8',
          paddingBottom: '24px',
        },
      },
      makeElement(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: '16px' } },
        makeElement(
          'div',
          {
            style: {
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: '#182028',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#22A677',
              fontSize: '20px',
              fontWeight: 700,
            },
          },
          'OK'
        ),
        makeElement('div', { style: { display: 'flex', fontSize: '24px', fontWeight: 700 } }, SITE_NAME)
      ),
      makeElement(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
        makeElement(
          'div',
          {
            style: {
              display: 'flex',
              padding: '6px 14px',
              borderRadius: '6px',
              backgroundColor: '#E3F5EE',
              border: '1px solid #95D5BC',
              color: '#156347',
              fontSize: '18px',
              fontWeight: 700,
            },
          },
          statusTag
        ),
        makeElement(
          'div',
          {
            style: {
              display: 'flex',
              padding: '6px 14px',
              borderRadius: '6px',
              backgroundColor: '#EBF0F5',
              border: '1px solid #C8D2DC',
              color: '#34414F',
              fontSize: '18px',
              fontWeight: 700,
            },
          },
          localeBadge
        )
      )
    ),
    makeElement(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: '18px' } },
      makeElement(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: '20px',
            fontWeight: 700,
            color: '#197554',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          },
        },
        kicker
      ),
      makeElement(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: '52px',
            fontWeight: 700,
            lineHeight: 1.12,
            maxWidth: '980px',
            color: '#171E26',
          },
        },
        title
      ),
      makeElement(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: '24px',
            lineHeight: 1.45,
            color: '#465463',
            maxWidth: '940px',
          },
        },
        subtitle
      )
    ),
    makeElement(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '2px solid #D8E0E8',
          paddingTop: '22px',
          fontSize: '19px',
          color: '#465463',
        },
      },
      makeElement(
        'div',
        { style: { display: 'flex', gap: '24px' } },
        makeElement('span', { style: { display: 'flex' } }, '0 Root'),
        makeElement('span', { style: { display: 'flex' } }, 'Just Chat'),
        makeElement('span', { style: { display: 'flex' } }, 'Session log'),
        makeElement('span', { style: { display: 'flex' } }, 'Read-back checks')
      ),
      makeElement(
        'div',
        { style: { display: 'flex', fontWeight: 700, color: '#171E26' } },
        `v${VERSION} · ${LAST_VERIFIED}`
      )
    )
  );

  const response = new ImageResponse(tree, { width: 1200, height: 630 });
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

const localeCards = [
  { code: 'en', badge: 'EN + 7 LANGS', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'vi', badge: 'VI · TIENG VIET', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'zh', badge: 'ZH-HANS', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'es', badge: 'ES · ESPANOL', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'pt', badge: 'PT · PORTUGUES', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'ru', badge: 'RU', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'id', badge: 'ID · INDONESIA', title: 'Fix your imported Chinese Android phone just by chatting.' },
  { code: 'ar', badge: 'AR · RTL', title: 'Fix your imported Chinese Android phone just by chatting.' },
];

for (const item of localeCards) {
  await renderCard(`home-${item.code}.png`, {
    kicker: `OPEN-SOURCE AI AGENT SKILL · ${item.code.toUpperCase()}`,
    title: item.title,
    subtitle:
      'Install in 10 seconds. Fix WhatsApp, banking alerts, Gemini voice & battery drain on OriginOS, ColorOS, HyperOS & MagicOS.',
    localeBadge: item.badge,
    statusTag: 'NO ROOT · SESSION LOG',
  });
}

const oemCards = [
  {
    slug: 'vivo-originos',
    brand: 'vivo & iQOO',
    os: 'OriginOS 4 / 5 / 6 CN',
    family: 'VIVO_ORIGINOS',
    status: 'VERIFIED',
    redZoneCount: 12,
  },
  {
    slug: 'oppo-coloros',
    brand: 'OPPO, OnePlus & realme',
    os: 'ColorOS 14 to 17 CN',
    family: 'OPPO_COLOROS',
    status: 'BETA',
    redZoneCount: 11,
  },
  {
    slug: 'xiaomi-hyperos',
    brand: 'Xiaomi, Redmi & POCO',
    os: 'HyperOS 1 / 2 / 3 CN',
    family: 'XIAOMI_HYPEROS',
    status: 'BETA',
    redZoneCount: 11,
  },
  {
    slug: 'honor-magicos',
    brand: 'HONOR',
    os: 'MagicOS 8 / 9 / 10 CN',
    family: 'HONOR_MAGICOS',
    status: 'BETA',
    redZoneCount: 9,
  },
  {
    slug: 'generic-aosp',
    brand: 'Nubia, RedMagic, Lenovo ZUI & Meizu',
    os: 'Generic CN AOSP (Android 12 to 17)',
    family: 'GENERIC_AOSP',
    status: 'FALLBACK',
    redZoneCount: 8,
  },
];

for (const oem of oemCards) {
  await renderCard(`oem-${oem.slug}.png`, {
    kicker: `OEM TECHNICAL PROFILE · ${oem.family}`,
    title: `${oem.brand} (${oem.os})`,
    subtitle: `ADB prerequisites, Red-Zone denylist (${oem.redZoneCount} protected packages), honest limits, and manual UI checklist.`,
    localeBadge: '8 LANGS',
    statusTag: oem.status,
  });
}

console.log(`[OK] Generated ${localeCards.length + oemCards.length} static 1200x630 PNG cards in public/og/`);
