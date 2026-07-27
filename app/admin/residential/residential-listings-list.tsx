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
import {
  deleteResidentialListing,
  unarchiveResidentialListing,
} from "../actions/residential-listings";
import type { ResidentialListing } from "../types/listings";
import { ResidentialListingEditForm } from "./residential-listing-edit-form";

interface ResidentialListingsListProps {
  listings: ResidentialListing[];
}

const THUMBNAIL_SIZES =
  "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw";

function isTestListingId(listingId: string): boolean {
  return listingId.startsWith("residential-test");
}

function ListingThumbnail({ listing }: { listing: ResidentialListing }) {
  if (!listing.imageSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <p className="text-muted-foreground text-sm">No image</p>
      </div>
    );
  }

  return (
    <Image
      alt={listing.title}
      className="object-cover"
      fill
      sizes={THUMBNAIL_SIZES}
      src={listing.imageSrc}
      unoptimized={!listing.imageSrc.startsWith("https://")}
    />
  );
}

function archiveButtonLabel(
  isPending: boolean,
  archived: boolean | undefined
): string {
  if (isPending) {
    return "Archiving...";
  }
  if (archived) {
    return "Archived";
  }
  return "Archive";
}

interface ListingActionProps {
  isPending: boolean;
  listing: ResidentialListing;
  onDelete: (listingId: string) => void;
  onUnarchive: (listingId: string) => void;
  showArchived: boolean;
}

function DeleteListingButton({
  isPending,
  listing,
  onDelete,
}: Pick<ListingActionProps, "isPending" | "listing" | "onDelete">) {
  return (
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
  );
}

function ListingActions({
  isPending,
  listing,
  onDelete,
  onUnarchive,
  showArchived,
}: ListingActionProps) {
  const isTestListing = isTestListingId(listing.id);

  if (listing.archived && showArchived) {
    return (
      <>
        <Button
          className="w-full cursor-pointer bg-green-600 text-white hover:bg-green-700"
          disabled={isPending}
          onClick={() => {
            onUnarchive(listing.id);
          }}
          size="sm"
        >
          {isPending ? "Unarchiving..." : "Unarchive"}
        </Button>
        {isTestListing && (
          <DeleteListingButton
            isPending={isPending}
            listing={listing}
            onDelete={onDelete}
          />
        )}
      </>
    );
  }

  if (isTestListing) {
    return (
      <DeleteListingButton
        isPending={isPending}
        listing={listing}
        onDelete={onDelete}
      />
    );
  }

  return (
    <Button
      className="w-full cursor-pointer bg-purple-600 text-white hover:bg-purple-700"
      disabled={isPending || listing.archived}
      onClick={() => {
        onDelete(listing.id);
      }}
      size="sm"
    >
      {archiveButtonLabel(isPending, listing.archived)}
    </Button>
  );
}

interface ListingCardProps extends ListingActionProps {
  onEdit: (listing: ResidentialListing) => void;
}

function ListingCard({
  isPending,
  listing,
  onDelete,
  onEdit,
  onUnarchive,
  showArchived,
}: ListingCardProps) {
  return (
    <Card>
      <CardHeader>
        {listing.archived && (
          <div className="mb-2 flex justify-center">
            <span className="rounded bg-purple-100 px-2 py-1 text-purple-800 text-xs">
              Archived
            </span>
          </div>
        )}
        <CardTitle className="text-base">{listing.title}</CardTitle>
        <CardDescription>
          {listing.location}
          {listing.mlsNumber && (
            <span className="ml-2 text-xs">MLS#: {listing.mlsNumber}</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
          <ListingThumbnail listing={listing} />
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-lg">{listing.price}</p>
          {listing.galleryImages && listing.galleryImages.length > 0 && (
            <p className="text-muted-foreground text-xs">
              {listing.galleryImages.length} gallery image
              {listing.galleryImages.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            className="w-full cursor-pointer bg-gray-100 text-black transition-colors hover:bg-gray-200"
            onClick={() => {
              const href = `/residential#listing-${listing.id}`;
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
          <ListingActions
            isPending={isPending}
            listing={listing}
            onDelete={onDelete}
            onUnarchive={onUnarchive}
            showArchived={showArchived}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function ResidentialListingsList({
  listings,
}: ResidentialListingsListProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const [isPending, setIsPending] = useState<string | null>(null);
  const [editingListing, setEditingListing] =
    useState<ResidentialListing | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [, startTransition] = useTransition();

  const [optimisticListings, updateOptimisticListings] = useOptimistic<
    ResidentialListing[],
    | { type: "archive"; id: string }
    | { type: "unarchive"; id: string }
    | { type: "delete"; id: string }
    | { type: "reset"; listings: ResidentialListing[] }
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
    if (action.type === "unarchive") {
      return current.map((listing) => {
        if (listing.id === action.id) {
          return { ...listing, archived: false };
        }
        return listing;
      });
    }
    if (action.type === "delete") {
      return current.filter((listing) => listing.id !== action.id);
    }
    return current;
  });

  const revertOptimisticListings = () => {
    setIsPending(null);
    startTransition(() => {
      updateOptimisticListings({ type: "reset", listings });
    });
  };

  const handleDelete = async (listingId: string) => {
    const isTestListing = isTestListingId(listingId);
    const confirmMessage = isTestListing
      ? "Are you sure you want to delete this test listing? This action cannot be undone."
      : "Are you sure you want to archive this listing? You can show archived listings later.";
    const confirmed = await confirm({
      confirmLabel: isTestListing ? "Delete" : "Archive",
      description: confirmMessage,
      destructive: true,
      title: isTestListing ? "Delete listing" : "Archive listing",
    });
    if (!confirmed) {
      return;
    }

    setIsPending(listingId);
    startTransition(() => {
      updateOptimisticListings({
        type: isTestListing ? "delete" : "archive",
        id: listingId,
      });
    });

    try {
      const result = await deleteResidentialListing(listingId);
      if (result.success) {
        setIsPending(null);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to delete listing");
        revertOptimisticListings();
      }
    } catch (_error) {
      toast.error("An error occurred while deleting the listing");
      revertOptimisticListings();
    }
  };

  const handleUnarchive = async (listingId: string) => {
    const confirmed = await confirm({
      confirmLabel: "Unarchive",
      description: "Are you sure you want to unarchive this listing?",
      title: "Unarchive listing",
    });
    if (!confirmed) {
      return;
    }

    setIsPending(listingId);
    startTransition(() => {
      updateOptimisticListings({
        type: "unarchive",
        id: listingId,
      });
    });

    try {
      const result = await unarchiveResidentialListing(listingId);
      if (result.success) {
        setIsPending(null);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to unarchive listing");
        revertOptimisticListings();
      }
    } catch (_error) {
      toast.error("An error occurred while unarchiving the listing");
      revertOptimisticListings();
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

  return (
    <>
      <div className="mb-4 flex items-center justify-end">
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

      {visibleListings.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No listings found.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleListings.map((listing) => (
            <ListingCard
              isPending={isPending === listing.id}
              key={listing.id}
              listing={listing}
              onDelete={handleDelete}
              onEdit={setEditingListing}
              onUnarchive={handleUnarchive}
              showArchived={showArchived}
            />
          ))}
        </div>
      )}

      {editingListing && (
        <ResidentialListingEditForm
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
