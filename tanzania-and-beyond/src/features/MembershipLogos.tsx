import { ResponsiveImage } from './ResponsiveImage';

const associations = [
  { abbreviation: 'NTA', name: 'National Tour Association' },
  { abbreviation: 'TATO', name: 'Tanzania Association of Tour Operators' },
  { abbreviation: 'CATO', name: 'Canadian Association of Tour Operators' },
  { abbreviation: 'ATTA', name: 'African Travel & Tourism Association' },
  { abbreviation: 'ATA', name: 'Africa Tourism Association' },
] as const;

export function MembershipLogos() {
  const visibleAssociations = associations;
  return <ul className="membership-list" role="list">
    {visibleAssociations.map(({ abbreviation, name }) => {
      return <li key={abbreviation}>
        <ResponsiveImage src={`/media/membership-${abbreviation.toLowerCase()}.webp`} alt={name}
          width="180" height="64" loading="lazy" decoding="async" />
        <abbr title={name}>{abbreviation}</abbr>
      </li>;
    })}
  </ul>;
}
