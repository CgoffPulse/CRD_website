export interface TeamMember {
  bioParagraphs: string[];
  email: string;
  imageAlt: string;
  /** Desktop: image on the right when true (alternating layout) */
  imageRight: boolean;
  imageSrc: string;
  name: string;
  phoneDisplay: string;
  phoneTel: string;
  role: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Hannah Cicioni",
    role: "Commercial Executive Broker / Owner",
    email: "hcicioni@crdred.com",
    phoneDisplay: "(479) 270-4982",
    phoneTel: "+14792704982",
    imageSrc: "/images/team/Hanna_Real_Estate.webp",
    imageAlt: "Hannah Cicioni",
    imageRight: false,
    bioParagraphs: [
      "With over 12 years of experience in commercial real estate and development, Hannah Cicioni is a seasoned leader in the Northwest Arkansas real estate landscape. As Co-Owner and Commercial Executive Broker of CRD Real Estate & Development, she has helped guide projects that support growth and revitalization across the region's downtown districts.",
      "Hannah's work spans adaptive re-use conversions for hospitality-driven developments, multi-tenant mixed-use redevelopments, and ground-up housing projects. She brings a strategic, execution-minded approach that helps investors, owners, and developers make confident decisions backed by real-world development experience.",
      "Deeply invested in the community—especially Downtown Rogers—Hannah is actively involved through multiple businesses and development projects, with a focus on long-term value and responsible growth.",
    ],
  },
  {
    name: "Jenna Gill",
    role: "Principal Broker / Owner",
    email: "jgill@crdred.com",
    phoneDisplay: "(479) 445-4501",
    phoneTel: "+14794454501",
    imageSrc: "/images/team/Jenna_Realestate_Agent.webp",
    imageAlt: "Jenna Gill",
    imageRight: true,
    bioParagraphs: [
      "Jenna Gill is Co-Owner and Principal Broker of CRD Real Estate & Development, bringing more than eight years of experience across residential and commercial real estate. A Northwest Arkansas resident for over 23 years, Jenna offers clients deep market knowledge paired with a calm, strategic approach to complex decisions.",
      "Before entering real estate, Jenna spent years as a high school teacher—an experience that shaped her patient communication style, attention to detail, and ability to guide people through unfamiliar processes with confidence.",
      "She is well-versed in the financing side of real estate and is known for being a thoughtful listener and problem solver. Jenna remains actively involved in the community and is passionate about helping clients make informed, successful real estate decisions.",
    ],
  },
  {
    name: "Rhonda Moore",
    role: "Executive Broker",
    email: "rhondamooresellsnwa@gmail.com",
    phoneDisplay: "(479) 530-0185",
    phoneTel: "+14795300185",
    imageSrc: "/images/team/Rhonda.JPG",
    imageAlt: "Rhonda Moore",
    imageRight: false,
    bioParagraphs: [
      "As a seventh-generation Arkansan, Rhonda Moore brings deep local knowledge, heritage, and dedication to every client relationship. Known for her exceptional communication skills and steady negotiating presence, Rhonda is both a trusted advisor and a relentless advocate who makes clients feel understood and supported throughout the process.",
      "Rhonda believes successful outcomes begin with truly understanding her clients—their goals, concerns, and long-term plans. From start to finish and beyond, she works diligently to anticipate needs, manage details, and make the experience as smooth and stress-free as possible.",
      "Clients often describe her as both warm and formidable—bringing heart, clarity, and strength to every transaction, no matter how large or complex.",
    ],
  },
  {
    name: "Max Teague",
    role: "Brokerage Associate",
    email: "mteague@crdred.com",
    phoneDisplay: "(479) 466-3000",
    phoneTel: "+14794663000",
    imageSrc: "/images/team/Max_teague_Realestate.webp",
    imageAlt: "Max Teague",
    imageRight: true,
    bioParagraphs: [
      "Max Teague is a native Arkansan with two decades of direct sales experience in the construction industry and has been a Realtor since 2013. He specializes in commercial and land development sales, while also supporting clients with residential acquisitions and sales when needs overlap.",
      "A sharpened negotiator, people-connector, and fierce advocate for his clients, Max brings clear communication and steady leadership to help clients move quickly and confidently in competitive situations.",
      "Outside of real estate, Max's greatest joy is being a father and raising his three boys.",
    ],
  },
  {
    name: "Megan Gage",
    role: "Brokerage Associate",
    email: "megan.gage29@gmail.com",
    phoneDisplay: "(479) 601-2211",
    phoneTel: "+14796012211",
    imageSrc: "/images/team/megan.JPEG",
    imageAlt: "Megan Gage",
    imageRight: false,
    bioParagraphs: [
      "Megan Gage is an emerging commercial real estate professional bringing over a decade of high-performance sales, marketing, and business development experience to the commercial market. Based in Fayetteville, Arkansas, Megan has spent her career mastering the art of the deal — closing more than $10+ million in contract negotiations, managing complex multi-family and residential portfolios, and building lasting client relationships.",
      "Now channeling that expertise into commercial real estate, Megan combines sharp market instincts with a proven track record of driving revenue growth and identifying high-value opportunities. Her background in strategic marketing, community sales management, and investor-focused real estate gives her a distinct edge in understanding both the numbers and the people behind every transaction.",
    ],
  },
  {
    name: "Katie Linder-Jesse",
    role: "Real Estate Broker",
    email: "katiejesse@gmail.com",
    phoneDisplay: "(479) 841-1143",
    phoneTel: "+14798411143",
    imageSrc: "/images/team/katie.jpg",
    imageAlt: "Katie Linder-Jesse",
    imageRight: true,
    bioParagraphs: [
      "Katie is a seasoned real estate agent and broker with more than 12 years of experience in Colorado and Arkansas across residential, luxury, vacant land, and commercial real estate. She brings a practical, business-focused approach to every client decision.",
      "Katie recently led the development and lease-up of a 33,000 square foot flex warehouse project in Northwest Arkansas. She also owns and manages short-term rental properties and has helped investors purchase and operate investment real estate, giving her firsthand insight into property operations and long-term growth.",
      "Katie helps clients navigate thoughtful, strategic real estate decisions whether purchasing a home, expanding a business, or building an investment portfolio. She serves buyers, sellers, and investors throughout Northwest Arkansas with clear communication and a commitment to relationship-driven service.",
    ],
  },
];
