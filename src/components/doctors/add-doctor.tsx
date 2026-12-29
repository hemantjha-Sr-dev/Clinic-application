"use client";

import { useState } from "react";
import { Stethoscope } from "lucide-react";
import { Field } from "@/components/controls";
import { Drawer, DrawerBody, DrawerFooter, DrawerSection } from "@/components/drawer";
import { addDoctor } from "@/server/actions";

function DoctorForm({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    const result = await addDoctor(String(fields.get("name")), String(fields.get("room"))).catch(() => ({ error: "Something went wrong. Try again." }));
    setBusy(false);
    if (result.error) return setError(result.error);
    onAdded();
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DrawerBody>
        <DrawerSection title="Doctor">
          <div className="flex flex-col gap-3">
            <Field label="Name" name="name" placeholder="Dr. Sharma" autoComplete="off" />
            <Field label="Room" name="room" placeholder="Room 1" autoComplete="off" />
          </div>
        </DrawerSection>
      </DrawerBody>
      <DrawerFooter submit="Add doctor" onCancel={onClose} busy={busy}>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      </DrawerFooter>
    </form>
  );
}

export function AddDoctor({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  return (
    <Drawer open={open} onClose={onClose} icon={Stethoscope} title="Add doctor" description="Each doctor has their own queue.">
      <DoctorForm onClose={onClose} onAdded={onAdded} />
    </Drawer>
  );
}
