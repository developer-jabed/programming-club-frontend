"use client";

import { useActionState, useState } from "react";
import { Pencil, X, Loader2 } from "lucide-react";
import { updateUser } from "@/service";

type UserData = {
  id: string;
  name: string;
  phone?: string | null;
  roll?: string | null;
  semester?: number | null;
  shift?: string | null;
  group?: string | null;
  registration?: string | null;
  bloodGroup?: string | null;
  presentAddress?: string | null;
  profilePicture?: string | null;
};

type State = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
} | null;

// TODO: match your Prisma `Shift` enum values
const SHIFT_OPTIONS = ["MORNING", "DAY"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// text-base on mobile stops iOS from zooming into inputs
const inputCls =
  "mt-1 block w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-primary/30 sm:text-sm";

// Columns follow the space available, not the screen width
const gridCls =
  "grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4";

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={name} className="block min-w-0 text-sm">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-destructive">{error}</span>
      )}
    </label>
  );
}

export default function UpdatePortfolio({ user }: { user: UserData }) {
  const [open, setOpen] = useState(false);
  const [removePic, setRemovePic] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const clearPreview = () =>
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });

  const close = () => {
    setOpen(false);
    setRemovePic(false);
    clearPreview();
  };

  // Close/reset inside the action itself: no effect, no cascading renders.
  const [state, action, pending] = useActionState<State, FormData>(
    async (prev, formData) => {
      const res = await updateUser(user.id, prev, formData);
      // the form resets the file input, so reset its preview too
      clearPreview();
      if (res?.success) close();
      return res as State;
    },
    null
  );

  const err = (k: string) => state?.errors?.[k];
  const currentPic = removePic ? null : preview ?? user.profilePicture;

  if (!open) {
    return (
      <div className="w-full space-y-2">
        {state?.success && (
          <p className="text-sm text-green-600">{state.message}</p>
        )}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground sm:w-auto"
        >
          <Pencil className="h-4 w-4" />
          Edit profile
        </button>
      </div>
    );
  }

  return (
    <section className="w-full min-w-0 rounded-2xl border border-border bg-card p-4 text-left sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Edit profile</h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="rounded-md p-2 text-muted-foreground hover:bg-muted"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role, email and status are intentionally NOT included,
          so updateUser never sends them and they stay unchanged. */}
      <form action={action} className="space-y-5">
        {/* Picture: stacked on mobile, side by side on larger screens */}
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          {currentPic ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentPic}
              alt={user.name}
              className="h-24 w-24 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">
              No photo
            </div>
          )}

          <div className="w-full min-w-0 space-y-2 text-sm">
            <input
              type="file"
              name="profilePicture"
              accept="image/*"
              aria-label="Profile picture"
              className="block w-full min-w-0 text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setPreview((old) => {
                  if (old) URL.revokeObjectURL(old);
                  return f ? URL.createObjectURL(f) : null;
                });
                if (f) setRemovePic(false);
              }}
            />
            {err("profilePicture") && (
              <p className="text-xs text-destructive">
                {err("profilePicture")}
              </p>
            )}
            {user.profilePicture && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={removePic}
                  onChange={(e) => setRemovePic(e.target.checked)}
                  className="h-4 w-4"
                />
                Remove current photo
              </label>
            )}
            <input
              type="hidden"
              name="removeProfilePicture"
              value={removePic ? "true" : "false"}
            />
          </div>
        </div>

        <div className={gridCls}>
          <Field label="Name" name="name" error={err("name")}>
            <input
              id="name"
              name="name"
              autoComplete="name"
              defaultValue={user.name}
              required
              className={inputCls}
            />
          </Field>

          <Field label="Phone" name="phone" error={err("phone")}>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={user.phone ?? ""}
              className={inputCls}
            />
          </Field>

          <Field label="Roll" name="roll" error={err("roll")}>
            <input
              id="roll"
              name="roll"
              defaultValue={user.roll ?? ""}
              className={inputCls}
            />
          </Field>

          <Field
            label="Registration"
            name="registration"
            error={err("registration")}
          >
            <input
              id="registration"
              name="registration"
              defaultValue={user.registration ?? ""}
              className={inputCls}
            />
          </Field>

          <Field label="Semester" name="semester" error={err("semester")}>
            <input
              id="semester"
              name="semester"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={user.semester ?? ""}
              className={inputCls}
            />
          </Field>

          <Field label="Shift" name="shift" error={err("shift")}>
            <select
              id="shift"
              name="shift"
              defaultValue={user.shift ?? ""}
              className={inputCls}
            >
              <option value="">— None —</option>
              {SHIFT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Group" name="group" error={err("group")}>
            <input
              id="group"
              name="group"
              defaultValue={user.group ?? ""}
              className={inputCls}
            />
          </Field>

          <Field
            label="Blood group"
            name="bloodGroup"
            error={err("bloodGroup")}
          >
            <select
              id="bloodGroup"
              name="bloodGroup"
              defaultValue={user.bloodGroup ?? ""}
              className={inputCls}
            >
              <option value="">— None —</option>
              {BLOOD_GROUPS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          label="Present address"
          name="presentAddress"
          error={err("presentAddress")}
        >
          <textarea
            id="presentAddress"
            name="presentAddress"
            rows={3}
            defaultValue={user.presentAddress ?? ""}
            className={inputCls}
          />
        </Field>

        {state && !state.success && state.message && (
          <p className="text-sm text-destructive">{state.message}</p>
        )}

        {/* Full-width buttons on mobile, Save on top */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={close}
            className="rounded-lg border border-border px-4 py-2.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </button>
        </div>
      </form>
    </section>
  );
}