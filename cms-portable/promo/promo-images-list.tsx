"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useConfirm } from "@/components/ui/confirm-dialog";
import type { PromoImage } from "../actions/promo-popup";
import { deletePromoImage } from "../actions/promo-popup";
import { EditPromoDialog } from "./edit-promo-dialog";

interface PromoImagesListProps {
  images: PromoImage[];
  linkText?: string | null;
  linkUrl?: string | null;
}

export function PromoImagesList({
  images,
  linkUrl,
  linkText,
}: PromoImagesListProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleArchive = async (imageId: string) => {
    const confirmed = await confirm({
      description:
        "Are you sure you want to archive this promo image? It will be moved to past promos and can be reinstated later.",
      title: "Archive promo image",
      confirmLabel: "Archive",
      destructive: true,
    });
    if (!confirmed) {
      return;
    }

    setArchivingId(imageId);

    try {
      const result = await deletePromoImage(imageId);
      if (result.success) {
        router.refresh();
      } else {
        toast.error(result.error || "Failed to archive promo image");
        setArchivingId(null);
      }
    } catch (_error) {
      toast.error("An error occurred while archiving the promo image");
      setArchivingId(null);
    }
  };

  if (images.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No promo images uploaded yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => {
          return (
            <Card key={image.id}>
              <CardContent className="space-y-4 pt-6">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border">
                  {image.src.startsWith("https://") ? (
                    <Image
                      alt={image.alt}
                      className="object-cover"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      src={image.src}
                    />
                  ) : (
                    <Image
                      alt={image.alt}
                      className="object-cover"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      src={image.src}
                      unoptimized
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-sm">{image.alt}</p>
                  {image.createdDate && (
                    <p className="text-muted-foreground text-xs">
                      Created:{" "}
                      {new Date(image.createdDate).toLocaleDateString()}
                    </p>
                  )}
                  <p className="text-muted-foreground text-xs">
                    Image {index + 1} of {images.length}
                  </p>
                  <div className="flex flex-col gap-2">
                    <Button
                      className="w-full cursor-pointer"
                      onClick={() => {
                        setEditingId(image.id);
                      }}
                      size="sm"
                      variant="default"
                    >
                      Edit
                    </Button>
                    <Button
                      className="w-full cursor-pointer"
                      disabled={archivingId === image.id}
                      onClick={() => {
                        handleArchive(image.id);
                      }}
                      size="sm"
                      variant="destructive"
                    >
                      {archivingId === image.id
                        ? "Archiving..."
                        : "Archive Image"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editingId && (
        <EditPromoDialog
          image={images.find((img) => {
            return img.id === editingId;
          })}
          imageId={editingId}
          linkText={linkText}
          linkUrl={linkUrl}
          onOpenChange={(open) => {
            if (!open) {
              setEditingId(null);
            }
          }}
          open={editingId !== null}
        />
      )}
    </>
  );
}
