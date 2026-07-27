"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { useFormStatus } from "react-dom";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createResidentialListing } from "../actions/residential-listings";
import { PropertyDetailsForm } from "../components/property-details-form";

interface UploadState {
  error?: string;
  listingId?: string;
  success?: boolean;
}

interface OptimisticListing {
  id: string;
  title: string;
}

interface BulletEntry {
  id: string;
  value: string;
}

interface AgentEntry {
  email?: string;
  id: string;
  name: string;
  phone?: string;
}

let entryIdCounter = 0;

function nextEntryId(prefix: string): string {
  entryIdCounter += 1;
  return `${prefix}-${entryIdCounter}`;
}

function toAgentPayload(entries: AgentEntry[]) {
  return entries
    .filter((entry) => entry.name.trim())
    .map((entry) => ({
      name: entry.name,
      email: entry.email,
      phone: entry.phone,
    }));
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      className="w-full cursor-pointer bg-black text-white hover:bg-gray-900"
      disabled={pending}
      type="submit"
    >
      {pending ? "Creating..." : "Create Listing"}
    </Button>
  );
}

export function ResidentialListingUploadForm() {
  const router = useRouter();
  const [state, formAction] = useActionState<UploadState, FormData>(
    createResidentialListing,
    {}
  );
  const [optimisticListings, updateOptimisticListings] = useOptimistic<
    OptimisticListing[],
    { type: "add"; listing: OptimisticListing } | { type: "clear" }
  >([], (current, action) => {
    if (action.type === "clear") {
      return [];
    }
    return [...current, action.listing];
  });
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  const [templateFields, setTemplateFields] = useState({
    squareFootage: "",
    propertyType: "",
    yearBuilt: "",
    lotSize: "",
    communityFeatures: "",
    specialFeatures: "",
    pricePerSqft: "",
  });
  const [additionalBullets, setAdditionalBullets] = useState<BulletEntry[]>(
    () => [{ id: nextEntryId("bullet"), value: "" }]
  );
  const [agents, setAgents] = useState<AgentEntry[]>(() => [
    { id: nextEntryId("agent"), name: "" },
  ]);
  const [mlsNumber, setMlsNumber] = useState<string>("");
  const [_propertyDetailsJson, setPropertyDetailsJson] = useState<string>("{}");
  const formRef = useRef<HTMLFormElement>(null);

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

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      setCoverPreview(null);
      setGalleryPreviews([]);
      setTemplateFields({
        squareFootage: "",
        propertyType: "",
        yearBuilt: "",
        lotSize: "",
        communityFeatures: "",
        specialFeatures: "",
        pricePerSqft: "",
      });
      setAdditionalBullets([{ id: nextEntryId("bullet"), value: "" }]);
      setAgents([{ id: nextEntryId("agent"), name: "" }]);
      setMlsNumber("");
      updateOptimisticListings({ type: "clear" });
      router.refresh();
    }
  }, [state, router, updateOptimisticListings]);

  const addAdditionalBullet = () => {
    setAdditionalBullets([
      ...additionalBullets,
      { id: nextEntryId("bullet"), value: "" },
    ]);
  };

  const removeAdditionalBullet = (id: string) => {
    setAdditionalBullets(additionalBullets.filter((entry) => entry.id !== id));
  };

  const updateAdditionalBullet = (id: string, value: string) => {
    setAdditionalBullets(
      additionalBullets.map((entry) =>
        entry.id === id ? { ...entry, value } : entry
      )
    );
  };

  const handleMlsNumberChange = (value: string) => {
    setMlsNumber(value);
  };

  // Build final bullets array from template fields + MLS# + additional bullets
  const buildBulletsArray = (): string[] => {
    const bullets = [
      templateFields.squareFootage,
      templateFields.propertyType,
      templateFields.yearBuilt,
      templateFields.lotSize,
      templateFields.communityFeatures,
      templateFields.specialFeatures,
      mlsNumber.trim() ? `MLS#: ${mlsNumber.trim()}` : "",
      templateFields.pricePerSqft,
      // Add additional bullets
      ...additionalBullets.map((entry) => entry.value),
    ];

    return bullets
      .map((bullet) => bullet.trim())
      .filter((bullet) => bullet.length > 0);
  };

  const addAgent = () => {
    setAgents([...agents, { id: nextEntryId("agent"), name: "" }]);
  };

  const removeAgent = (id: string) => {
    setAgents(agents.filter((entry) => entry.id !== id));
  };

  const updateAgent = (
    id: string,
    field: "name" | "email" | "phone",
    value: string
  ) => {
    setAgents(
      agents.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Create New Residential Listing</CardTitle>
        <CardDescription>
          Add a new residential property listing with all details
        </CardDescription>
      </CardHeader>
      <CardContent>
        {optimisticListings.length > 0 && (
          <div className="mb-6 rounded border border-gray-200 bg-gray-50 p-4">
            <p className="mb-2 font-semibold text-black text-sm">
              Pending uploads
            </p>
            <ul className="space-y-1 text-gray-700 text-sm">
              {optimisticListings.map((listing) => (
                <li
                  className="flex items-center justify-between"
                  key={listing.id}
                >
                  <span className="font-medium text-black">
                    {listing.title}
                  </span>
                  <span className="text-gray-600">Residential</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <form
          action={async (formData: FormData) => {
            try {
              const title = (formData.get("title") as string) || "New Listing";
              updateOptimisticListings({
                type: "add",
                listing: {
                  id: String(Date.now()),
                  title,
                },
              });
              formData.set("bullets", JSON.stringify(buildBulletsArray()));
              formData.set("agents", JSON.stringify(toAgentPayload(agents)));
              await formAction(formData);
            } catch (error) {
              console.error("Error submitting form:", error);
              updateOptimisticListings({ type: "clear" });
            }
          }}
          className="space-y-6"
          ref={formRef}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                className="bg-background text-foreground"
                id="title"
                name="title"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input
                className="bg-background text-foreground"
                id="price"
                name="price"
                placeholder="$160,000"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              className="bg-background text-foreground"
              id="location"
              name="location"
              placeholder="21548 Walnut St, Garfield, AR 72732"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              className="bg-background text-foreground"
              id="description"
              name="description"
              rows={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mlsNumber">MLS Number</Label>
            <Input
              className="bg-background text-foreground"
              id="mlsNumber"
              name="mlsNumber"
              onChange={(e) => handleMlsNumberChange(e.target.value)}
              value={mlsNumber}
            />
            <p className="text-muted-foreground text-xs">
              MLS# will automatically be added to key features
            </p>
          </div>

          <div className="space-y-4 border-t pt-6">
            <Label className="text-base">Key Features</Label>

            <div className="space-y-2">
              <Label htmlFor="squareFootage">Square Footage</Label>
              <Input
                className="bg-background text-foreground"
                id="squareFootage"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    squareFootage: e.target.value,
                  })
                }
                placeholder="850 sq ft"
                value={templateFields.squareFootage}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="propertyType">Property Type</Label>
              <Input
                className="bg-background text-foreground"
                id="propertyType"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    propertyType: e.target.value,
                  })
                }
                placeholder="Manufactured Home, Single Family Residence"
                value={templateFields.propertyType}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearBuilt">Year Built</Label>
              <Input
                className="bg-background text-foreground"
                id="yearBuilt"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    yearBuilt: e.target.value,
                  })
                }
                placeholder="Built in 1970"
                value={templateFields.yearBuilt}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lotSize">Lot Size</Label>
              <Input
                className="bg-background text-foreground"
                id="lotSize"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    lotSize: e.target.value,
                  })
                }
                placeholder="5,662.8 sq ft lot"
                value={templateFields.lotSize}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="communityFeatures">Community/Features</Label>
              <Input
                className="bg-background text-foreground"
                id="communityFeatures"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    communityFeatures: e.target.value,
                  })
                }
                placeholder="Lost Bridge Village community"
                value={templateFields.communityFeatures}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialFeatures">Special Features</Label>
              <Input
                className="bg-background text-foreground"
                id="specialFeatures"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    specialFeatures: e.target.value,
                  })
                }
                placeholder="Fully furnished, Screened-in porch"
                value={templateFields.specialFeatures}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricePerSqft">Price per sqft</Label>
              <Input
                className="bg-background text-foreground"
                id="pricePerSqft"
                onChange={(e) =>
                  setTemplateFields({
                    ...templateFields,
                    pricePerSqft: e.target.value,
                  })
                }
                placeholder="$188/sqft"
                value={templateFields.pricePerSqft}
              />
            </div>

            <div className="space-y-2 border-t pt-4">
              <Label>Additional Features</Label>
              <p className="text-muted-foreground text-xs">
                Add any additional bullet point features below.{" "}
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
            <Label>Agents</Label>
            {agents.map((agent) => (
              <div
                className="grid gap-2 rounded border p-2 md:grid-cols-3"
                key={agent.id}
              >
                <Input
                  className="bg-background text-foreground"
                  onChange={(e) =>
                    updateAgent(agent.id, "name", e.target.value)
                  }
                  placeholder="Name"
                  value={agent.name}
                />
                <Input
                  className="bg-background text-foreground"
                  onChange={(e) =>
                    updateAgent(agent.id, "email", e.target.value)
                  }
                  placeholder="Email"
                  value={agent.email || ""}
                />
                <div className="flex gap-2">
                  <Input
                    className="bg-background text-foreground"
                    onChange={(e) =>
                      updateAgent(agent.id, "phone", e.target.value)
                    }
                    placeholder="Phone"
                    value={agent.phone || ""}
                  />
                  {agents.length > 1 && (
                    <Button
                      onClick={() => removeAgent(agent.id)}
                      type="button"
                      variant="outline"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <Button onClick={addAgent} type="button" variant="outline">
              Add Agent
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="coverImage">Cover Image *</Label>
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
                  id: "coverImage",
                  name: "coverImage",
                  required: true,
                })}
              />
              {coverPreview ? (
                <div className="relative mx-auto h-48 w-full">
                  <Image
                    alt="Preview"
                    className="rounded object-contain"
                    fill
                    src={coverPreview}
                    unoptimized
                  />
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Drag and drop cover image here, or click to select
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="galleryImages">Gallery Images</Label>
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
                  id: "galleryImages",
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
            onChange={(json) => {
              setPropertyDetailsJson(json);
            }}
            type="residential"
          />

          {state?.error && (
            <p className="font-medium text-destructive text-sm">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p className="font-medium text-green-600 text-sm">
              Listing created successfully!
            </p>
          )}

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
