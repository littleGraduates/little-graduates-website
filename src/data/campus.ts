import site from './site.json';
import { openingHoursSpecification } from './opening-hours';

export const mapEmbed = 'https://www.google.com/maps?cid=938176839927461007&output=embed';
export const directionsUrl = 'https://maps.app.goo.gl/EQ45HcH7gcGzt2Ny9';

/** Structured data for the campus. Every page that uses it shares one @id. */
export function campusSchema(type: 'Preschool' | 'ChildCare', description: string) {
  return {
    '@context': 'https://schema.org',
    '@id': 'https://thelittlegraduates.in/#campus',
    '@type': [type, 'LocalBusiness'],
    name: 'Little Graduates Early Learning Centre',
    alternateName: site.name,
    url: 'https://thelittlegraduates.in/',
    image: 'https://thelittlegraduates.in/media/hero/campus.jpg',
    foundingDate: '2024',
    telephone: '+919562440111',
    email: site.email,
    priceRange: '₹₹',
    description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Kattayil Road, Near Kaloor, Elamakara',
      addressLocality: 'Kochi',
      addressRegion: 'Kerala',
      postalCode: '682017',
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 10.0041698, longitude: 76.2909543 },
    hasMap: 'https://www.google.com/maps?cid=938176839927461007',
    areaServed: ['Kaloor', 'Elamakara', 'Kathrikadavu', 'Palarivattom', 'Kochi'],
    openingHoursSpecification,
  };
}

export function breadcrumbs(...trail: [name: string, path: string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: `https://thelittlegraduates.in${path}`,
    })),
  };
}
