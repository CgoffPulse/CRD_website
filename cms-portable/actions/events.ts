"use server";

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { del, put } from "@vercel/blob";
import { unstable_noStore } from "next/cache";
import { cookies } from "next/headers";
import sharp from "sharp";
import { z } from "zod";
import {
  type EventPoster,
  getEventBaseId,
  isEventInGroup,
  removeEventGroup,
  replaceEventGroup,
} from "../types/event-posters";

// Configurable paths - can be overridden via environment variables
const EVENTS_FILE_PATH =
  process.env.CMS_EVENTS_FILE_PATH ||
  join(process.cwd(), "app/data/events.json");
const EVENTS_BLOB_PATH = process.env.CMS_EVENTS_BLOB_PATH || "data/events.json";
const EVENT_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const eventSchema = z.object({
  name: z.string().min(1, "Name is required"),
  eventDate: z
    .string()
    .regex(EVENT_DATE_REGEX, "Date must be in YYYY-MM-DD format"),
  image: z.instanceof(File, { message: "Image is required" }),
});

interface EventActionState {
  error?: string;
  eventId?: string;
  success?: boolean;
}

// Authentication helper
export async function verifyAuth(): Promise<boolean> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("cms-auth");
  const expectedPassword = process.env.CMS_PASSWORD?.trim();

  if (!expectedPassword || expectedPassword.length === 0) {
    if (process.env.NODE_ENV === "development") {
      console.warn("CMS_PASSWORD is not set in environment variables");
    }
    return false;
  }

  if (!authCookie) {
    return false;
  }

  // Simple comparison - in production, use proper hashing
  return authCookie.value.trim() === expectedPassword;
}

const loginSchema = z.object({
  password: z
    .string({
      error: (issue) =>
        issue.input === undefined ? "Password is required" : "Invalid value",
    })
    .min(1),
});

interface LoginState {
  error?: string;
  success?: boolean;
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const password = formData.get("password") as string;

  const validatedFields = loginSchema.safeParse({ password });
  if (!validatedFields.success) {
    return {
      success: false,
      error: "Password is required",
    };
  }

  return await login(password);
}

export async function login(
  password: string
): Promise<{ success: boolean; error?: string }> {
  // Ensure we're not using cached values
  unstable_noStore();

  const expectedPassword = process.env.CMS_PASSWORD?.trim();

  if (!expectedPassword || expectedPassword.length === 0) {
    // Log in production to help debug (without exposing the actual value)
    console.error(
      "[CMS Auth] CMS_PASSWORD is not set or is empty. Env var exists:",
      !!process.env.CMS_PASSWORD
    );
    return {
      success: false,
      error:
        "CMS password not configured. Please set CMS_PASSWORD in your environment variables and redeploy.",
    };
  }

  if (password.trim() !== expectedPassword) {
    return {
      success: false,
      error: "Invalid password",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set("cms-auth", password, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return {
    success: true,
  };
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("cms-auth");
}

function isFileNotFoundError(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

// Read events from the committed JSON file. Missing files are not an error.
async function readEventsFromFile(errorLabel: string): Promise<EventPoster[]> {
  try {
    const fileContents = await readFile(EVENTS_FILE_PATH, "utf-8");
    return JSON.parse(fileContents) as EventPoster[];
  } catch (error) {
    if (!isFileNotFoundError(error)) {
      console.error(errorLabel, error);
    }
    return [];
  }
}

// Read events from Blob Storage. Any failure degrades to an empty list.
async function readEventsFromBlob(token: string): Promise<EventPoster[]> {
  try {
    const { list } = await import("@vercel/blob");
    const blobs = await list({
      prefix: EVENTS_BLOB_PATH,
      token,
    });

    if (blobs.blobs.length === 0) {
      return [];
    }

    const blob = blobs.blobs[0];
    const response = await fetch(blob.url);
    const fileContents = await response.text();
    return JSON.parse(fileContents) as EventPoster[];
  } catch (error) {
    console.error("Error reading events from blob:", error);
    return [];
  }
}

// Combine both sources, de-duplicating by ID. Blob wins on conflicts.
function mergeEventSources(
  fileEvents: EventPoster[],
  blobEvents: EventPoster[]
): EventPoster[] {
  const allEventsMap = new Map<string, EventPoster>();

  // First add file events (these are the source of truth for existing data)
  for (const event of fileEvents) {
    allEventsMap.set(event.id, event);
  }

  // Then add/override with blob events (these have the latest updates)
  for (const event of blobEvents) {
    allEventsMap.set(event.id, event);
  }

  return Array.from(allEventsMap.values());
}

// Keep the blob copy in sync when the file still holds events the blob lacks.
async function backfillBlobFromMerge(
  mergedEvents: EventPoster[],
  fileEvents: EventPoster[],
  blobEvents: EventPoster[]
): Promise<void> {
  const needsBackfill =
    mergedEvents.length > 0 &&
    (blobEvents.length === 0 || mergedEvents.length > blobEvents.length);

  if (!needsBackfill) {
    return;
  }

  try {
    await saveEvents(mergedEvents);
    console.log(
      `Migrated/updated ${mergedEvents.length} events to blob storage (file: ${fileEvents.length}, blob: ${blobEvents.length})`
    );
  } catch (migrationError) {
    console.error("Error migrating events to blob:", migrationError);
    // Continue anyway - return merged events
  }
}

async function getProductionEvents(token: string): Promise<EventPoster[]> {
  const blobEvents = await readEventsFromBlob(token);
  const fileEvents = await readEventsFromFile(
    "Error reading events from file:"
  );
  const mergedEvents = mergeEventSources(fileEvents, blobEvents);

  await backfillBlobFromMerge(mergedEvents, fileEvents, blobEvents);

  return mergedEvents;
}

// Read events from JSON file or Blob Storage
export async function getEvents(): Promise<EventPoster[]> {
  // Disable caching to ensure fresh data in development
  unstable_noStore();

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  // In production, use Blob Storage with fallback and merge with committed JSON file
  if (process.env.NODE_ENV === "production" && blobToken) {
    return await getProductionEvents(blobToken);
  }

  // In development, use local file system
  return await readEventsFromFile("Error reading events:");
}

// Write events to JSON file or Blob Storage
async function saveEvents(events: EventPoster[]): Promise<void> {
  const eventsJson = JSON.stringify(events, null, 2);

  // In production, use Blob Storage
  if (
    process.env.NODE_ENV === "production" &&
    process.env.BLOB_READ_WRITE_TOKEN
  ) {
    try {
      // Convert JSON string to Buffer for blob storage
      const buffer = Buffer.from(eventsJson, "utf-8");
      await put(EVENTS_BLOB_PATH, buffer, {
        access: "public",
        token: process.env.BLOB_READ_WRITE_TOKEN,
        contentType: "application/json",
        allowOverwrite: true,
      });
      return;
    } catch (error) {
      console.error("Error saving events to blob:", error);
      // Log the actual error for debugging
      if (error instanceof Error) {
        console.error("Blob save error details:", error.message, error.stack);
      }
      throw new Error(
        `Failed to save events to blob storage: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  // In development, use local file system
  try {
    await writeFile(EVENTS_FILE_PATH, eventsJson, "utf-8");
  } catch (error) {
    console.error("Error saving events:", error);
    throw new Error("Failed to save events");
  }
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const DEFAULT_IMAGE_WIDTH = 1200;
const DEFAULT_IMAGE_HEIGHT = 1600;
const DEFAULT_GO_LIVE_DAYS = 15;

// NOTE: `strictNullChecks` is off in this repo's tsconfig, so TypeScript will
// not narrow these unions on the falsy branch of an `ok` check. Declaring
// `error` as optional on the success arm keeps `result.error` addressable
// after an `if (!result.ok)` guard without weakening the success payloads.
type ImageDimensionsResult =
  | { error?: string; height: number; ok: true; width: number }
  | { error: string; ok: false };

type BlobUploadResult =
  | { error?: string; ok: true; url: string }
  | { error: string; ok: false };

type BuiltEventsResult =
  | { error?: string; events: EventPoster[]; ok: true }
  | { error: string; ok: false };

// Collect `image0`, `image1`, ... from FormData (legacy indexed submission).
function collectIndexedImages(formData: FormData): File[] {
  const images: File[] = [];
  let index = 0;

  while (true) {
    const image = formData.get(`image${index}`) as File | null;
    if (!(image && image instanceof File) || image.size === 0) {
      break;
    }
    images.push(image);
    index++;
  }

  return images;
}

function collectRepeatedImages(formData: FormData): File[] {
  return formData.getAll("image").filter((img) => {
    return img instanceof File && img.size > 0;
  }) as File[];
}

function collectSingleImage(formData: FormData): File[] {
  const image = formData.get("image") as File;
  return image && image instanceof File && image.size > 0 ? [image] : [];
}

// Upload flow: natural multi-file submission first, indexed names as fallback.
function collectUploadImages(formData: FormData, flyerType: string): File[] {
  if (flyerType !== "multi") {
    return collectSingleImage(formData);
  }

  const repeated = collectRepeatedImages(formData);
  if (repeated.length > 0) {
    return repeated;
  }

  return collectIndexedImages(formData);
}

// Update flow: indexed names first, natural multi-file submission as fallback.
function collectUpdateImages(formData: FormData, flyerType: string): File[] {
  if (flyerType !== "multi") {
    return collectSingleImage(formData);
  }

  const indexed = collectIndexedImages(formData);
  if (indexed.length > 0) {
    return indexed;
  }

  return collectRepeatedImages(formData);
}

// Returns an error message, or null when every file is an acceptable image.
function validateImageFiles(images: File[]): string | null {
  for (const image of images) {
    if (!image.type.startsWith("image/")) {
      return "All files must be images";
    }

    if (image.size > MAX_IMAGE_SIZE) {
      return "Each image size must be less than 10MB";
    }
  }

  return null;
}

// Read pixel dimensions via sharp, falling back to defaults on soft failures.
async function resolveImageDimensions(
  image: File,
  position: number
): Promise<ImageDimensionsResult> {
  try {
    const arrayBuffer = await image.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      console.error(`Image ${position} has empty or invalid data`);
      return {
        ok: false,
        error: `Image ${position} appears to be empty or corrupted. Please try uploading again.`,
      };
    }

    const imageBuffer = Buffer.from(arrayBuffer);
    const metadata = await sharp(imageBuffer).metadata();
    return {
      ok: true,
      width: metadata.width || DEFAULT_IMAGE_WIDTH,
      height: metadata.height || DEFAULT_IMAGE_HEIGHT,
    };
  } catch (sharpError) {
    console.error(`Error processing image ${position} with sharp:`, sharpError);

    // If sharp fails, use default dimensions and continue.
    // The image will still be uploaded, just with default dimensions.
    // Only fail if it's a critical error (not just dimension extraction).
    if (
      sharpError instanceof Error &&
      sharpError.message.includes("Input buffer")
    ) {
      return {
        ok: false,
        error: `Image ${position} could not be processed. The file may be corrupted or in an unsupported format.`,
      };
    }

    return {
      ok: true,
      width: DEFAULT_IMAGE_WIDTH,
      height: DEFAULT_IMAGE_HEIGHT,
    };
  }
}

async function uploadImageToBlob(
  blobPath: string,
  image: File,
  token: string | undefined,
  position: number
): Promise<BlobUploadResult> {
  try {
    const blob = await put(blobPath, image, {
      access: "public",
      token,
    });
    return { ok: true, url: blob.url };
  } catch (blobError) {
    console.error(`Error uploading image ${position} to blob:`, blobError);
    // Return error instead of throwing so callers can surface it verbatim
    return {
      ok: false,
      error: `Failed to upload image ${position}: ${blobError instanceof Error ? blobError.message : "Unknown error"}`,
    };
  }
}

interface BuildEventsParams {
  baseId: string;
  eventDate: string;
  flyerType: string;
  goLiveDays: number;
  images: File[];
  name: string;
  token: string | undefined;
}

// Upload every image and build the matching EventPoster records.
async function buildEventsFromImages({
  baseId,
  eventDate,
  flyerType,
  goLiveDays,
  images,
  name,
  token,
}: BuildEventsParams): Promise<BuiltEventsResult> {
  const blobPrefix = process.env.CMS_BLOB_PREFIX || "events";
  const isMultiPage = flyerType === "multi" && images.length > 1;
  const newEvents: EventPoster[] = [];
  let position = 0;

  for (const image of images) {
    position++;

    // Generate ID with numeric suffix for multi-page (for grouping)
    // Single-page: event-123-abc (no suffix)
    // Multi-page: event-123-abc1, event-123-abc2, etc. (with numeric suffix)
    const eventId = isMultiPage ? `${baseId}${position}` : baseId;

    const dimensions = await resolveImageDimensions(image, position);
    if (!dimensions.ok) {
      return { ok: false, error: dimensions.error };
    }

    const upload = await uploadImageToBlob(
      `${blobPrefix}/${eventId}`,
      image,
      token,
      position
    );
    if (!upload.ok) {
      return { ok: false, error: upload.error };
    }

    newEvents.push({
      id: eventId,
      src: upload.url,
      alt: name,
      height: dimensions.height,
      width: dimensions.width,
      eventDate,
      // Ensure minimum 1 day, default to 15
      goLiveDays: goLiveDays >= 1 ? goLiveDays : DEFAULT_GO_LIVE_DAYS,
    });
  }

  return { ok: true, events: newEvents };
}

// Map a thrown error onto a user-facing message.
function describeEventError(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (error.message.includes("sharp")) {
    return "Error processing image. The image file may be corrupted or in an unsupported format.";
  }
  if (error.message.includes("blob")) {
    return "Error uploading image to storage. Please try again or check your connection.";
  }
  if (error.message.includes("timeout")) {
    return "Upload timed out. The image may be too large. Please try a smaller file.";
  }

  return error.message;
}

// Delete the blob-hosted images backing an event group. Failures are logged.
async function deleteEventGroupBlobs(
  eventsToDelete: EventPoster[],
  errorLabel: string
): Promise<void> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return;
  }

  for (const eventToDelete of eventsToDelete) {
    if (!eventToDelete.src.startsWith("https://")) {
      continue;
    }

    try {
      // Extract blob pathname from URL
      const url = new URL(eventToDelete.src);
      const blobPath = url.pathname.slice(1); // Remove leading slash
      await del(blobPath, { token });
    } catch (blobError) {
      // Log but don't fail if blob deletion fails
      console.error(errorLabel, blobError);
    }
  }
}

// Upload event flyer
export async function uploadEventFlyer(
  _prevState: EventActionState,
  formData: FormData
): Promise<EventActionState> {
  // Check authentication
  const isAuthenticated = await verifyAuth();
  if (!isAuthenticated) {
    return {
      success: false,
      error: "Unauthorized. Please log in.",
    };
  }

  // Check for Vercel Blob token
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) {
    return {
      success: false,
      error:
        "Blob storage is not configured. Please set BLOB_READ_WRITE_TOKEN.",
    };
  }

  try {
    const name = formData.get("name") as string;
    const eventDate = formData.get("eventDate") as string;
    const flyerType = (formData.get("flyerType") as string) || "single";
    const goLiveDaysStr = formData.get("goLiveDays") as string;
    const goLiveDays = goLiveDaysStr
      ? Number.parseInt(goLiveDaysStr, 10)
      : DEFAULT_GO_LIVE_DAYS;

    // Get all images from FormData
    // When file input has multiple attribute, browser submits all files with same name "image"
    const images = collectUploadImages(formData, flyerType);

    if (images.length === 0) {
      return {
        success: false,
        error: "Please select at least one image",
      };
    }

    // Validate all images
    const imageError = validateImageFiles(images);
    if (imageError) {
      return {
        success: false,
        error: imageError,
      };
    }

    // Validate input (using first image for schema validation)
    const validation = eventSchema.safeParse({
      name,
      eventDate,
      image: images[0],
    });

    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message || "Invalid form data",
      };
    }

    // Generate base ID for grouping
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).slice(2, 9);
    const baseId = `event-${timestamp}-${randomStr}`;

    // Read existing events
    const events = await getEvents();

    // Upload all images and create event objects
    const built = await buildEventsFromImages({
      baseId,
      eventDate,
      flyerType,
      goLiveDays,
      images,
      name,
      token: blobToken,
    });

    if (!built.ok) {
      return {
        success: false,
        error: built.error,
      };
    }

    // Add all new events
    events.push(...built.events);

    // Save to JSON file
    await saveEvents(events);

    return {
      success: true,
      eventId: baseId,
    };
  } catch (error) {
    console.error("Error uploading event:", error);
    // Ensure we always return a valid response object
    return {
      success: false,
      error: describeEventError(error, "Failed to upload event"),
    };
  }
}

// Delete event (deletes entire group for multi-page events)
export async function deleteEvent(
  eventId: string
): Promise<{ success: boolean; error?: string }> {
  // Check authentication
  const isAuthenticated = await verifyAuth();
  if (!isAuthenticated) {
    return {
      success: false,
      error: "Unauthorized. Please log in.",
    };
  }

  try {
    // Read existing events
    const events = await getEvents();

    // Find all events with matching base ID (handles multi-page events)
    const baseId = getEventBaseId(eventId);
    const eventsToDelete = events.filter((e) => {
      return isEventInGroup(e, baseId);
    });

    if (eventsToDelete.length === 0) {
      return {
        success: false,
        error: "Event not found",
      };
    }

    // Delete all blob images for this event group
    await deleteEventGroupBlobs(eventsToDelete, "Error deleting blob:");

    // Remove all events in the group from array
    const filteredEvents = removeEventGroup(events, baseId);

    // Save to JSON file
    await saveEvents(filteredEvents);

    return {
      success: true,
    };
  } catch (error) {
    console.error("Error deleting event:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete event",
    };
  }
}

interface ReplaceImagesParams {
  baseId: string;
  eventDate: string;
  events: EventPoster[];
  eventsToUpdate: EventPoster[];
  flyerType: string;
  formData: FormData;
  goLiveDays: number;
  name: string;
  token: string | undefined;
}

// Swap every image in an event group for freshly uploaded ones.
// Returns an error state, or null once the new group has been saved.
async function replaceEventGroupImages({
  baseId,
  eventDate,
  events,
  eventsToUpdate,
  flyerType,
  formData,
  goLiveDays,
  name,
  token,
}: ReplaceImagesParams): Promise<EventActionState | null> {
  // Get all new images from FormData
  const newImages = collectUpdateImages(formData, flyerType);

  if (newImages.length === 0) {
    return {
      success: false,
      error: "Please select at least one image to replace",
    };
  }

  // Validate all images
  const imageError = validateImageFiles(newImages);
  if (imageError) {
    return {
      success: false,
      error: imageError,
    };
  }

  // Delete old blob images
  await deleteEventGroupBlobs(eventsToUpdate, "Error deleting old blob:");

  // Upload new images and create updated event objects
  const built = await buildEventsFromImages({
    baseId,
    eventDate,
    flyerType,
    goLiveDays,
    images: newImages,
    name,
    token,
  });

  if (!built.ok) {
    return {
      success: false,
      error: built.error,
    };
  }

  // Save to JSON file
  await saveEvents(replaceEventGroup(events, baseId, built.events));

  return null;
}

// Apply metadata-only edits to every event in a group.
function applyEventGroupMetadata(
  events: EventPoster[],
  baseId: string,
  name: string,
  eventDate: string,
  goLiveDays: number
): EventPoster[] {
  return events.map((e) => {
    if (isEventInGroup(e, baseId)) {
      return {
        ...e,
        alt: name,
        eventDate,
        goLiveDays: goLiveDays >= 1 ? goLiveDays : DEFAULT_GO_LIVE_DAYS,
      };
    }
    return e;
  });
}

// Update event
export async function updateEvent(
  _prevState: EventActionState,
  formData: FormData
): Promise<EventActionState> {
  // Check authentication
  const isAuthenticated = await verifyAuth();
  if (!isAuthenticated) {
    return {
      success: false,
      error: "Unauthorized. Please log in.",
    };
  }

  // Check for Vercel Blob token if images are being updated
  const hasNewImages = formData.get("hasNewImages") === "true";
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (hasNewImages && !blobToken) {
    return {
      success: false,
      error:
        "Blob storage is not configured. Please set BLOB_READ_WRITE_TOKEN.",
    };
  }

  try {
    const eventId = formData.get("eventId") as string;
    const name = formData.get("name") as string;
    const eventDate = formData.get("eventDate") as string;
    const goLiveDaysStr = formData.get("goLiveDays") as string;
    const goLiveDays = goLiveDaysStr
      ? Number.parseInt(goLiveDaysStr, 10)
      : DEFAULT_GO_LIVE_DAYS;
    const flyerType = (formData.get("flyerType") as string) || "single";

    if (!(eventId && name && eventDate)) {
      return {
        success: false,
        error: "Missing required fields",
      };
    }

    // Validate date format
    const dateValidation = z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? "Event date is required"
            : "Invalid value",
      })
      .regex(EVENT_DATE_REGEX, "Date must be in YYYY-MM-DD format")
      .safeParse(eventDate);
    if (!dateValidation.success) {
      return {
        success: false,
        error: "Date must be in YYYY-MM-DD format",
      };
    }

    // Read existing events
    const events = await getEvents();

    // Find all events with matching base ID (handles multi-page events)
    // For single events, baseId = eventId
    // For multi-page, baseId = eventId without numeric suffix
    const baseId = getEventBaseId(eventId);
    const eventsToUpdate = events.filter((e) => {
      return isEventInGroup(e, baseId);
    });

    if (eventsToUpdate.length === 0) {
      return {
        success: false,
        error: "Event not found",
      };
    }

    // If new images are provided, handle image replacement
    if (hasNewImages) {
      const replaceError = await replaceEventGroupImages({
        baseId,
        eventDate,
        events,
        eventsToUpdate,
        flyerType,
        formData,
        goLiveDays,
        name,
        token: blobToken,
      });

      if (replaceError) {
        return replaceError;
      }
    } else {
      // No new images, just update metadata
      const updatedEvents = applyEventGroupMetadata(
        events,
        baseId,
        name,
        eventDate,
        goLiveDays
      );

      // Save to JSON file
      await saveEvents(updatedEvents);
    }

    return {
      success: true,
      eventId: baseId,
    };
  } catch (error) {
    console.error("Error updating event:", error);
    // Provide more specific error messages
    return {
      success: false,
      error: describeEventError(error, "Failed to update event"),
    };
  }
}

// Migrate events from JSON file to Blob Storage (manual migration)
export async function migrateEventsToBlob(): Promise<{
  success: boolean;
  error?: string;
  migrated?: number;
}> {
  // Check authentication
  const isAuthenticated = await verifyAuth();
  if (!isAuthenticated) {
    return {
      success: false,
      error: "Unauthorized. Please log in.",
    };
  }

  // Only run in production
  if (
    process.env.NODE_ENV !== "production" ||
    !process.env.BLOB_READ_WRITE_TOKEN
  ) {
    return {
      success: false,
      error:
        "Migration only works in production with BLOB_READ_WRITE_TOKEN set",
    };
  }

  try {
    // Check if blob already exists
    const { list } = await import("@vercel/blob");
    const blobs = await list({
      prefix: EVENTS_BLOB_PATH,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    if (blobs.blobs.length > 0) {
      return {
        success: false,
        error: "Events already migrated to blob storage",
      };
    }

    // Read from JSON file
    const fileContents = await readFile(EVENTS_FILE_PATH, "utf-8");
    const events = JSON.parse(fileContents) as EventPoster[];

    if (events.length === 0) {
      return {
        success: false,
        error: "No events found to migrate",
      };
    }

    // Save to blob storage
    await saveEvents(events);

    return {
      success: true,
      migrated: events.length,
    };
  } catch (error) {
    console.error("Error migrating events:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to migrate events",
    };
  }
}

// Toggle forceGoLive for an event (bypasses goLiveDays logic)
export async function toggleForceGoLive(
  eventId: string,
  forceGoLive: boolean
): Promise<{ success: boolean; error?: string }> {
  // Check authentication
  const isAuthenticated = await verifyAuth();
  if (!isAuthenticated) {
    return {
      success: false,
      error: "Unauthorized. Please log in.",
    };
  }

  try {
    // Read existing events
    const events = await getEvents();

    // Find all events with matching base ID (handles multi-page events)
    const baseId = getEventBaseId(eventId);

    // Update all events in the group
    const updatedEvents = events.map((e) => {
      if (isEventInGroup(e, baseId)) {
        return {
          ...e,
          forceGoLive,
        };
      }
      return e;
    });

    // Save to JSON file
    await saveEvents(updatedEvents);

    return {
      success: true,
    };
  } catch (error) {
    console.error("Error toggling force go live:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to toggle force go live",
    };
  }
}

// Force push an event (enable forceGoLive)
export async function forcePushEvent(
  eventId: string
): Promise<{ success: boolean; error?: string }> {
  return await toggleForceGoLive(eventId, true);
}
