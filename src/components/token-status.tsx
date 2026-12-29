import { BellRing, CircleCheck, Clock, Users } from "lucide-react";
import { Panel, Progress } from "@/components/dashboard/parts";
import { PublicShell } from "@/components/public-shell";

/** A patient's place in one doctor's queue. */
export function TokenStatus({ number, status, recalled, doctor, room, serving, done, ahead, wait }: {
  number: number; status: "waiting" | "serving" | "done" | "skipped" | "expired"; recalled: boolean;
  doctor: string; room: string; serving?: number; done: number; ahead: number; wait: number;
}) {
  const [message, Icon] =
    status === "expired" ? (["This token was for an earlier day", Clock] as const)
      : status === "done" ? (["This token is done", CircleCheck] as const)
        : status === "serving" ? ([recalled ? "You are being called again" : "It is your turn", BellRing] as const)
          : status === "skipped" ? (["You were skipped, ask at the front desk", BellRing] as const)
            : ahead <= 3 ? (["Almost your turn, stay nearby", BellRing] as const)
              : (["Please wait, we will call you", Clock] as const);

  return (
    <PublicShell title={`Token ${number}`} subtitle={`${doctor} · ${room}`}>
      <p role="status" className="flex items-center gap-3 rounded-card bg-banner p-4 font-bold text-banner-foreground">
        <Icon className="size-6 shrink-0" /> {message}
      </p>
      {status !== "expired" && (
        <>
          <dl className="grid grid-cols-3 gap-3 text-center">
            {([["Now serving", serving ?? "–", Users], ["Ahead of you", ahead, Users], ["Approx. wait", `${wait}m`, Clock]] as const).map(([label, value]) => (
              <Panel key={label} className="px-1">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-3xl font-bold">{value}</dd>
              </Panel>
            ))}
          </dl>
          <Panel>
            <h2 className="mb-3 font-bold">Queue progress</h2>
            <Progress done={done} total={done + ahead + 1} />
          </Panel>
        </>
      )}
    </PublicShell>
  );
}
