export interface ResidentialPropertyDetails {
  community?: {
    features?: string;
    security?: string;
    subdivision?: string;
  };
  construction?: {
    homeType?: string;
    propertySubtype?: string;
    materials?: string;
    foundation?: string;
    roof?: string;
    newConstruction?: string;
    yearBuilt?: string;
  };
  details?: {
    parcelNumber?: string;
    specialConditions?: string;
  };
  financial?: {
    pricePerSquareFoot?: string;
    annualTaxAmount?: string;
    dateOnMarket?: string;
  };
  interior?: {
    heating?: string;
    cooling?: string;
    appliances?: string;
    flooring?: string;
    hasBasement?: string;
    totalStructureArea?: string;
    totalInteriorLivableArea?: string;
  };
  location?: {
    region?: string;
  };
  lot?: {
    size?: string;
    features?: string;
  };
  property?: {
    parking?: {
      totalSpaces?: string;
      parkingFeatures?: string;
      coveredSpaces?: string;
    };
    levels?: string;
    stories?: string;
    exteriorFeatures?: string;
    fencing?: string;
  };
}

export interface CommercialPropertyDetails {
  construction?: {
    homeType?: string;
    propertySubtype?: string;
  };
  details?: {
    parcelNumber?: string;
    specialConditions?: string;
    subdivision?: string;
  };
  financial?: {
    annualTaxAmount?: string;
    dateOnMarket?: string;
  };
  location?: {
    region?: string;
  };
  lot?: {
    size?: string;
    features?: string;
  };
  property?: {
    fencing?: string;
    exteriorFeatures?: string;
  };
}

export interface ResidentialListing {
  agents?: Array<{ name: string; email?: string; phone?: string }>;
  archived?: boolean;
  bullets: string[];
  description?: string;
  galleryImages?: string[];
  href: string;
  id: string;
  imageSrc: string | null;
  location: string;
  mlsNumber?: string;
  office?: string;
  officePhone?: string;
  price: string;
  propertyDetails?: ResidentialPropertyDetails;
  title: string;
}

export interface CommercialListing {
  archived?: boolean;
  bullets: string[];
  description?: string;
  galleryImages?: string[];
  href: string;
  id: string;
  imageSrc: string | null;
  isLease?: boolean;
  leaseRate?: string;
  location: string;
  mlsNumber?: string;
  pdfFlyer?: string;
  price?: string;
  propertyDetails?: CommercialPropertyDetails;
  title: string;
}
