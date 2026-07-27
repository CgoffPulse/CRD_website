"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateCommercialListing } from "../actions/commercial-listings";
import { PropertyDetailsForm } from "../components/property-details-form";
import type { CommercialListing } from "../types/listings";

interface CommercialListingEditFormProps {
  listing: CommercialListing;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

interface UpdateState {
  error?: string;
  success?: boolean;
}

interface TemplateFields {
  communityFeatures: string;
  lotSize: string;
  pricePerSqft: string;
  propertyType: string;
  specialFeatures: string;
  squareFootage: string;
  yearBuilt: string;
}

interface AdditionalBullet {
  id: string;
  value: string;
}

const YEAR_ONLY_REGEX = /^\d{4}$/;

let additionalBulletSeed = 0;

function createAdditionalBullet(value = ""): AdditionalBullet {
  additionalBulletSeed += 1;
  return { id: `bullet-${additionalBulletSeed}`, value };
}

function createEmptyTemplateFields(): TemplateFields {
  return {
    squareFootage: "",
    propertyType: "",
    yearBuilt: "",
    lotSize: "",
    communityFeatures: "",
    specialFeatures: "",
    pricePerSqft: "",
  };
}

type TemplateSlotKey = Exclude<keyof TemplateFields, "pricePerSqft">;

interface TemplateSlot {
  format?: (trimmed: string) => string;
  key: TemplateSlotKey;
  matches: (trimmed: string) => boolean;
}

/**
 * Positional heuristics used to map existing bullets back onto the template
 * fields. Each slot is only considered while it is the next unfilled slot.
 */
const TEMPLATE_SLOTS: TemplateSlot[] = [
  {
    key: "squareFootage",
    matches: (trimmed) => trimmed.includes("sq ft") || trimmed.includes("sqft"),
  },
  {
    key: "propertyType",
    matches: (trimmed) =>
      trimmed.includes("property") ||
      trimmed.includes("plex") ||
      trimmed.includes("Office") ||
      trimmed.includes("Retail"),
  },
  {
    key: "yearBuilt",
    matches: (trimmed) =>
      trimmed.includes("Built in") || YEAR_ONLY_REGEX.test(trimmed),
    format: (trimmed) =>
      trimmed.includes("Built in") ? trimmed : `Built in ${trimmed}`,
  },
  {
    key: "lotSize",
    matches: (trimmed) =>
      trimmed.includes("lot") ||
      trimmed.includes("acres") ||
      trimmed.includes("Square Feet"),
  },
  {
    key: "communityFeatures",
    matches: (trimmed) =>
      trimmed.includes("Located in") || trimmed.includes("region"),
  },
  { key: "specialFeatures", matches: () => true },
];

function isPricePerSqftBullet(trimmed: string) {
  return trimmed.includes("/sqft") || trimmed.includes("$/sqft");
}

// Parse existing bullets into template fields and additional bullets
function parseBullets(bullets: string[], _mls: string) {
  const template = createEmptyTemplateFields();
  const additional: string[] = [];
  let templateIndex = 0;

  for (const bullet of bullets) {
    const trimmed = bullet.trim();
    if (trimmed.startsWith("MLS#:")) {
      // Skip MLS# - handled separately
      continue;
    }

    // Try to match to template positions (rough heuristic)
    const slot = TEMPLATE_SLOTS[templateIndex];
    if (slot?.matches(trimmed)) {
      template[slot.key] = slot.format ? slot.format(trimmed) : trimmed;
      templateIndex++;
    } else if (isPricePerSqftBullet(trimmed)) {
      template.pricePerSqft = trimmed;
    } else {
      additional.push(trimmed);
    }
  }

  return { template, additional: additional.filter((b) => b.length > 0) };
}

/** Template bullets, in the order they are rendered on the listing. */
const TEMPLATE_BULLET_ORDER = [
  "squareFootage",
  "propertyType",
  "yearBuilt",
  "lotSize",
  "communityFeatures",
  "specialFeatures",
] as const;

function collectTemplateBullets(fields: TemplateFields): string[] {
  const bullets: string[] = [];
  for (const key of TEMPLATE_BULLET_ORDER) {
    const value = fields[key].trim();
    if (value) {
      bullets.push(value);
    }
  }
  return bullets;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      className="cursor-pointer bg-black text-white transition-colors hover:bg-gray-900"
      disabled={pending}
      type="submit"
    >
      {pending ? "Updating..." : "Update Listing"}
    </Button>
  );
}

export function CommercialListingEditForm({
  listing,
  open,
  onOpenChange,
}: CommercialListingEditFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState<UpdateState, FormData>(
    updateCommercialListing,
    {}
  );
  const [isLease, setIsLease] = useState(listing.isLease);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    listing.imageSrc
  );
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>(
    listing.galleryImages || []
  );

  const parsed = parseBullets(listing.bullets, listing.mlsNumber || "");
  const [templateFields, setTemplateFields] = useState(parsed.template);
  const [additionalBullets, setAdditionalBullets] = useState<
    AdditionalBullet[]
  >(() =>
    parsed.additional.length > 0
      ? parsed.additional.map((value) => createAdditionalBullet(value))
      : [createAdditionalBullet()]
  );

  const [mlsNumber, setMlsNumber] = useState<string>(listing.mlsNumber || "");
  const [propertyDetailsJson, setPropertyDetailsJson] = useState<string>(
    JSON.stringify(listing.propertyDetails || {})
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      onOpenChange(false);
    }
  }, [state, router, onOpenChange]);

  const {
    getRootProps: getCoverRootProps,
    getInputProps: getCoverInputProps,
    isDragActive: isCoverDragActive,
  } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles[0]) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCoverPreview(reader.result as string);
        };
        reader.readAsDataURL(acceptedFiles[0]);
      }
    },
    multiple: false,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxSize: 10 * 1024 * 1024,
  });

  const {
    getRootProps: getGalleryRootProps,
    getInputProps: getGalleryInputProps,
    isDragActive: isGalleryDragActive,
  } = useDropzone({
    onDrop: (acceptedFiles) => {
      const readers = acceptedFiles.map((file) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });
      Promise.all(readers).then((results) => {
        setGalleryPreviews([...galleryPreviews, ...results]);
      });
    },
    multiple: true,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxSize: 10 * 1024 * 1024,
  });

  const addAdditionalBullet = () => {
    setAdditionalBullets([...additionalBullets, createAdditionalBullet()]);
  };

  const removeAdditionalBullet = (id: string) => {
    setAdditionalBullets(additionalBullets.filter((item) => item.id !== id));
  };

  const updateAdditionalBullet = (id: string, value: string) => {
    setAdditionalBullets(
      additionalBullets.map((item) =>
        item.id === id ? { ...item, value } : item
      )
    );
  };

  const handleMlsNumberChange = (value: string) => {
    setMlsNumber(value);
  };

  // Build final bullets array from template fields + MLS# + additional bullets
  const buildBulletsArray = (): string[] => {
    const bullets: string[] = collectTemplateBullets(templateFields);

    if (mlsNumber.trim()) {
      bullets.push(`MLS#: ${mlsNumber.trim()}`);
    }
    if (templateFields.pricePerSqft.trim()) {
      bullets.push(templateFields.pricePerSqft.trim());
    }

    // Add additional bullets
    for (const bullet of additionalBullets) {
      if (bullet.value.trim()) {
        bullets.push(bullet.value.trim());
      }
    }

    return bullets;
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Commercial Listing</DialogTitle>
          <DialogDescription>
            Update the listing details below
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (formData: FormData) => {
            try {
              formData.set("id", listing.id);
              formData.set("isLease", isLease.toString());
              formData.set("bullets", JSON.stringify(buildBulletsArray()));
              formData.set("propertyDetails", propertyDetailsJson);
              await formAction(formData);
            } catch (error) {
              console.error("Error submitting form:", error);
            }
          }}
          className="space-y-6"
          ref={formRef}
        >
          <div className="space-y-2">
            <Label>Listing Type</Label>
            <div className="flex gap-6">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  checked={!isLease}
                  className="h-4 w-4"
                  onChange={() => setIsLease(false)}
                  type="radio"
                />
                <span className="text-sm">For Sale</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  checked={isLease}
                  className="h-4 w-4"
                  onChange={() => setIsLease(true)}
                  type="radio"
                />
                <span className="text-sm">For Lease</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-title">Title *</Label>
            <Input
              className="bg-background text-foreground"
              defaultValue={listing.title}
              id="edit-title"
              name="title"
              required
            />
          </div>

          {isLease ? (
            <div className="space-y-2">
              <Label htmlFor="edit-leaseRate">Lease Rate *</Label>
              <Input
                className="bg-background text-foreground"
                defaultValue={listing.leaseRate || ""}
                id="edit-leaseRate"
                name="leaseRate"
                required
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price *</Label>
              <Input
                className="bg-background text-foreground"
                defaultValue={listing.price || ""}
                id="edit-price"
                name="price"
                required
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="edit-location">Location *</Label>
            <Input
              className="bg-background text-foreground"
              defaultValue={listing.location}
              id="edit-location"
              name="location"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              className="bg-background text-foreground"
              defaultValue={listing.description || ""}
              id="edit-description"
              name="description"
              rows={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-mlsNumber">MLS Number</Label>
            <Input
              className="bg-background text-foreground"
              id="edit-mlsNumber"
              name="mlsNumber"
              onChange={(e) => handleMlsNumberChange(e.target.value)}
              value={mlsNumber}
            />
            <p className="text-muted-foreground text-xs">
              MLS# (if available) will automatically be added to key features
            </p>
          </div>

          <div className="space-y-4 border-t pt-6">
            <Label className="text-base">Key Features (Bullets)</Label>

            <div className="space-y-2">
              <Label htmlFor="edit-squareFootage">Square Footage</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-squareFootage"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    squareFootage: e.target.value,
                  })
                }
                placeholder="3,144 sq ft"
                value={templateFields.squareFootage}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-propertyType">Property Type</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-propertyType"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    propertyType: e.target.value,
                  })
                }
                placeholder="Multi-family 4-plex investment property"
                value={templateFields.propertyType}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-yearBuilt">Year Built</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-yearBuilt"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    yearBuilt: e.target.value,
                  })
                }
                placeholder="Built in 1981"
                value={templateFields.yearBuilt}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-lotSize">Lot Size</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-lotSize"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    lotSize: e.target.value,
                  })
                }
                placeholder="0.39 Acres lot"
                value={templateFields.lotSize}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-communityFeatures">Community/Features</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-communityFeatures"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    communityFeatures: e.target.value,
                  })
                }
                placeholder="Located in Rogers"
                value={templateFields.communityFeatures}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-specialFeatures">Special Features</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-specialFeatures"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    specialFeatures: e.target.value,
                  })
                }
                placeholder="Prime location, Onsite parking"
                value={templateFields.specialFeatures}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-pricePerSqft">Price per sqft</Label>
              <Input
                className="bg-background text-foreground"
                id="edit-pricePerSqft"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    pricePerSqft: e.target.value,
                  })
                }
                placeholder="$199/sqft"
                value={templateFields.pricePerSqft}
              />
            </div>

            <div className="space-y-2 border-t pt-4">
              <Label>Additional Features</Label>
              <p className="text-muted-foreground text-xs">
                Add any additional bullet point features below.
              </p>
              {additionalBullets.map((bullet, index) => (
                <div className="flex gap-2" key={bullet.id}>
                  <Input
                    className="bg-background text-foreground"
                    onChange={(e) =>
                      updateAdditionalBullet(bullet.id, e.target.value)
                    }
                    placeholder={`Additional feature ${index + 1}`}
                    value={bullet.value}
                  />
                  {additionalBullets.length > 1 && (
                    <Button
                      onClick={() => removeAdditionalBullet(bullet.id)}
                      type="button"
                      variant="outline"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button
                onClick={addAdditionalBullet}
                type="button"
                variant="outline"
              >
                Add Feature
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-coverImage">Cover Image</Label>
            <div
              {...getCoverRootProps()}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center ${
                isCoverDragActive
                  ? "border-primary bg-primary/10"
                  : "border-muted-foreground/25"
              }`}
            >
              <input
                {...getCoverInputProps({
                  id: "edit-coverImage",
                  name: "coverImage",
                })}
              />
              {coverPreview ? (
                <Image
                  alt="Preview"
                  className="mx-auto h-auto max-h-48 w-auto rounded"
                  height={192}
                  src={coverPreview}
                  unoptimized
                  width={192}
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Drag and drop cover image here, or click to select
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-galleryImages">Gallery Images</Label>
            <div
              {...getGalleryRootProps()}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center ${
                isGalleryDragActive
                  ? "border-primary bg-primary/10"
                  : "border-muted-foreground/25"
              }`}
            >
              <input
                {...getGalleryInputProps({
                  id: "edit-galleryImages",
                  name: "galleryImages",
                })}
              />
              <p className="text-muted-foreground text-sm">
                Drag and drop gallery images here, or click to select (multiple)
              </p>
            </div>
            {galleryPreviews.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {galleryPreviews.map((preview, index) => (
                  <div className="relative aspect-square w-full" key={preview}>
                    <Image
                      alt={`Preview ${index + 1}`}
                      className="rounded object-cover"
                      fill
                      src={preview}
                      unoptimized
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <PropertyDetailsForm
            defaultValue={listing.propertyDetails}
            onChange={(json) => {
              setPropertyDetailsJson(json);
            }}
            type="commercial"
          />

          {state?.error && (
            <p className="font-medium text-destructive text-sm">
              {state.error}
            </p>
          )}

          <DialogFooter>
            <Button
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
