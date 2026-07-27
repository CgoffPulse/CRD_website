"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ResidentialListing } from "@/app/admin/types/listings";

interface ListingModalProps {
  isOpen: boolean;
  listing: ResidentialListing | null;
  onClose: () => void;
}

type ResidentialPropertyDetails = NonNullable<
  ResidentialListing["propertyDetails"]
>;

/** Wraps a gallery index around either end of the image list. */
function stepImageIndex(current: number, total: number, delta: number) {
  return (current + delta + total) % total;
}

/** Builds the Escape handler that closes only the topmost open layer. */
function createEscapeHandler(layers: {
  isLightboxOpen: boolean;
  onClose: () => void;
  onCloseLightbox: () => void;
}) {
  return (event: KeyboardEvent) => {
    if (event.key !== "Escape") {
      return;
    }
    if (layers.isLightboxOpen) {
      layers.onCloseLightbox();
      return;
    }
    layers.onClose();
  };
}

/** Builds the left/right arrow handler for the gallery. */
function createArrowKeyHandler(
  imageCount: number,
  step: (delta: number) => void
) {
  return (event: KeyboardEvent) => {
    if (imageCount === 0) {
      return;
    }
    if (event.key === "ArrowLeft") {
      step(-1);
    } else if (event.key === "ArrowRight") {
      step(1);
    }
  };
}

interface ListingGalleryProps {
  currentImageIndex: number;
  images: string[];
  listingTitle: string;
  onNext: () => void;
  onOpenLightbox: () => void;
  onPrevious: () => void;
  onSelectIndex: (index: number) => void;
}

/** Image carousel shown at the top of the listing modal. */
function ListingGallery({
  currentImageIndex,
  images,
  listingTitle,
  onNext,
  onOpenLightbox,
  onPrevious,
  onSelectIndex,
}: ListingGalleryProps) {
  return (
    <div className="relative border-teal-600 border-b-2 bg-teal-950">
      <div className="relative aspect-[2/1] max-h-[300px] w-full cursor-pointer overflow-hidden md:aspect-[5/2] md:max-h-[350px]">
        {images.map((image, idx) => (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              idx === currentImageIndex ? "z-10 opacity-100" : "z-0 opacity-0"
            }`}
            key={image}
          >
            <Image
              alt={`${listingTitle} - Image ${idx + 1}`}
              className="object-contain"
              fill
              priority={idx === currentImageIndex}
              src={image}
            />
          </div>
        ))}
        <button
          aria-label="View image full screen"
          className="absolute inset-0 z-10 h-full w-full cursor-pointer"
          onClick={onOpenLightbox}
          type="button"
        />
      </div>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <button
            aria-label="Previous image"
            className="absolute top-1/2 left-2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 p-2 text-white transition-all duration-200 hover:bg-black/80 sm:left-4 sm:p-3"
            onClick={onPrevious}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M15 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
          <button
            aria-label="Next image"
            className="absolute top-1/2 right-2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 p-2 text-white transition-all duration-200 hover:bg-black/80 sm:right-4 sm:p-3"
            onClick={onNext}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {images.map((image, idx) => (
            <button
              aria-label={`Go to image ${idx + 1}`}
              className={`h-2 min-h-[8px] min-w-[8px] cursor-pointer rounded-full transition-all duration-200 sm:h-2.5 ${
                idx === currentImageIndex
                  ? "w-6 bg-teal-100 sm:w-8"
                  : "w-2 bg-teal-100/50 hover:bg-teal-100/75 sm:w-2.5"
              }`}
              key={image}
              onClick={() => onSelectIndex(idx)}
              type="button"
            />
          ))}
        </div>
      )}

      {/* Image Counter */}
      {images.length > 1 && (
        <div className="absolute top-4 right-4 z-20 rounded-full bg-black/60 px-3 py-1.5 font-medium text-white text-xs sm:text-sm">
          {currentImageIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

interface ListingLightboxProps {
  currentImageIndex: number;
  images: string[];
  listingTitle: string;
  onClose: () => void;
  onHideArrows: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onShowArrows: () => void;
  showArrows: boolean;
}

/** Fullscreen image viewer opened from the gallery. */
function ListingLightbox({
  currentImageIndex,
  images,
  listingTitle,
  onClose,
  onHideArrows,
  onNext,
  onPrevious,
  onShowArrows,
  showArrows,
}: ListingLightboxProps) {
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/95 backdrop-blur-sm"
      onMouseLeave={onHideArrows}
      onMouseMove={onShowArrows}
      role="none"
    >
      {/* Close button */}
      <button
        aria-label="Close lightbox"
        className="absolute top-4 right-4 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center text-white transition-colors hover:text-white"
        onClick={onClose}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M6 18L18 6M6 6l12 12"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
      </button>

      {/* Image */}
      <div className="relative flex h-full w-full items-center justify-center p-4">
        {images.map((image, idx) => (
          <div
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
              idx === currentImageIndex ? "z-10 opacity-100" : "z-0 opacity-0"
            }`}
            key={image}
          >
            <Image
              alt={`${listingTitle} - Image ${idx + 1}`}
              className="object-contain p-8"
              fill
              priority={idx === currentImageIndex}
              src={image}
            />
          </div>
        ))}
      </div>

      {/* Click anywhere on the image area to dismiss */}
      <button
        aria-label="Close lightbox"
        className="absolute inset-0 z-10 h-full w-full cursor-default"
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />

      {/* Navigation Arrows - Show on hover */}
      {images.length > 1 && (
        <>
          <button
            aria-label="Previous image"
            className={`absolute top-1/2 left-4 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 p-4 text-white transition-all duration-200 hover:bg-black/80 ${
              showArrows ? "opacity-100" : "opacity-0"
            }`}
            onClick={onPrevious}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M15 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
          <button
            aria-label="Next image"
            className={`absolute top-1/2 right-4 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 p-4 text-white transition-all duration-200 hover:bg-black/80 ${
              showArrows ? "opacity-100" : "opacity-0"
            }`}
            onClick={onNext}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
        </>
      )}

      {/* Image Counter */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 font-medium text-sm text-white">
          {currentImageIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

function InteriorFacts({
  interior,
}: {
  interior: NonNullable<ResidentialPropertyDetails["interior"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Interior
      </h4>
      <div className="space-y-3">
        {interior.heating && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Heating</span>
            <span className="text-white">{interior.heating}</span>
          </div>
        )}
        {interior.cooling && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Cooling</span>
            <span className="text-white">{interior.cooling}</span>
          </div>
        )}
        {interior.appliances && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Appliances</span>
            <span className="max-w-[60%] text-right text-white">
              {interior.appliances}
            </span>
          </div>
        )}
        {interior.flooring && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Flooring</span>
            <span className="max-w-[60%] text-right text-white">
              {interior.flooring}
            </span>
          </div>
        )}
        {interior.hasBasement !== undefined && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Has basement</span>
            <span className="text-white">{interior.hasBasement}</span>
          </div>
        )}
        {interior.totalInteriorLivableArea && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">
              Total interior livable area
            </span>
            <span className="text-white">
              {interior.totalInteriorLivableArea}
            </span>
          </div>
        )}
        {interior.totalStructureArea && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">
              Total structure area
            </span>
            <span className="text-white">{interior.totalStructureArea}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ParkingFacts({
  parking,
}: {
  parking: NonNullable<
    NonNullable<ResidentialPropertyDetails["property"]>["parking"]
  >;
}) {
  return (
    <>
      {parking.totalSpaces && (
        <div className="flex justify-between border-teal-600 border-b pb-2">
          <span className="font-medium text-teal-300">
            Total parking spaces
          </span>
          <span className="text-white">{parking.totalSpaces}</span>
        </div>
      )}
      {parking.parkingFeatures && (
        <div className="flex justify-between border-teal-600 border-b pb-2">
          <span className="font-medium text-teal-300">Parking features</span>
          <span className="text-white">{parking.parkingFeatures}</span>
        </div>
      )}
      {parking.coveredSpaces && (
        <div className="flex justify-between border-teal-600 border-b pb-2">
          <span className="font-medium text-teal-300">Covered spaces</span>
          <span className="text-white">{parking.coveredSpaces}</span>
        </div>
      )}
    </>
  );
}

function PropertyFacts({
  property,
}: {
  property: NonNullable<ResidentialPropertyDetails["property"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Property
      </h4>
      <div className="space-y-3">
        {property.parking && <ParkingFacts parking={property.parking} />}
        {property.levels && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Levels</span>
            <span className="text-white">{property.levels}</span>
          </div>
        )}
        {property.stories && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Stories</span>
            <span className="text-white">{property.stories}</span>
          </div>
        )}
        {property.exteriorFeatures && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Exterior features</span>
            <span className="max-w-[60%] text-right text-white">
              {property.exteriorFeatures}
            </span>
          </div>
        )}
        {property.fencing !== undefined && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Fencing</span>
            <span className="text-white">{property.fencing}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LotFacts({
  lot,
}: {
  lot: NonNullable<ResidentialPropertyDetails["lot"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Lot
      </h4>
      <div className="space-y-3">
        {lot.size && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Size</span>
            <span className="text-white">{lot.size}</span>
          </div>
        )}
        {lot.features && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Features</span>
            <span className="max-w-[60%] text-right text-white">
              {lot.features}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailsFacts({
  details,
}: {
  details: NonNullable<ResidentialPropertyDetails["details"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Details
      </h4>
      <div className="space-y-3">
        {details.parcelNumber && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Parcel number</span>
            <span className="font-mono text-sm text-white">
              {details.parcelNumber}
            </span>
          </div>
        )}
        {details.specialConditions !== undefined && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">
              Special conditions
            </span>
            <span className="text-white">{details.specialConditions}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ConstructionFacts({
  construction,
}: {
  construction: NonNullable<ResidentialPropertyDetails["construction"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Construction
      </h4>
      <div className="space-y-3">
        <div>
          <h5 className="mb-2 font-semibold text-sm text-teal-100">
            Type & Style
          </h5>
          <div className="ml-4 space-y-2">
            {construction.homeType && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">Home type</span>
                <span className="text-white">{construction.homeType}</span>
              </div>
            )}
            {construction.propertySubtype && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">
                  Property subtype
                </span>
                <span className="max-w-[60%] text-right text-white">
                  {construction.propertySubtype}
                </span>
              </div>
            )}
          </div>
        </div>
        <div>
          <h5 className="mb-2 font-semibold text-sm text-teal-100">
            Materials
          </h5>
          <div className="ml-4 space-y-2">
            {construction.materials && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">Materials</span>
                <span className="max-w-[60%] text-right text-white">
                  {construction.materials}
                </span>
              </div>
            )}
            {construction.foundation && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">Foundation</span>
                <span className="text-white">{construction.foundation}</span>
              </div>
            )}
            {construction.roof && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">Roof</span>
                <span className="text-white">{construction.roof}</span>
              </div>
            )}
          </div>
        </div>
        <div>
          <h5 className="mb-2 font-semibold text-sm text-teal-100">
            Condition
          </h5>
          <div className="ml-4 space-y-2">
            {construction.newConstruction !== undefined && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">
                  New construction
                </span>
                <span className="text-white">
                  {construction.newConstruction}
                </span>
              </div>
            )}
            {construction.yearBuilt && (
              <div className="flex justify-between border-teal-600 border-b pb-2">
                <span className="font-medium text-teal-300">Year built</span>
                <span className="text-white">{construction.yearBuilt}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommunityFacts({
  community,
}: {
  community: NonNullable<ResidentialPropertyDetails["community"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Community & HOA
      </h4>
      <div className="space-y-3">
        {community.features && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Features</span>
            <span className="max-w-[60%] text-right text-white">
              {community.features}
            </span>
          </div>
        )}
        {community.security && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Security</span>
            <span className="max-w-[60%] text-right text-white">
              {community.security}
            </span>
          </div>
        )}
        {community.subdivision && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Subdivision</span>
            <span className="max-w-[60%] text-right text-white">
              {community.subdivision}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function LocationFacts({
  location,
}: {
  location: NonNullable<ResidentialPropertyDetails["location"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Location
      </h4>
      <div className="space-y-3">
        {location.region && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Region</span>
            <span className="text-white">{location.region}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FinancialFacts({
  financial,
}: {
  financial: NonNullable<ResidentialPropertyDetails["financial"]>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-bold text-lg text-white sm:mb-6 sm:text-xl md:text-2xl">
        Financial & Listing Details
      </h4>
      <div className="space-y-3">
        {financial.pricePerSquareFoot && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">
              Price per square foot
            </span>
            <span className="font-semibold text-white">
              {financial.pricePerSquareFoot}
            </span>
          </div>
        )}
        {financial.annualTaxAmount && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Annual tax amount</span>
            <span className="text-white">{financial.annualTaxAmount}</span>
          </div>
        )}
        {financial.dateOnMarket && (
          <div className="flex justify-between border-teal-600 border-b pb-2">
            <span className="font-medium text-teal-300">Date on market</span>
            <span className="text-white">{financial.dateOnMarket}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** "Facts & Features" grid; renders nothing when there are no details. */
function ListingFactsAndFeatures({
  propertyDetails,
}: {
  propertyDetails?: ResidentialPropertyDetails;
}) {
  if (!propertyDetails || Object.keys(propertyDetails).length === 0) {
    return null;
  }

  return (
    <div className="mb-6 border-teal-600 border-t-2 pt-6 sm:mb-8 sm:pt-8">
      <h3 className="mb-6 font-bold text-2xl text-white sm:mb-8 sm:text-3xl md:text-4xl">
        Facts & Features
      </h3>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
        {propertyDetails.interior && (
          <InteriorFacts interior={propertyDetails.interior} />
        )}
        {propertyDetails.property && (
          <PropertyFacts property={propertyDetails.property} />
        )}
        {propertyDetails.lot && <LotFacts lot={propertyDetails.lot} />}
        {propertyDetails.details && (
          <DetailsFacts details={propertyDetails.details} />
        )}
        {propertyDetails.construction && (
          <ConstructionFacts construction={propertyDetails.construction} />
        )}
        {propertyDetails.community && (
          <CommunityFacts community={propertyDetails.community} />
        )}
        {propertyDetails.location && (
          <LocationFacts location={propertyDetails.location} />
        )}
        {propertyDetails.financial && (
          <FinancialFacts financial={propertyDetails.financial} />
        )}
      </div>
    </div>
  );
}

/** Office and agent contact details for a listing. */
function ListingContact({ listing }: { listing: ResidentialListing }) {
  if (!(listing.agents || listing.office)) {
    return null;
  }

  return (
    <div className="border-teal-600 border-t-2 pt-6">
      <h3 className="mb-6 font-bold text-2xl text-white md:text-3xl">
        Contact
      </h3>
      {listing.office && (
        <p className="mb-2 font-semibold text-teal-50">{listing.office}</p>
      )}
      {listing.officePhone && (
        <p className="mb-4 text-teal-50">
          <a
            className="text-white underline hover:text-white"
            href={`tel:${listing.officePhone}`}
          >
            {listing.officePhone}
          </a>
        </p>
      )}
      {listing.agents && listing.agents.length > 0 && (
        <div className="space-y-2">
          {listing.agents.map((agent) => (
            <div className="text-teal-50" key={agent.name}>
              <p className="font-semibold">{agent.name}</p>
              {agent.email && (
                <a
                  className="text-white underline hover:text-white"
                  href={`mailto:${agent.email}`}
                >
                  {agent.email}
                </a>
              )}
              {agent.phone && (
                <a
                  className="text-white underline hover:text-white"
                  href={`tel:${agent.phone}`}
                >
                  {agent.phone}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Scrollable body of the listing modal, below the gallery. */
function ListingModalContent({ listing }: { listing: ResidentialListing }) {
  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 max-w-4xl md:max-w-7xl">
        <h2 className="mb-3 font-bold text-4xl text-white md:text-5xl">
          {listing.title}
        </h2>
        <p className="mb-4 font-bold text-4xl text-white md:text-5xl">
          {listing.price}
        </p>
        <p className="mb-3 font-medium text-teal-50 text-xl">
          {listing.location}
        </p>
        {listing.mlsNumber && (
          <p className="text-sm text-teal-100">MLS#: {listing.mlsNumber}</p>
        )}
      </div>

      {/* Description */}
      {listing.description && (
        <div className="mb-8">
          <h3 className="mb-6 font-bold text-2xl text-white md:text-3xl">
            Description
          </h3>
          <p className="whitespace-pre-line text-lg text-teal-100 leading-relaxed md:text-xl">
            {listing.description}
          </p>
        </div>
      )}

      {/* Features */}
      {listing.bullets.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-6 font-bold text-2xl text-white md:text-3xl">
            Features
          </h3>
          <ul className="space-y-2">
            {listing.bullets.map((bullet) => (
              <li className="flex items-start gap-2 text-teal-100" key={bullet}>
                <span className="mt-1 font-semibold text-white">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Facts & Features */}
      <ListingFactsAndFeatures propertyDetails={listing.propertyDetails} />

      {/* Contact Information */}
      <ListingContact listing={listing} />
    </div>
  );
}

interface ResidentialListingCardProps {
  listing: ResidentialListing;
  onSelect: (listing: ResidentialListing, event: React.MouseEvent) => void;
}

/** Grid card that opens the listing detail modal. */
function ResidentialListingCard({
  listing,
  onSelect,
}: ResidentialListingCardProps) {
  return (
    <button
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden border-2 border-teal-600 bg-teal-800 text-left shadow-lg transition-all duration-300 hover:shadow-2xl"
      onClick={(e) => onSelect(listing, e)}
      type="button"
    >
      {/* Corner accents with red and navy */}
      <div className="absolute top-0 left-0 z-10 h-4 w-4 border-teal-600 border-t-2 border-l-2 opacity-20 transition-all duration-300 group-hover:border-brand-red-500 group-hover:opacity-100" />
      <div className="absolute top-0 right-0 z-10 h-4 w-4 border-teal-600 border-t-2 border-r-2 opacity-20 transition-all duration-300 group-hover:border-navy-700 group-hover:opacity-100" />
      {/* Red and navy accent lines on hover */}
      <div className="absolute top-0 right-0 left-0 z-10 h-0.5 bg-brand-red-500 opacity-0 transition-opacity duration-300 group-hover:opacity-30" />
      <div className="absolute right-0 bottom-0 left-0 z-10 h-0.5 bg-navy-700 opacity-0 transition-opacity duration-300 group-hover:opacity-30" />

      {/* Cover Image */}
      <div className="relative h-64 w-full overflow-hidden border-teal-600 border-b-2 bg-teal-700">
        {listing.imageSrc ? (
          <Image
            alt={listing.title}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={listing.imageSrc}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-teal-700">
            <svg
              aria-hidden="true"
              className="h-16 w-16 text-teal-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
              />
              <path
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
              />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-grow flex-col p-6 md:p-8">
        <div className="mb-6">
          <h3 className="mb-4 font-bold text-white text-xl md:text-2xl">
            {listing.title}
          </h3>
          <div className="relative mb-4 h-0.5 w-24 overflow-hidden bg-teal-600 transition-all duration-300 group-hover:w-40">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-red-500 to-navy-700 opacity-40" />
          </div>
          <p className="mb-4 font-bold text-2xl text-white md:text-3xl">
            {listing.price}
          </p>
          <p className="border-teal-600 border-l-4 pl-4 font-medium text-sm text-teal-50 md:text-base">
            {listing.location}
          </p>
        </div>
        <ul className="mb-6 grow space-y-2">
          {listing.bullets.map((bullet) => (
            <li
              className="flex items-start gap-2 text-sm text-teal-50 md:text-base"
              key={bullet}
            >
              <span className="font-semibold text-white">•</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto">
          <span className="inline-flex items-center gap-2 font-semibold text-sm text-white uppercase tracking-wide transition-all group-hover:gap-3">
            View Listing
            <svg
              aria-hidden="true"
              className="h-4 w-4 transform transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M17 8l4 4m0 0l-4 4m4-4H3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </span>
        </div>
      </div>
    </button>
  );
}

function ListingModal({ listing, isOpen, onClose }: ListingModalProps) {
  const images = listing?.galleryImages || [];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showLightboxArrows, setShowLightboxArrows] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleEscape = createEscapeHandler({
      isLightboxOpen,
      onClose,
      onCloseLightbox: () => setIsLightboxOpen(false),
    });
    const handleArrowKeys = createArrowKeyHandler(images.length, (delta) => {
      setCurrentImageIndex((prev) =>
        stepImageIndex(prev, images.length, delta)
      );
    });
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleArrowKeys);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleArrowKeys);
    };
  }, [isOpen, onClose, images.length, isLightboxOpen]);

  useEffect(() => {
    if (isOpen) {
      setCurrentImageIndex(0);
    }
  }, [isOpen]);

  const stepImage = (delta: number) => {
    if (images.length === 0) {
      return;
    }
    setCurrentImageIndex((prev) => stepImageIndex(prev, images.length, delta));
  };

  const goToPrevious = () => stepImage(-1);

  const goToNext = () => stepImage(1);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!(isOpen && listing && mounted)) {
    return null;
  }

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex animate-[fadeIn_0.2s_ease-out] items-center justify-center bg-black/60 p-2 backdrop-blur-sm sm:p-4">
      <button
        aria-label="Close listing details"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />
      <div className="relative m-2 flex max-h-[95vh] w-full max-w-4xl animate-[fadeInScale_0.3s_ease-out] flex-col overflow-hidden border-2 border-teal-600 bg-teal-900 shadow-2xl sm:m-0 sm:max-h-[90vh] sm:border-4 md:max-h-[95vh] md:max-w-6xl lg:max-w-7xl">
        {/* Corner accents with red and navy */}
        <div className="absolute top-0 left-0 z-10 h-6 w-6 border-teal-600 border-t-4 border-l-4 transition-colors duration-300 hover:border-brand-red-500" />
        <div className="absolute top-0 right-0 z-10 h-6 w-6 border-teal-600 border-t-4 border-r-4 transition-colors duration-300 hover:border-navy-700" />
        <div className="absolute bottom-0 left-0 z-10 h-6 w-6 border-teal-600 border-b-4 border-l-4 transition-colors duration-300 hover:border-navy-700" />
        <div className="absolute right-0 bottom-0 z-10 h-6 w-6 border-teal-600 border-r-4 border-b-4 transition-colors duration-300 hover:border-brand-red-500" />
        {/* Red and navy accent lines */}
        <div className="absolute top-0 right-0 left-0 z-10 h-0.5 bg-brand-red-500 opacity-30" />
        <div className="absolute right-0 bottom-0 left-0 z-10 h-1 bg-navy-700 opacity-30" />

        {/* Header with back button */}
        <div className="relative z-10 flex items-center justify-between border-teal-600 border-b-4 bg-teal-900 p-6">
          <button
            className="flex cursor-pointer items-center gap-2 font-semibold text-teal-50 transition-colors hover:text-white"
            onClick={onClose}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M15 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
            Back to Listings
          </button>
          <button
            aria-label="Close"
            className="cursor-pointer text-teal-100 transition-colors hover:text-white"
            onClick={onClose}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M6 18L18 6M6 6l12 12"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Image Carousel */}
          {images.length > 0 && (
            <ListingGallery
              currentImageIndex={currentImageIndex}
              images={images}
              listingTitle={listing.title}
              onNext={goToNext}
              onOpenLightbox={() => {
                setIsLightboxOpen(true);
                setShowLightboxArrows(false);
              }}
              onPrevious={goToPrevious}
              onSelectIndex={setCurrentImageIndex}
            />
          )}

          {/* Content */}
          <ListingModalContent listing={listing} />
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {isLightboxOpen && images.length > 0 && (
        <ListingLightbox
          currentImageIndex={currentImageIndex}
          images={images}
          listingTitle={listing.title}
          onClose={() => setIsLightboxOpen(false)}
          onHideArrows={() => setShowLightboxArrows(false)}
          onNext={goToNext}
          onPrevious={goToPrevious}
          onShowArrows={() => setShowLightboxArrows(true)}
          showArrows={showLightboxArrows}
        />
      )}
    </div>
  );

  return typeof document === "undefined"
    ? null
    : createPortal(modalContent, document.body);
}

interface ResidentialListingsProps {
  listings: ResidentialListing[];
}

export default function ResidentialListings({
  listings,
}: ResidentialListingsProps) {
  const [selectedListing, setSelectedListing] =
    useState<ResidentialListing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
      }
    };
  }, []);

  // Check for hash parameter on mount and when hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash?.startsWith("#listing-")) {
        const listingId = hash.replace("#listing-", "");
        const listing = listings.find((l) => l.id === listingId);
        if (listing) {
          setSelectedListing(listing);
          setIsModalOpen(true);
          if (typeof document !== "undefined") {
            document.body.style.overflow = "hidden";
          }
        }
      }
    };

    // Check on mount
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [listings]);

  const handleListingClick = (
    listing: ResidentialListing,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedListing(listing);
    setIsModalOpen(true);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedListing(null);
    // Remove hash when closing modal
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
  };

  if (listings.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-teal-50">
          No listings available at this time.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {listings.map((listing) => (
          <ResidentialListingCard
            key={listing.id}
            listing={listing}
            onSelect={handleListingClick}
          />
        ))}
      </div>

      <ListingModal
        isOpen={isModalOpen}
        listing={selectedListing}
        onClose={handleCloseModal}
      />
    </>
  );
}
