import site from '../data/site.json';
import shopsData from '../data/shops.json';
import menu from '../data/menu.json';
import business from '../data/business.json';
import reskilling from '../data/reskilling.json';

export { site, menu, business, reskilling };

const ALL_DAYS = ['月', '火', '水', '木', '金', '土', '日'];

// 「営業時間」「定休日」の内容が空欄なら、曜日・開店・閉店の欄から作る（表示と構造化データを一致させる）
export const shops = shopsData.shops.map((shop) => ({
  ...shop,
  info: shop.info.map((row) => {
    if (row.value) return row;
    if (row.label === '営業時間' && shop.opens && shop.closes) return { ...row, value: `${shop.opens}〜${shop.closes}` };
    if (row.label === '定休日' && shop.openDays.length > 0) {
      const closed = ALL_DAYS.filter((d) => !(shop.openDays as string[]).includes(d));
      return { ...row, value: closed.length ? closed.map((d) => `${d}曜日`).join('・') : 'なし' };
    }
    return row;
  }),
}));
export const company = site.company;
export const img = site.images;
export const links = site.links;

export const shopBySlug = (slug: string) => shops.find((s) => s.slug === slug);

export const fmtDate = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

export const mapEmbed = (q: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed&hl=ja`;
export const mapLink = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
