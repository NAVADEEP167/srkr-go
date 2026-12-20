// GO FAN photo wall: public gallery, public photo uploads, and the host's
// review queue. Deployed to Supabase as the "go-fan" Edge Function with
// "Verify JWT" off (it does its own host-password check).
//
// This copy in the repo is the source of truth. To deploy a change:
//   Supabase dashboard -> Edge Functions -> go-fan -> paste this file.

// The version is pinned here, not in a deno.json, so this one file can be
// pasted into the dashboard as it is.
// deno-lint-ignore no-import-prefix
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  Deno.env.get("SUPABASE_SECRET_KEY");

const BUCKET = "go-fan-photos";
const MAX_BYTES = 4 * 1024 * 1024;

// Photo uploads allowed per hour: per phone, and per network (the whole
// campus Wi-Fi shares one network address).
const UPLOADS_PER_DEVICE_PER_HOUR = 5;
const UPLOADS_PER_NETWORK_PER_HOUR = 60;

// Nice names for the original destinations. Any other campus
// destination id is accepted and uses the name sent by the app.
const LOCATION_NAMES: Record<string, string> = {
  "main-gate": "Main Gate",
  "admin": "Administration",
  "library": "Library",
  "canteen": "Canteen",
  "dispensary": "Dispensary",
  "gym": "Gym",
  "srujana-vatika": "Srujana Vatika",
};

// Valid destination ids look like: estate-office, s-block, cse
const LOCATION_ID_PATTERN = /^[a-z0-9-]{2,60}$/;

const DEVICE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function prettifyLocationId(id: string): string {
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unknown server error.";
}

// Same address order the database uses for direct calls.
function getClientKey(req: Request): string {
  const h = req.headers;

  const key =
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    (h.get("x-forwarded-for") || "").split(",")[0] ||
    "unknown";

  return key.trim().slice(0, 100) || "unknown";
}

// The random per-browser key sent by the app (srkr-error-report.js).
// Lockouts and limits use it so one person can't block the whole campus
// Wi-Fi. Anything that isn't a UUID counts as "no device key".
function getDeviceId(body: Record<string, unknown>): string | null {
  const id = cleanText(body.device_id, 40);
  return DEVICE_ID_PATTERN.test(id) ? id : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return reply({ ok: false, message: "Use POST." }, 405);
  }

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error("Missing Supabase server environment variables.");
    return reply({
      ok: false,
      message: "Server configuration is incomplete.",
    }, 500);
  }

  const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  try {
    const contentType = req.headers.get("content-type") || "";

    let body: Record<string, unknown>;
    let file: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();

      body = Object.fromEntries(
        [...form.entries()].filter(
          ([, value]) => typeof value === "string",
        ),
      );

      const candidate = form.get("photo");
      if (candidate instanceof File) {
        file = candidate;
      }
    } else if (contentType.includes("application/json")) {
      const parsed: unknown = await req.json();

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        return reply({
          ok: false,
          message: "Invalid JSON request body.",
        }, 400);
      }

      body = parsed as Record<string, unknown>;
    } else {
      return reply({
        ok: false,
        message: "Unsupported request format.",
      }, 415);
    }

    const action = cleanText(body.action, 30);
    const clientKey = getClientKey(req);
    const deviceId = getDeviceId(body);

    // Public gallery: approved photos only.
    if (action === "gallery") {
      const locationId = cleanText(body.location_id, 80);

      // An empty id means "all destinations".
      if (locationId && !LOCATION_ID_PATTERN.test(locationId)) {
        return reply({
          ok: false,
          message: "Invalid campus destination.",
        }, 400);
      }

      let query = db
        .from("go_fan_posts")
        .select(
          "id, caption, location_name, location_id, storage_path, image_size_bytes, created_at",
        )
        .eq("status", "approved");

      if (locationId) {
        query = query.eq("location_id", locationId);
      }

      const { data, error } = await query
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      const posts = [];

      for (const post of data ?? []) {
        const { data: signed, error: signError } = await db.storage
          .from(BUCKET)
          .createSignedUrl(post.storage_path, 3600);

        if (signError || !signed?.signedUrl) {
          console.error(
            "Could not sign an approved image.",
            signError?.message,
          );
          continue;
        }

        posts.push({
          ...post,
          image_url: signed.signedUrl,
        });
      }

      return reply({ ok: true, posts });
    }

    // Host actions: verify host before proceeding.
    if (
      action === "queue" ||
      action === "review" ||
      action === "delete"
    ) {
      const password = cleanText(body.password, 500);

      if (!password) {
        return reply({
          ok: false,
          message: "Host password is required.",
        }, 400);
      }

      // Lockout per device (2 wrong tries = 1 hour), with a higher limit
      // per network. Phones a host has logged in on are never locked out
      // by other people's wrong tries.
      const { data: verification, error: verifyError } =
        await db.rpc("verify_srkr_host_for_client", {
          p_password: password,
          p_client_key: clientKey,
          p_device: deviceId,
        });

      if (verifyError) {
        console.error(
          "Host verification RPC failed:",
          verifyError.message,
        );
        throw verifyError;
      }

      if (verification?.ok !== true) {
        return reply({
          ok: false,
          blocked: verification?.blocked === true,
          retry_after_seconds: verification?.retry_after_seconds ?? null,
          message: verification?.message || "Host verification failed.",
        }, verification?.blocked === true ? 429 : 401);
      }

      // Host queue.
      if (action === "queue") {
        const { data, error } = await db
          .from("go_fan_posts")
          .select(
            "id, caption, location_name, location_id, storage_path, image_size_bytes, status, created_at",
          )
          .eq("status", "pending")
          .order("created_at", { ascending: true })
          .limit(100);

        if (error) throw error;

        const posts = [];

        for (const post of data ?? []) {
          const { data: signed, error: signError } = await db.storage
            .from(BUCKET)
            .createSignedUrl(post.storage_path, 300);

          if (signError || !signed?.signedUrl) {
            console.error(
              "Could not sign a pending image.",
              signError?.message,
            );
            continue;
          }

          posts.push({
            ...post,
            image_url: signed.signedUrl,
          });
        }

        // Clean up any rejected-photo files left behind by earlier reviews
        // or a temporary Storage API failure. Keep rejected DB rows as history.
        let rejectedImagesCleaned = 0;
        const { data: rejectedPosts, error: rejectedQueryError } = await db
          .from("go_fan_posts")
          .select("id, storage_path")
          .eq("status", "rejected")
          .limit(1000);

        if (rejectedQueryError) {
          console.error(
            "Could not load rejected GO FAN images for cleanup:",
            rejectedQueryError.message,
          );
        } else {
          const rejectedPaths = (rejectedPosts ?? [])
            .map((post) => post.storage_path)
            .filter((path): path is string =>
              typeof path === "string" && path.length > 0
            );

          if (rejectedPaths.length > 0) {
            const { data: removedObjects, error: cleanupError } = await db.storage
              .from(BUCKET)
              .remove(rejectedPaths);

            if (cleanupError) {
              console.error(
                "Rejected GO FAN image cleanup batch failed:",
                cleanupError.message,
              );
            } else {
              rejectedImagesCleaned = removedObjects?.length ?? 0;
            }
          }
        }

        return reply({
          ok: true,
          posts,
          rejected_images_cleaned: rejectedImagesCleaned,
        });
      }

      const postId = Number(body.post_id);

      if (!Number.isSafeInteger(postId) || postId <= 0) {
        return reply({
          ok: false,
          message: "Invalid post ID.",
        }, 400);
      }

      // Approve / reject.
      if (action === "review") {
        const requestedDecision =
          cleanText(body.decision, 20).toLowerCase();

        const decisionMap: Record<string, string> = {
          approve: "approve",
          approved: "approve",
          reject: "reject",
          rejected: "reject",
        };

        const decision = decisionMap[requestedDecision];

        if (!decision) {
          return reply({
            ok: false,
            message: "Invalid decision. Use approve or reject.",
          }, 400);
        }

        const { data, error } = await db.rpc(
          "srkr_host_review_go_fan",
          {
            p_password: password,
            p_post_id: postId,
            p_decision: decision,
          },
        );

        if (error) {
          console.error("GO FAN review RPC failed:", error.message);
          throw error;
        }

        if (data?.ok !== true) {
          console.error(
            "GO FAN review was not accepted:",
            data?.message || "Unknown review error.",
          );

          return reply({
            ok: false,
            message: data?.message || "Review failed.",
          }, 400);
        }

        let rejectedImageDeleted: boolean | null = null;

        if (decision === "reject") {
          const { data: rejectedPost, error: rejectedLookupError } = await db
            .from("go_fan_posts")
            .select("storage_path")
            .eq("id", postId)
            .maybeSingle();

          if (rejectedLookupError || !rejectedPost?.storage_path) {
            console.error(
              "Could not locate rejected GO FAN image for cleanup:",
              rejectedLookupError?.message || "Storage path missing.",
            );
            rejectedImageDeleted = false;
          } else {
            const { error: storageDeleteError } = await db.storage
              .from(BUCKET)
              .remove([rejectedPost.storage_path]);

            if (storageDeleteError) {
              console.error(
                "Rejected GO FAN image cleanup failed:",
                storageDeleteError.message,
              );
              rejectedImageDeleted = false;
            } else {
              rejectedImageDeleted = true;
            }
          }
        }

        return reply({
          ok: true,
          status: data.status,
          storage_deleted: rejectedImageDeleted,
          message: decision === "approve"
            ? "Photo approved successfully."
            : rejectedImageDeleted
              ? "Photo rejected and its image permanently deleted."
              : "Photo rejected. Image cleanup will be retried when the host queue is refreshed.",
        });
      }

      // Permanent deletion: host verification above is mandatory.
      const { data: post, error: findError } = await db
        .from("go_fan_posts")
        .select("id, storage_path")
        .eq("id", postId)
        .maybeSingle();

      if (findError) throw findError;

      if (!post) {
        return reply({
          ok: false,
          message: "Submission not found.",
        }, 404);
      }

      const { error: storageError } = await db.storage
        .from(BUCKET)
        .remove([post.storage_path]);

      if (storageError) {
        console.error(
          "Storage deletion failed:",
          storageError.message,
        );

        return reply({
          ok: false,
          message: "Image deletion failed. The record was retained.",
        }, 500);
      }

      const { data: deletedPost, error: deleteRowError } = await db
        .from("go_fan_posts")
        .delete()
        .eq("id", postId)
        .select("id")
        .maybeSingle();

      if (deleteRowError || !deletedPost) {
        console.error(
          "Database cleanup after deletion failed:",
          deleteRowError?.message || "Post row was not deleted.",
        );

        return reply({
          ok: false,
          message:
            "Image removed, but database record cleanup failed. Contact the administrator.",
        }, 500);
      }

      return reply({
        ok: true,
        message: "Photo permanently deleted.",
      });
    }

    // Public photo submission.
    if (action === "submit") {
      if (!file) {
        return reply({
          ok: false,
          message: "Select a photo.",
        }, 400);
      }

      if (
        !ALLOWED_TYPES.has(file.type) ||
        file.size <= 0 ||
        file.size > MAX_BYTES
      ) {
        return reply({
          ok: false,
          message: "Use a JPEG, PNG, or WebP photo up to 4 MB.",
        }, 400);
      }

      const caption = cleanText(body.caption, 240);
      const locationId = cleanText(body.location_id, 80);

      if (!LOCATION_ID_PATTERN.test(locationId)) {
        return reply({
          ok: false,
          message: "Select a valid campus destination.",
        }, 400);
      }

      // Known names first, then the name sent by the app,
      // then a readable version of the id.
      const location =
        LOCATION_NAMES[locationId] ||
        cleanText(body.location_name, 80) ||
        prettifyLocationId(locationId);

      if (!caption) {
        return reply({
          ok: false,
          message: "Caption is required.",
        }, 400);
      }

      // Upload limit, checked before anything is stored.
      const { data: allowed, error: limitError } = await db.rpc(
        "srkr_rate_limit_for_client",
        {
          p_action: "go_fan_submit",
          p_ip: clientKey,
          p_device: deviceId,
          p_device_max: UPLOADS_PER_DEVICE_PER_HOUR,
          p_ip_max: UPLOADS_PER_NETWORK_PER_HOUR,
          p_window_seconds: 3600,
        },
      );

      if (limitError) throw limitError;

      if (allowed !== true) {
        return reply({
          ok: false,
          message: "Too many photos sent. Please try again in an hour.",
        }, 429);
      }

      const extension: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };

      const path =
        `pending/${crypto.randomUUID()}.${extension[file.type]}`;

      const { error: uploadError } = await db.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: post, error: insertError } = await db
        .from("go_fan_posts")
        .insert({
          caption,
          location_name: location,
          location_id: locationId,
          storage_path: path,
          image_size_bytes: file.size,
          status: "pending",
        })
        .select("id, status, image_size_bytes")
        .single();

      if (insertError) {
        const { error: cleanupError } = await db.storage
          .from(BUCKET)
          .remove([path]);

        if (cleanupError) {
          console.error(
            "Failed to clean up an unlinked upload.",
            cleanupError.message,
          );
        }

        throw insertError;
      }

      return reply({
        ok: true,
        message: "Photo submitted for host approval.",
        post,
      }, 201);
    }

    return reply({
      ok: false,
      message: "Unknown action.",
    }, 400);
  } catch (error) {
    console.error(
      "GO FAN request failed:",
      errorMessage(error),
    );

    return reply({
      ok: false,
      message: "The request failed. Check the Edge Function logs.",
    }, 500);
  }
});
