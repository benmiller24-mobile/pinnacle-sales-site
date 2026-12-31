// Pinnacle Sales team. One source for the About page team grid and the
// homepage team strip, so a title, territory or bio is changed in one place.
export interface TeamMember {
  slug: string;
  name: string;
  title: string;
  territory: string;
  email: string;
  photo: string;
  bio: string;
  /** Personal LinkedIn profile. Shown only when the person has supplied one. */
  linkedin?: string;
}

export const team: TeamMember[] = [
  {
    slug: 'scott-miller',
    name: 'Scott Miller',
    title: 'Principal',
    territory: 'AZ, ID, MT, NM',
    email: 'scott@pinnaclesales.biz',
    photo: '/images/team/scott-miller.jpg',
    bio: "Has led Pinnacle Sales as Principal since 2001. Before that he spent 24 years designing and selling kitchens (1977–2001), managed Kitchens at the Denver, and founded and owned kitchen cabinetry showrooms in Chicago's northwest suburbs from the late 1980s to the early 1990s. Based in Rio Verde, Arizona.",
  },
  {
    slug: 'ben-miller',
    name: 'Ben Miller',
    title: 'Partner',
    territory: 'CA, UT, NV',
    email: 'ben@pinnaclesales.biz',
    photo: '/images/team/ben-miller.jpg',
    bio: 'Joined Pinnacle in 2003 and built its newer Western territories from the ground up. Since 2021 he has also led European Kitchen Distributors, Pronorm’s exclusive U.S. distributor. MBA, University of Denver. Based in Ladera Ranch, California.',
    linkedin: 'https://www.linkedin.com/in/benjaminmiller-ca/',
  },
  {
    slug: 'kara-hayes',
    name: 'Kara Hayes',
    title: 'Territory Sales & Marketing Manager',
    territory: 'CO',
    email: 'kara@pinnaclesales.biz',
    photo: '/images/team/kara-hayes.jpg',
    bio: 'An award-winning kitchen and bath designer who has designed with and sold WW Wood cabinetry since 2018, most recently specifying Shiloh and Eclipse at Melton Design Build in Boulder. Villanova business graduate with a professional NKBA certificate. Based in Lafayette, Colorado.',
  },
  {
    slug: 'gillian-patriquin',
    name: 'Gillian Patriquin',
    title: 'Dealer & Training Specialist',
    territory: 'All Territories | Northern CO',
    email: 'gillian@pinnaclesales.biz',
    photo: '/images/team/gillian-patriquin.jpg',
    bio: "Pinnacle's dealer and training specialist, with a background in interior and cabinetry design. Brings more than a decade of retail management at The Home Depot plus operations management experience at Fastenal. Based in Erie, Colorado.",
  },
  {
    slug: 'josh-polvogt',
    name: 'Josh Polvogt',
    title: 'Territory Sales & Marketing Manager',
    territory: 'WA, OR',
    email: 'josh@pinnaclesales.biz',
    photo: '/images/team/josh-polvogt.jpg',
    bio: 'Joined Pinnacle in 2025 after more than 15 years designing and selling cabinetry in the Portland market, including Parr Cabinet Design Center, Contract Furnishings Mart, and Huntwood Custom Cabinets. Based in Gladstone, Oregon.',
  },
];
