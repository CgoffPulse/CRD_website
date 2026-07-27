"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  CommercialPropertyDetails,
  ResidentialPropertyDetails,
} from "../types/listings";

interface PropertyDetailsFormProps {
  defaultValue?: ResidentialPropertyDetails | CommercialPropertyDetails;
  name?: string;
  onChange?: (json: string) => void;
  type: "residential" | "commercial";
}

/* -------------------------------------------------------------------------
 * Form state shapes
 * ---------------------------------------------------------------------- */

interface InteriorState {
  appliances: string;
  cooling: string;
  flooring: string;
  hasBasement: string;
  heating: string;
  totalInteriorLivableArea: string;
  totalStructureArea: string;
}

interface PropertyState {
  exteriorFeatures: string;
  fencing: string;
  levels: string;
  parkingCoveredSpaces: string;
  parkingFeatures: string;
  parkingTotalSpaces: string;
  stories: string;
}

interface LotState {
  features: string;
  size: string;
}

interface DetailsState {
  parcelNumber: string;
  specialConditions: string;
  specialConditionsOther: string;
}

interface ConstructionState {
  foundation: string;
  homeType: string;
  materials: string;
  newConstruction: string;
  propertySubtype: string;
  roof: string;
  yearBuilt: string;
}

interface CommunityState {
  features: string;
  security: string;
  subdivision: string;
}

interface LocationState {
  region: string;
}

interface FinancialState {
  annualTaxAmount: string;
  dateOnMarket: string;
  pricePerSquareFoot: string;
}

interface CommercialPropertyState {
  exteriorFeatures: string;
  fencing: string;
}

interface CommercialDetailsState extends DetailsState {
  subdivision: string;
}

interface CommercialConstructionState {
  homeType: string;
  propertySubtype: string;
}

interface CommercialFinancialState {
  annualTaxAmount: string;
  dateOnMarket: string;
}

interface ResidentialFormState {
  community: CommunityState;
  construction: ConstructionState;
  details: DetailsState;
  financial: FinancialState;
  interior: InteriorState;
  location: LocationState;
  lot: LotState;
  property: PropertyState;
}

interface CommercialFormState {
  construction: CommercialConstructionState;
  details: CommercialDetailsState;
  financial: CommercialFinancialState;
  location: LocationState;
  lot: LotState;
  property: CommercialPropertyState;
}

/* -------------------------------------------------------------------------
 * Collapsible sections
 * ---------------------------------------------------------------------- */

type SectionEntry = [id: string, section: object | undefined];

function residentialSectionEntries(
  res: ResidentialPropertyDetails
): SectionEntry[] {
  return [
    ["interior", res.interior],
    ["property", res.property],
    ["lot", res.lot],
    ["details", res.details],
    ["construction", res.construction],
    ["community", res.community],
    ["location", res.location],
    ["financial", res.financial],
  ];
}

function commercialSectionEntries(
  com: CommercialPropertyDetails
): SectionEntry[] {
  return [
    ["lot", com.lot],
    ["property", com.property],
    ["details", com.details],
    ["construction", com.construction],
    ["location", com.location],
    ["financial", com.financial],
  ];
}

// Sections that already contain saved data start expanded
function getInitiallyOpenSections(
  type: "residential" | "commercial",
  defaultValue?: ResidentialPropertyDetails | CommercialPropertyDetails
): Set<string> {
  const sections = new Set<string>();

  if (!defaultValue) {
    return sections;
  }

  const entries =
    type === "residential"
      ? residentialSectionEntries(defaultValue as ResidentialPropertyDetails)
      : commercialSectionEntries(defaultValue as CommercialPropertyDetails);

  for (const [sectionId, section] of entries) {
    if (section && Object.keys(section).length > 0) {
      sections.add(sectionId);
    }
  }

  return sections;
}

/* -------------------------------------------------------------------------
 * defaultValue -> form state
 * ---------------------------------------------------------------------- */

function asText(value?: string): string {
  return value ?? "";
}

function toInteriorState(
  interior: NonNullable<ResidentialPropertyDetails["interior"]>
): InteriorState {
  return {
    heating: asText(interior.heating),
    cooling: asText(interior.cooling),
    appliances: asText(interior.appliances),
    flooring: asText(interior.flooring),
    hasBasement: asText(interior.hasBasement),
    totalStructureArea: asText(interior.totalStructureArea),
    totalInteriorLivableArea: asText(interior.totalInteriorLivableArea),
  };
}

function toPropertyState(
  property: NonNullable<ResidentialPropertyDetails["property"]>
): PropertyState {
  return {
    parkingTotalSpaces: asText(property.parking?.totalSpaces),
    parkingFeatures: asText(property.parking?.parkingFeatures),
    parkingCoveredSpaces: asText(property.parking?.coveredSpaces),
    levels: asText(property.levels),
    stories: asText(property.stories),
    exteriorFeatures: asText(property.exteriorFeatures),
    fencing: asText(property.fencing),
  };
}

function toLotState(
  lot: NonNullable<ResidentialPropertyDetails["lot"]>
): LotState {
  return {
    size: asText(lot.size),
    features: asText(lot.features),
  };
}

// "Other" is stored as the free-text value, so re-split it for the form
function toDetailsState(
  details: NonNullable<ResidentialPropertyDetails["details"]>
): DetailsState {
  const specialConditions = asText(details.specialConditions);
  const isOther =
    specialConditions &&
    specialConditions !== "None" &&
    specialConditions !== "Other";

  return {
    parcelNumber: asText(details.parcelNumber),
    specialConditions: isOther ? "Other" : specialConditions,
    specialConditionsOther: isOther ? specialConditions : "",
  };
}

function toConstructionState(
  construction: NonNullable<ResidentialPropertyDetails["construction"]>
): ConstructionState {
  return {
    homeType: asText(construction.homeType),
    propertySubtype: asText(construction.propertySubtype),
    materials: asText(construction.materials),
    foundation: asText(construction.foundation),
    roof: asText(construction.roof),
    newConstruction: asText(construction.newConstruction),
    yearBuilt: asText(construction.yearBuilt),
  };
}

function toCommunityState(
  community: NonNullable<ResidentialPropertyDetails["community"]>
): CommunityState {
  return {
    features: asText(community.features),
    security: asText(community.security),
    subdivision: asText(community.subdivision),
  };
}

function toFinancialState(
  financial: NonNullable<ResidentialPropertyDetails["financial"]>
): FinancialState {
  return {
    pricePerSquareFoot: asText(financial.pricePerSquareFoot),
    annualTaxAmount: asText(financial.annualTaxAmount),
    dateOnMarket: asText(financial.dateOnMarket),
  };
}

interface ResidentialSetters {
  setCommunity: (value: CommunityState) => void;
  setConstruction: (value: ConstructionState) => void;
  setDetails: (value: DetailsState) => void;
  setFinancial: (value: FinancialState) => void;
  setInterior: (value: InteriorState) => void;
  setLocation: (value: LocationState) => void;
  setLot: (value: LotState) => void;
  setProperty: (value: PropertyState) => void;
}

function applyResidentialDefaults(
  res: ResidentialPropertyDetails,
  setters: ResidentialSetters
) {
  if (res.interior) {
    setters.setInterior(toInteriorState(res.interior));
  }
  if (res.property) {
    setters.setProperty(toPropertyState(res.property));
  }
  if (res.lot) {
    setters.setLot(toLotState(res.lot));
  }
  if (res.details) {
    setters.setDetails(toDetailsState(res.details));
  }
  if (res.construction) {
    setters.setConstruction(toConstructionState(res.construction));
  }
  if (res.community) {
    setters.setCommunity(toCommunityState(res.community));
  }
  if (res.location) {
    setters.setLocation({ region: asText(res.location.region) });
  }
  if (res.financial) {
    setters.setFinancial(toFinancialState(res.financial));
  }
}

interface CommercialSetters {
  setCommercialConstruction: (value: CommercialConstructionState) => void;
  setCommercialDetails: (value: CommercialDetailsState) => void;
  setCommercialFinancial: (value: CommercialFinancialState) => void;
  setCommercialLocation: (value: LocationState) => void;
  setCommercialProperty: (value: CommercialPropertyState) => void;
  setLot: (value: LotState) => void;
}

function applyCommercialDefaults(
  com: CommercialPropertyDetails,
  setters: CommercialSetters
) {
  if (com.property) {
    setters.setCommercialProperty({
      fencing: asText(com.property.fencing),
      exteriorFeatures: asText(com.property.exteriorFeatures),
    });
  }
  if (com.details) {
    setters.setCommercialDetails({
      ...toDetailsState(com.details),
      subdivision: asText(com.details.subdivision),
    });
  }
  if (com.construction) {
    setters.setCommercialConstruction({
      homeType: asText(com.construction.homeType),
      propertySubtype: asText(com.construction.propertySubtype),
    });
  }
  if (com.location) {
    setters.setCommercialLocation({ region: asText(com.location.region) });
  }
  if (com.financial) {
    setters.setCommercialFinancial({
      annualTaxAmount: asText(com.financial.annualTaxAmount),
      dateOnMarket: asText(com.financial.dateOnMarket),
    });
  }
  if (com.lot) {
    setters.setLot(toLotState(com.lot));
  }
}

/* -------------------------------------------------------------------------
 * form state -> saved property details
 * ---------------------------------------------------------------------- */

// Keep only the filled-in fields; returns undefined when the section is empty
function compactSection<T extends object>(values: T): Partial<T> | undefined {
  const result: Partial<T> = {};

  for (const key of Object.keys(values) as Array<keyof T>) {
    const value = values[key];
    if (value) {
      result[key] = value;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

// "Other" is saved as the free-text value; "None" is not saved at all
function resolveSpecialConditions(details: DetailsState): string | undefined {
  if (details.specialConditions === "Other" && details.specialConditionsOther) {
    return details.specialConditionsOther;
  }
  if (details.specialConditions !== "None") {
    return details.specialConditions;
  }
  return;
}

function buildDetailsSection(
  details: DetailsState
): ResidentialPropertyDetails["details"] {
  if (!(details.parcelNumber || details.specialConditions)) {
    return;
  }

  const section: NonNullable<ResidentialPropertyDetails["details"]> = {};

  if (details.parcelNumber) {
    section.parcelNumber = details.parcelNumber;
  }
  if (details.specialConditions) {
    const specialConditions = resolveSpecialConditions(details);
    if (specialConditions !== undefined) {
      section.specialConditions = specialConditions;
    }
  }

  return section;
}

function buildCommercialDetailsSection(
  details: CommercialDetailsState
): CommercialPropertyDetails["details"] {
  if (
    !(details.parcelNumber || details.specialConditions || details.subdivision)
  ) {
    return;
  }

  const section: NonNullable<CommercialPropertyDetails["details"]> =
    buildDetailsSection(details) ?? {};

  if (details.subdivision) {
    section.subdivision = details.subdivision;
  }

  return section;
}

function buildPropertySection(
  property: PropertyState
): ResidentialPropertyDetails["property"] {
  const parking = compactSection({
    totalSpaces: property.parkingTotalSpaces,
    parkingFeatures: property.parkingFeatures,
    coveredSpaces: property.parkingCoveredSpaces,
  });
  const rest = compactSection({
    levels: property.levels,
    stories: property.stories,
    exteriorFeatures: property.exteriorFeatures,
    fencing: property.fencing,
  });

  if (!(parking || rest)) {
    return;
  }

  return { ...(parking ? { parking } : {}), ...rest };
}

function buildResidentialDetails(
  state: ResidentialFormState
): ResidentialPropertyDetails {
  const res: ResidentialPropertyDetails = {};

  const interior = compactSection(state.interior);
  if (interior) {
    res.interior = interior;
  }

  const property = buildPropertySection(state.property);
  if (property) {
    res.property = property;
  }

  const lot = compactSection(state.lot);
  if (lot) {
    res.lot = lot;
  }

  const details = buildDetailsSection(state.details);
  if (details) {
    res.details = details;
  }

  const construction = compactSection(state.construction);
  if (construction) {
    res.construction = construction;
  }

  const community = compactSection(state.community);
  if (community) {
    res.community = community;
  }

  if (state.location.region) {
    res.location = { region: state.location.region };
  }

  const financial = compactSection(state.financial);
  if (financial) {
    res.financial = financial;
  }

  return res;
}

function buildCommercialDetails(
  state: CommercialFormState
): CommercialPropertyDetails {
  const com: CommercialPropertyDetails = {};

  const lot = compactSection(state.lot);
  if (lot) {
    com.lot = lot;
  }

  const property = compactSection(state.property);
  if (property) {
    com.property = property;
  }

  const details = buildCommercialDetailsSection(state.details);
  if (details) {
    com.details = details;
  }

  const construction = compactSection(state.construction);
  if (construction) {
    com.construction = construction;
  }

  if (state.location.region) {
    com.location = { region: state.location.region };
  }

  const financial = compactSection(state.financial);
  if (financial) {
    com.financial = financial;
  }

  return com;
}

/* -------------------------------------------------------------------------
 * Presentational pieces
 * ---------------------------------------------------------------------- */

function SectionHeader({
  id,
  title,
  isOpen,
  onToggle,
}: {
  id: string;
  title: string;
  isOpen: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-gray-100 p-3 transition-colors hover:bg-gray-200"
      onClick={() => {
        onToggle(id);
      }}
      type="button"
    >
      <span className="font-semibold text-sm">{title}</span>
      <span className="text-lg">{isOpen ? "−" : "+"}</span>
    </button>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
  placeholder = "Select...",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <select
      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:font-medium file:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      id={id}
      onChange={(e) => {
        onChange(e.target.value);
      }}
      value={value}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

export function PropertyDetailsForm({
  type,
  defaultValue,
  onChange,
  name = "propertyDetails",
}: PropertyDetailsFormProps) {
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);

  // Update ref when onChange changes, but don't trigger re-renders
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  // Residential state
  const [interior, setInterior] = useState({
    heating: "",
    cooling: "",
    appliances: "",
    flooring: "",
    hasBasement: "",
    totalStructureArea: "",
    totalInteriorLivableArea: "",
  });

  const [property, setProperty] = useState({
    parkingTotalSpaces: "",
    parkingFeatures: "",
    parkingCoveredSpaces: "",
    levels: "",
    stories: "",
    exteriorFeatures: "",
    fencing: "",
  });

  const [lot, setLot] = useState({
    size: "",
    features: "",
  });

  const [details, setDetails] = useState({
    parcelNumber: "",
    specialConditions: "",
    specialConditionsOther: "",
  });

  const [construction, setConstruction] = useState({
    homeType: "",
    propertySubtype: "",
    materials: "",
    foundation: "",
    roof: "",
    newConstruction: "",
    yearBuilt: "",
  });

  const [community, setCommunity] = useState({
    features: "",
    security: "",
    subdivision: "",
  });

  const [location, setLocation] = useState({
    region: "",
  });

  const [financial, setFinancial] = useState({
    pricePerSquareFoot: "",
    annualTaxAmount: "",
    dateOnMarket: "",
  });

  // Commercial state (simpler)
  const [commercialProperty, setCommercialProperty] = useState({
    fencing: "",
    exteriorFeatures: "",
  });

  const [commercialDetails, setCommercialDetails] = useState({
    parcelNumber: "",
    specialConditions: "",
    specialConditionsOther: "",
    subdivision: "",
  });

  const [commercialConstruction, setCommercialConstruction] = useState({
    homeType: "",
    propertySubtype: "",
  });

  const [commercialLocation, setCommercialLocation] = useState({
    region: "",
  });

  const [commercialFinancial, setCommercialFinancial] = useState({
    annualTaxAmount: "",
    dateOnMarket: "",
  });

  // Collapsible sections state - open sections that have data
  const [openSections, setOpenSections] = useState<Set<string>>(() =>
    getInitiallyOpenSections(type, defaultValue)
  );

  const toggleSection = (section: string) => {
    const newOpen = new Set(openSections);
    if (newOpen.has(section)) {
      newOpen.delete(section);
    } else {
      newOpen.add(section);
    }
    setOpenSections(newOpen);
  };

  // Initialize from defaultValue
  useEffect(() => {
    if (!defaultValue) {
      return;
    }

    if (type === "residential") {
      applyResidentialDefaults(defaultValue as ResidentialPropertyDetails, {
        setInterior,
        setProperty,
        setLot,
        setDetails,
        setConstruction,
        setCommunity,
        setLocation,
        setFinancial,
      });
    } else {
      applyCommercialDefaults(defaultValue as CommercialPropertyDetails, {
        setCommercialProperty,
        setCommercialDetails,
        setCommercialConstruction,
        setCommercialLocation,
        setCommercialFinancial,
        setLot,
      });
    }
  }, [defaultValue, type]);

  // Convert state to JSON and call onChange
  useEffect(() => {
    const json =
      type === "residential"
        ? buildResidentialDetails({
            interior,
            property,
            lot,
            details,
            construction,
            community,
            location,
            financial,
          })
        : buildCommercialDetails({
            lot,
            property: commercialProperty,
            details: commercialDetails,
            construction: commercialConstruction,
            location: commercialLocation,
            financial: commercialFinancial,
          });

    const jsonString = JSON.stringify(json);
    if (hiddenInputRef.current) {
      hiddenInputRef.current.value = jsonString;
    }
    onChangeRef.current?.(jsonString);
  }, [
    type,
    interior,
    property,
    lot,
    details,
    construction,
    community,
    location,
    financial,
    commercialProperty,
    commercialDetails,
    commercialConstruction,
    commercialLocation,
    commercialFinancial,
  ]);

  return (
    <div className="space-y-4">
      <input id={name} name={name} ref={hiddenInputRef} type="hidden" />
      <Label>Facts & Features</Label>
      <p className="mb-4 text-muted-foreground text-xs">
        Fill in the property details below. All fields are optional.
      </p>

      {type === "residential" ? (
        <>
          {/* Interior Section */}
          <div className="space-y-2">
            <SectionHeader
              id="interior"
              isOpen={openSections.has("interior")}
              onToggle={toggleSection}
              title="Interior"
            />
            {openSections.has("interior") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="heating">Heating</Label>
                    <Select
                      id="heating"
                      onChange={(value) => {
                        setInterior({ ...interior, heating: value });
                      }}
                      options={[
                        "Central",
                        "Ductless",
                        "Electric",
                        "Gas",
                        "Heat Pump",
                        "Radiant",
                        "Other",
                      ]}
                      value={interior.heating}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cooling">Cooling</Label>
                    <Select
                      id="cooling"
                      onChange={(value) => {
                        setInterior({ ...interior, cooling: value });
                      }}
                      options={[
                        "Central Air",
                        "Ductless",
                        "Window Units",
                        "Other",
                      ]}
                      value={interior.cooling}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="appliances">Appliances</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="appliances"
                    onChange={(e) => {
                      setInterior({ ...interior, appliances: e.target.value });
                    }}
                    placeholder="e.g., Included: Dryer, Electric Range, Refrigerator"
                    value={interior.appliances}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="flooring">Flooring</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="flooring"
                    onChange={(e) => {
                      setInterior({ ...interior, flooring: e.target.value });
                    }}
                    placeholder="e.g., Laminate, Hardwood, Carpet"
                    value={interior.flooring}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="hasBasement">Has Basement</Label>
                    <Select
                      id="hasBasement"
                      onChange={(value) => {
                        setInterior({ ...interior, hasBasement: value });
                      }}
                      options={["Yes", "No", "Crawl Space"]}
                      value={interior.hasBasement}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalStructureArea">
                      Total Structure Area
                    </Label>
                    <Input
                      className="bg-background text-foreground"
                      id="totalStructureArea"
                      onChange={(e) => {
                        setInterior({
                          ...interior,
                          totalStructureArea: e.target.value,
                        });
                      }}
                      placeholder="e.g., 850"
                      value={interior.totalStructureArea}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalInteriorLivableArea">
                    Total Interior Livable Area
                  </Label>
                  <Input
                    className="bg-background text-foreground"
                    id="totalInteriorLivableArea"
                    onChange={(e) => {
                      setInterior({
                        ...interior,
                        totalInteriorLivableArea: e.target.value,
                      });
                    }}
                    placeholder="e.g., 850 sqft"
                    value={interior.totalInteriorLivableArea}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Property Section */}
          <div className="space-y-2">
            <SectionHeader
              id="property"
              isOpen={openSections.has("property")}
              onToggle={toggleSection}
              title="Property"
            />
            {openSections.has("property") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label>Parking</Label>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="parkingTotalSpaces">Total Spaces</Label>
                      <Input
                        className="bg-background text-foreground"
                        id="parkingTotalSpaces"
                        onChange={(e) => {
                          setProperty({
                            ...property,
                            parkingTotalSpaces: e.target.value,
                          });
                        }}
                        placeholder="e.g., 1"
                        value={property.parkingTotalSpaces}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="parkingFeatures">Parking Features</Label>
                      <Input
                        className="bg-background text-foreground"
                        id="parkingFeatures"
                        onChange={(e) => {
                          setProperty({
                            ...property,
                            parkingFeatures: e.target.value,
                          });
                        }}
                        placeholder="e.g., Attached Carport"
                        value={property.parkingFeatures}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="parkingCoveredSpaces">
                        Covered Spaces
                      </Label>
                      <Input
                        className="bg-background text-foreground"
                        id="parkingCoveredSpaces"
                        onChange={(e) => {
                          setProperty({
                            ...property,
                            parkingCoveredSpaces: e.target.value,
                          });
                        }}
                        placeholder="e.g., 1"
                        value={property.parkingCoveredSpaces}
                      />
                    </div>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="levels">Levels</Label>
                    <Select
                      id="levels"
                      onChange={(value) => {
                        setProperty({ ...property, levels: value });
                      }}
                      options={["One", "Two", "Three", "Multi-Level"]}
                      value={property.levels}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stories">Stories</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="stories"
                      onChange={(e) => {
                        setProperty({ ...property, stories: e.target.value });
                      }}
                      placeholder="e.g., 1"
                      value={property.stories}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exteriorFeatures">Exterior Features</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="exteriorFeatures"
                    onChange={(e) => {
                      setProperty({
                        ...property,
                        exteriorFeatures: e.target.value,
                      });
                    }}
                    placeholder="e.g., Gravel Driveway, Covered, Patio"
                    value={property.exteriorFeatures}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fencing">Fencing</Label>
                  <Select
                    id="fencing"
                    onChange={(value) => {
                      setProperty({ ...property, fencing: value });
                    }}
                    options={["None", "Partial", "Full", "Other"]}
                    value={property.fencing}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Lot Section */}
          <div className="space-y-2">
            <SectionHeader
              id="lot"
              isOpen={openSections.has("lot")}
              onToggle={toggleSection}
              title="Lot"
            />
            {openSections.has("lot") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="lotSize">Size</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="lotSize"
                    onChange={(e) => {
                      setLot({ ...lot, size: e.target.value });
                    }}
                    placeholder="e.g., 5,662.8 Square Feet"
                    value={lot.size}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lotFeatures">Features</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="lotFeatures"
                    onChange={(e) => {
                      setLot({ ...lot, features: e.target.value });
                    }}
                    placeholder="e.g., Near Park, Sloped"
                    value={lot.features}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-2">
            <SectionHeader
              id="details"
              isOpen={openSections.has("details")}
              onToggle={toggleSection}
              title="Details"
            />
            {openSections.has("details") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="parcelNumber">Parcel Number</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="parcelNumber"
                    onChange={(e) => {
                      setDetails({ ...details, parcelNumber: e.target.value });
                    }}
                    placeholder="e.g., 1505163000"
                    value={details.parcelNumber}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialConditions">Special Conditions</Label>
                  <Select
                    id="specialConditions"
                    onChange={(value) => {
                      setDetails({
                        ...details,
                        specialConditions: value,
                        specialConditionsOther:
                          value === "Other"
                            ? details.specialConditionsOther
                            : "",
                      });
                    }}
                    options={["None", "Other"]}
                    value={details.specialConditions}
                  />
                  <AnimatePresence>
                    {details.specialConditions === "Other" && (
                      <motion.div
                        animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        style={{ overflow: "hidden" }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <Input
                          className="bg-background text-foreground"
                          id="specialConditionsOther"
                          onChange={(e) => {
                            setDetails({
                              ...details,
                              specialConditionsOther: e.target.value,
                            });
                          }}
                          placeholder="Enter special condition"
                          required
                          value={details.specialConditionsOther}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>

          {/* Construction Section */}
          <div className="space-y-2">
            <SectionHeader
              id="construction"
              isOpen={openSections.has("construction")}
              onToggle={toggleSection}
              title="Construction"
            />
            {openSections.has("construction") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="homeType">Home Type</Label>
                    <Select
                      id="homeType"
                      onChange={(value) => {
                        setConstruction({ ...construction, homeType: value });
                      }}
                      options={[
                        "Single Family",
                        "MultiFamily",
                        "Condo",
                        "Townhouse",
                        "MobileManufactured",
                        "Unimproved Land",
                        "Mixed Use Office",
                        "Other",
                      ]}
                      value={construction.homeType}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="propertySubtype">Property Subtype</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="propertySubtype"
                      onChange={(e) => {
                        setConstruction({
                          ...construction,
                          propertySubtype: e.target.value,
                        });
                      }}
                      placeholder="e.g., Manufactured Home, Single Family Residence"
                      value={construction.propertySubtype}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="materials">Materials</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="materials"
                    onChange={(e) => {
                      setConstruction({
                        ...construction,
                        materials: e.target.value,
                      });
                    }}
                    placeholder="e.g., Wood Siding"
                    value={construction.materials}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="foundation">Foundation</Label>
                    <Select
                      id="foundation"
                      onChange={(value) => {
                        setConstruction({ ...construction, foundation: value });
                      }}
                      options={[
                        "Crawlspace",
                        "Slab",
                        "Basement",
                        "Block",
                        "Other",
                      ]}
                      value={construction.foundation}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="roof">Roof</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="roof"
                      onChange={(e) => {
                        setConstruction({
                          ...construction,
                          roof: e.target.value,
                        });
                      }}
                      placeholder="e.g., Architectural, Shingle"
                      value={construction.roof}
                    />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="newConstruction">New Construction</Label>
                    <Select
                      id="newConstruction"
                      onChange={(value) => {
                        setConstruction({
                          ...construction,
                          newConstruction: value,
                        });
                      }}
                      options={["Yes", "No"]}
                      value={construction.newConstruction}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yearBuilt">Year Built</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="yearBuilt"
                      onChange={(e) => {
                        setConstruction({
                          ...construction,
                          yearBuilt: e.target.value,
                        });
                      }}
                      placeholder="e.g., 1970"
                      value={construction.yearBuilt}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Community Section */}
          <div className="space-y-2">
            <SectionHeader
              id="community"
              isOpen={openSections.has("community")}
              onToggle={toggleSection}
              title="Community & HOA"
            />
            {openSections.has("community") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="communityFeatures">Features</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="communityFeatures"
                    onChange={(e) => {
                      setCommunity({ ...community, features: e.target.value });
                    }}
                    placeholder="e.g., Clubhouse, Fitness, Playground, Pool"
                    value={community.features}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="security">Security</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="security"
                    onChange={(e) => {
                      setCommunity({ ...community, security: e.target.value });
                    }}
                    placeholder="e.g., Security System"
                    value={community.security}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subdivision">Subdivision</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="subdivision"
                    onChange={(e) => {
                      setCommunity({
                        ...community,
                        subdivision: e.target.value,
                      });
                    }}
                    placeholder="e.g., Forest Hills Sub Lost Bridge Village"
                    value={community.subdivision}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Location Section */}
          <div className="space-y-2">
            <SectionHeader
              id="location"
              isOpen={openSections.has("location")}
              onToggle={toggleSection}
              title="Location"
            />
            {openSections.has("location") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="region">Region</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="region"
                    onChange={(e) => {
                      setLocation({ ...location, region: e.target.value });
                    }}
                    placeholder="e.g., Garfield"
                    value={location.region}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Financial Section */}
          <div className="space-y-2">
            <SectionHeader
              id="financial"
              isOpen={openSections.has("financial")}
              onToggle={toggleSection}
              title="Financial & Listing Details"
            />
            {openSections.has("financial") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="pricePerSquareFoot">
                    Price per Square Foot
                  </Label>
                  <Input
                    className="bg-background text-foreground"
                    id="pricePerSquareFoot"
                    onChange={(e) => {
                      setFinancial({
                        ...financial,
                        pricePerSquareFoot: e.target.value,
                      });
                    }}
                    placeholder="e.g., $188/sqft"
                    value={financial.pricePerSquareFoot}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="annualTaxAmount">Annual Tax Amount</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="annualTaxAmount"
                      onChange={(e) => {
                        setFinancial({
                          ...financial,
                          annualTaxAmount: e.target.value,
                        });
                      }}
                      placeholder="e.g., $535"
                      value={financial.annualTaxAmount}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateOnMarket">Date on Market</Label>
                    <Input
                      className="bg-background text-foreground"
                      id="dateOnMarket"
                      onChange={(e) => {
                        setFinancial({
                          ...financial,
                          dateOnMarket: e.target.value,
                        });
                      }}
                      placeholder="e.g., 7/28/2025"
                      value={financial.dateOnMarket}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Commercial Lot Section */}
          <div className="space-y-2">
            <SectionHeader
              id="lot"
              isOpen={openSections.has("lot")}
              onToggle={toggleSection}
              title="Lot"
            />
            {openSections.has("lot") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="lotSize">Size</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="lotSize"
                    onChange={(e) => {
                      setLot({ ...lot, size: e.target.value });
                    }}
                    placeholder="e.g., 6,969.6 Square Feet"
                    value={lot.size}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lotFeatures">Features</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="lotFeatures"
                    onChange={(e) => {
                      setLot({ ...lot, features: e.target.value });
                    }}
                    placeholder="e.g., Central Business District, City Lot, Level"
                    value={lot.features}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Commercial Property Section */}
          <div className="space-y-2">
            <SectionHeader
              id="property"
              isOpen={openSections.has("property")}
              onToggle={toggleSection}
              title="Property"
            />
            {openSections.has("property") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="commercialFencing">Fencing</Label>
                  <Select
                    id="commercialFencing"
                    onChange={(value) => {
                      setCommercialProperty({
                        ...commercialProperty,
                        fencing: value,
                      });
                    }}
                    options={["None", "Partial", "Full", "Other"]}
                    value={commercialProperty.fencing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commercialExteriorFeatures">
                    Exterior Features
                  </Label>
                  <Input
                    className="bg-background text-foreground"
                    id="commercialExteriorFeatures"
                    onChange={(e) => {
                      setCommercialProperty({
                        ...commercialProperty,
                        exteriorFeatures: e.target.value,
                      });
                    }}
                    placeholder="e.g., Cleared"
                    value={commercialProperty.exteriorFeatures}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Commercial Details Section */}
          <div className="space-y-2">
            <SectionHeader
              id="details"
              isOpen={openSections.has("details")}
              onToggle={toggleSection}
              title="Details"
            />
            {openSections.has("details") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="commercialParcelNumber">Parcel Number</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="commercialParcelNumber"
                    onChange={(e) => {
                      setCommercialDetails({
                        ...commercialDetails,
                        parcelNumber: e.target.value,
                      });
                    }}
                    placeholder="e.g., 0202198000"
                    value={commercialDetails.parcelNumber}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commercialSpecialConditions">
                    Special Conditions
                  </Label>
                  <Select
                    id="commercialSpecialConditions"
                    onChange={(value) => {
                      setCommercialDetails({
                        ...commercialDetails,
                        specialConditions: value,
                        specialConditionsOther:
                          value === "Other"
                            ? commercialDetails.specialConditionsOther
                            : "",
                      });
                    }}
                    options={["None", "Other"]}
                    value={commercialDetails.specialConditions}
                  />
                  <AnimatePresence>
                    {commercialDetails.specialConditions === "Other" && (
                      <motion.div
                        animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        style={{ overflow: "hidden" }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <Input
                          className="bg-background text-foreground"
                          id="commercialSpecialConditionsOther"
                          onChange={(e) => {
                            setCommercialDetails({
                              ...commercialDetails,
                              specialConditionsOther: e.target.value,
                            });
                          }}
                          placeholder="Enter special condition"
                          required
                          value={commercialDetails.specialConditionsOther}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commercialSubdivision">Subdivision</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="commercialSubdivision"
                    onChange={(e) => {
                      setCommercialDetails({
                        ...commercialDetails,
                        subdivision: e.target.value,
                      });
                    }}
                    placeholder="e.g., Wood Stroud Add Rogers"
                    value={commercialDetails.subdivision}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Commercial Construction Section */}
          <div className="space-y-2">
            <SectionHeader
              id="construction"
              isOpen={openSections.has("construction")}
              onToggle={toggleSection}
              title="Construction"
            />
            {openSections.has("construction") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="commercialHomeType">Home Type</Label>
                    <Select
                      id="commercialHomeType"
                      onChange={(value) => {
                        setCommercialConstruction({
                          ...commercialConstruction,
                          homeType: value,
                        });
                      }}
                      options={[
                        "Single Family",
                        "MultiFamily",
                        "Condo",
                        "Townhouse",
                        "MobileManufactured",
                        "Unimproved Land",
                        "Mixed Use Office",
                        "Other",
                      ]}
                      value={commercialConstruction.homeType}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commercialPropertySubtype">
                      Property Subtype
                    </Label>
                    <Input
                      className="bg-background text-foreground"
                      id="commercialPropertySubtype"
                      onChange={(e) => {
                        setCommercialConstruction({
                          ...commercialConstruction,
                          propertySubtype: e.target.value,
                        });
                      }}
                      placeholder="e.g., Retail"
                      value={commercialConstruction.propertySubtype}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Commercial Location Section */}
          <div className="space-y-2">
            <SectionHeader
              id="location"
              isOpen={openSections.has("location")}
              onToggle={toggleSection}
              title="Location"
            />
            {openSections.has("location") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="space-y-2">
                  <Label htmlFor="commercialRegion">Region</Label>
                  <Input
                    className="bg-background text-foreground"
                    id="commercialRegion"
                    onChange={(e) => {
                      setCommercialLocation({
                        ...commercialLocation,
                        region: e.target.value,
                      });
                    }}
                    placeholder="e.g., Rogers"
                    value={commercialLocation.region}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Commercial Financial Section */}
          <div className="space-y-2">
            <SectionHeader
              id="financial"
              isOpen={openSections.has("financial")}
              onToggle={toggleSection}
              title="Financial & Listing Details"
            />
            {openSections.has("financial") && (
              <div className="space-y-3 border-gray-200 border-l-2 pl-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="commercialAnnualTaxAmount">
                      Annual Tax Amount
                    </Label>
                    <Input
                      className="bg-background text-foreground"
                      id="commercialAnnualTaxAmount"
                      onChange={(e) => {
                        setCommercialFinancial({
                          ...commercialFinancial,
                          annualTaxAmount: e.target.value,
                        });
                      }}
                      placeholder="e.g., $693"
                      value={commercialFinancial.annualTaxAmount}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commercialDateOnMarket">
                      Date on Market
                    </Label>
                    <Input
                      className="bg-background text-foreground"
                      id="commercialDateOnMarket"
                      onChange={(e) => {
                        setCommercialFinancial({
                          ...commercialFinancial,
                          dateOnMarket: e.target.value,
                        });
                      }}
                      placeholder="e.g., 3/17/2025"
                      value={commercialFinancial.dateOnMarket}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
