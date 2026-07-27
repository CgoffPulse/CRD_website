"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { deleteCommercialListing } from "../actions/commercial-listings";
import type { CommercialListing } from "../types/listings";
import { CommercialListingEditForm } from "./commercial-listing-edit-form";

interface CommercialListingsListProps {
  listings: CommercialListing[];
}

function ListingTypeBadges({ listing }: { listing: CommercialListing }) {
  return (
    <div className="mb-2 flex justify-center gap-2">
      {listing.isLease ? (
        <span className="rounded bg-blue-100 px-2 py-1 text-blue-800 text-xs">
          Lease
        </span>
      ) : (
        <span className="rounded bg-green-100 px-2 py-1 text-green-800 text-xs">
          Sale
        </span>
      )}
      {listing.archived && (
        <span className="rounded bg-purple-100 px-2 py-1 text-purple-800 text-xs">
          Archived
        </span>
      )}
    </div>
  );
}

function ListingCoverImage({ listing }: { listing: CommercialListing }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
      {listing.imageSrc ? (
        <Image
          alt={listing.title}
          className="object-contain"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={listing.imageSrc}
          unoptimized={!listing.imageSrc.startsWith("https://")}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted">
          <p className="text-muted-foreground text-sm">No image</p>
        </div>
      )}
    </div>
  );
}

function GalleryImageCount({ listing }: { listing: CommercialListing }) {
  const count = listing.galleryImages?.length ?? 0;
  if (count === 0) {
    return null;
  }
  return (
    <p className="text-muted-foreground text-xs">
      {count} gallery image
      {count === 1 ? "" : "s"}
    </p>
  );
}

function getArchiveButtonLabel(listing: CommercialListing, isPending: boolean) {
  if (isPending) {
    return "Archiving...";
  }
  if (listing.archived) {
    return "Archived";
  }
  return "Archive";
}

interface ListingCardProps {
  listing: CommercialListing;
  onDelete: (listingId: string) => void;
  onEdit: (listing: CommercialListing) => void;
  pendingId: string | null;
}

function ListingCard({
  listing,
  onDelete,
  onEdit,
  pendingId,
}: ListingCardProps) {
  const isPending = pendingId === listing.id;
  const isTestListing = listing.id.startsWith("commercial-test");

  return (
    <Card>
      <CardHeader>
        <ListingTypeBadges listing={listing} />
        <CardTitle className="text-base">{listing.title}</CardTitle>
        <CardDescription>
          {listing.location}
          {listing.mlsNumber && (
            <span className="ml-2 text-xs">MLS#: {listing.mlsNumber}</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ListingCoverImage listing={listing} />
        <div className="space-y-2">
          <p className="font-semibold text-lg">
            {listing.isLease ? listing.leaseRate : listing.price}
          </p>
          <GalleryImageCount listing={listing} />
        </div>
        <div className="flex flex-col gap-2">
          <Button
            className="w-full cursor-pointer bg-gray-100 text-black transition-colors hover:bg-gray-200"
            onClick={() => {
              const href = `/commercial#listing-${listing.id}`;
              window.open(href, "_blank");
            }}
            size="sm"
          >
            Preview Listing
          </Button>
          <Button
            className="w-full cursor-pointer bg-black text-white transition-colors hover:bg-gray-900"
            onClick={() => {
              onEdit(listing);
            }}
            size="sm"
          >
            Edit Listing
          </Button>
          {isTestListing ? (
            <Button
              className="w-full cursor-pointer bg-red-600 text-white hover:bg-red-700"
              disabled={isPending}
              onClick={() => {
                onDelete(listing.id);
              }}
              size="sm"
              variant="destructive"
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          ) : (
            <Button
              className="w-full cursor-pointer bg-purple-600 text-white hover:bg-purple-700"
              disabled={isPending || listing.archived}
              onClick={() => {
                onDelete(listing.id);
              }}
              size="sm"
            >
              {getArchiveButtonLabel(listing, isPending)}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function CommercialListingsList({
  listings,
}: CommercialListingsListProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const [isPending, setIsPending] = useState<string | null>(null);
  const [editingListing, setEditingListing] =
    useState<CommercialListing | null>(null);
  const [filter, setFilter] = useState<"all" | "buy" | "lease">("all");
  const [showArchived, setShowArchived] = useState(false);
  const [, startTransition] = useTransition();

  const [optimisticListings, updateOptimisticListings] = useOptimistic<
    CommercialListing[],
    | { type: "archive"; id: string }
    | { type: "delete"; id: string }
    | { type: "reset"; listings: CommercialListing[] }
  >(listings, (current, action) => {
    if (action.type === "reset") {
      return action.listings;
    }
    if (action.type === "archive") {
      return current.map((listing) => {
        if (listing.id === action.id) {
          return { ...listing, archived: true };
        }
        return listing;
      });
    }
    if (action.type === "delete") {
      return current.filter((listing) => listing.id !== action.id);
    }
    return current;
  });

  const handleDelete = async (listingId: string) => {
    const isTestListing = listingId.startsWith("commercial-test");
    const confirmMessage = isTestListing
      ? "Are you sure you want to delete this test listing? This action cannot be undone."
      : "Are you sure you want to archive this listing? You can show archived listings later.";
    const confirmed = await confirm({
      description: confirmMessage,
      title: isTestListing ? "Delete listing" : "Archive listing",
      confirmLabel: isTestListing ? "Delete" : "Archive",
      destructive: true,
    });
    if (!confirmed) {
      return;
    }

    setIsPending(listingId);
    updateOptimisticListings({
      type: isTestListing ? "delete" : "archive",
      id: listingId,
    });

    try {
      const result = await deleteCommercialListing(listingId);
      if (result.success) {
        setIsPending(null);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete listing");
        setIsPending(null);
        updateOptimisticListings({ type: "reset", listings });
      }
    } catch (_error) {
      toast.error("An error occurred while deleting the listing");
      setIsPending(null);
      updateOptimisticListings({ type: "reset", listings });
    }
  };

  // Update optimistic state when listings prop changes (from server refresh)
  useEffect(() => {
    startTransition(() => {
      updateOptimisticListings({ type: "reset", listings });
    });
  }, [listings, updateOptimisticListings]);

  const visibleListings = showArchived
    ? optimisticListings
    : optimisticListings.filter((listing) => !listing.archived);

  const filteredListings = visibleListings.filter((listing) => {
    if (filter === "all") {
      return true;
    }
    if (filter === "buy") {
      return !listing.isLease;
    }
    if (filter === "lease") {
      return listing.isLease;
    }
    return true;
  });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button
            onClick={() => setFilter("all")}
            size="sm"
            variant={filter === "all" ? "default" : "outline"}
          >
            All ({visibleListings.length})
          </Button>
          <Button
            onClick={() => setFilter("buy")}
            size="sm"
            variant={filter === "buy" ? "default" : "outline"}
          >
            For Sale ({visibleListings.filter((l) => !l.isLease).length})
          </Button>
          <Button
            onClick={() => setFilter("lease")}
            size="sm"
            variant={filter === "lease" ? "default" : "outline"}
          >
            For Lease ({visibleListings.filter((l) => l.isLease).length})
          </Button>
        </div>
        <label className="flex items-center gap-2 text-black text-sm">
          <input
            checked={showArchived}
            className="peer sr-only"
            onChange={(event) => {
              setShowArchived(event.target.checked);
            }}
            type="checkbox"
          />
          <span className="relative h-5 w-9 rounded-full bg-gray-200 transition-colors peer-checked:bg-black">
            <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-gray-50 transition-transform peer-checked:translate-x-4" />
          </span>
          Show archived
        </label>
      </div>

      {filteredListings.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No listings found.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onDelete={handleDelete}
              onEdit={setEditingListing}
              pendingId={isPending}
            />
          ))}
        </div>
      )}

      {editingListing && (
        <CommercialListingEditForm
          listing={editingListing}
          onOpenChange={(open) => {
            if (!open) {
              setEditingListing(null);
            }
          }}
          open={!!editingListing}
        />
      )}
    </>
  );
}
