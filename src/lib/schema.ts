// 検索エンジンやAIに店舗情報を伝える構造化データ（schema.org）
import { company, img, links, shops } from './data';

const DAY: Record<string, string> = { 月: 'Monday', 火: 'Tuesday', 水: 'Wednesday', 木: 'Thursday', 金: 'Friday', 土: 'Saturday', 日: 'Sunday' };

const intlTel = (tel: string) => `+81-${tel.replace(/^0/, '')}`;

const postalAddress = (address: string, postal: string) => {
  const m = address.match(/^(東京都)(.+?[市区])(.+)$/);
  return {
    '@type': 'PostalAddress',
    addressCountry: 'JP',
    ...(m ? { addressRegion: m[1], addressLocality: m[2], streetAddress: m[3] } : { streetAddress: address }),
    ...(postal && { postalCode: postal.replace('〒', '') }),
  };
};

export const buildJsonLd = (site: URL) => {
  const abs = (path: string) => new URL(path, site).href;
  const orgId = abs('/#organization');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: company.name,
        alternateName: company.nameEn,
        url: abs('/'),
        logo: abs(img.corpLogo),
        foundingDate: '2021-09-09',
        founder: { '@type': 'Person', name: company.ceo },
        telephone: intlTel(company.tel),
        address: postalAddress(company.address, company.postal),
        sameAs: [links.facebook, links.onlineshop],
      },
      ...shops.map((s) => ({
        '@type': s.schemaType || 'Store',
        '@id': abs(`/bakery/shops/${s.slug}/#shop`),
        name: s.name,
        ...(s.alternateNames?.length && { alternateName: s.alternateNames }),
        description: `${s.tagline}${s.description}`,
        url: abs(`/bakery/shops/${s.slug}/`),
        image: abs(s.photo),
        telephone: intlTel(s.tel),
        address: postalAddress(s.address, s.postal),
        parentOrganization: { '@id': orgId },
        ...(s.latitude && s.longitude && { geo: { '@type': 'GeoCoordinates', latitude: Number(s.latitude), longitude: Number(s.longitude) } }),
        ...(s.openDays?.length && s.opens && s.closes && {
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: s.openDays.map((d) => DAY[d]),
            opens: s.opens,
            closes: s.closes,
          },
        }),
        ...(s.schemaType !== 'Store' && { hasMenu: abs('/bakery/menu/') }),
        ...(s.schemaType === 'Restaurant' && { servesCuisine: 'サンドイッチ' }),
        ...(s.profiles?.length && { sameAs: s.profiles }),
      })),
    ],
  };
};
