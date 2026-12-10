"use client";

import { useState } from "react";

import { api } from "@/platform/lib/api";
import { day, downloadCsv, errorText, methodLabel, rwf, rwfLabel, when } from "@/platform/v2/format";
import { RoleGate } from "@/platform/v2/Shell";
import {
  Badge, Bar, Button, Card, Empty, ErrorNote, Field, inputClass, Loading, Modal, Page, Stat, StatGrid, Table, Td,
} from "@/platform/v2/ui";
import { useLoad } from "@/platform/v2/useLoad";

type Total = { amount: string; payments: number };
type Payout = {
  date: string; ref: string; title: string; client: string; method: string; paid: string; to_wallet: string;
  state: "received" | "unverified" | "on_the_way" | "failed";
};
type DevPayment = { id: string; amount: string; paid_on: string; reference: string; note: string; recorded_by: string };
type Lump = { id: string; amount: string; received_on: string; reference: string; note: string; recorded_by: string };
type Wallet = {
  received: Total & { with_lumps: string };
  unverified: Total & { arrived: string; missing: string; lumps: Lump[] };
  on_the_way: Total; failed: Total;
  by_day: { date: string; amount: string }[];
  payouts: Payout[];
  developer: { owed: string; paid: string; to_pay: string; on_received: string; payable_now: string; payments: DevPayment[] };
};

const STATE: Record<Payout["state"], { label: string; tone: "green" | "amber" | "red" }> = {
  received: { label: "On your MoMo", tone: "green" },
  unverified: { label: "Not seen on MoMo", tone: "red" },
  on_the_way: { label: "On the way", tone: "amber" },
  failed: { label: "Failed at Weflexfy", tone: "red" },
};

export default function AdminWalletPage() {
  return (
    <RoleGate roles={["ADMIN"]}>
      <WalletPage />
    </RoleGate>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

function WalletPage() {
  const { data, error, loading, reload } = useLoad(() => api.get<Wallet>("/dashboard/admin/wallet/").then((r) => r.data));
  const [show, setShow] = useState<"" | Payout["state"]>("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ amount: "", paid_on: today(), reference: "", note: "" });
  const [busy, setBusy] = useState("");
  const [formError, setFormError] = useState("");
  const [addingLump, setAddingLump] = useState(false);
  const [lumpForm, setLumpForm] = useState({ amount: "", received_on: today(), reference: "", note: "" });

  if (loading && !data) return <Loading />;
  if (!data) return <Page title="Wallet"><ErrorNote>{error}</ErrorNote></Page>;

  const dev = data.developer;
  const rows = data.payouts.filter((p) => !show || p.state === show);
  const maxDay = Math.max(1, ...data.by_day.map((d) => Number(d.amount)));

  const save = async () => {
    setBusy("save");
    setFormError("");
    try {
      await api.post("/dashboard/admin/wallet/developer-payments/", form);
      setAdding(false);
      setForm({ amount: "", paid_on: today(), reference: "", note: "" });
      await reload();
    } catch (e) {
      setFormError(errorText(e));
    } finally {
      setBusy("");
    }
  };

  const saveLump = async () => {
    setBusy("lump");
    setFormError("");
    try {
      await api.post("/dashboard/admin/wallet/lump-transfers/", lumpForm);
      setAddingLump(false);
      setLumpForm({ amount: "", received_on: today(), reference: "", note: "" });
      await reload();
    } catch (e) {
      setFormError(errorText(e));
    } finally {
      setBusy("");
    }
  };

  const removeLump = async (l: Lump) => {
    if (!window.confirm(`Remove the record of ${rwfLabel(l.amount)} received on ${day(l.received_on)}?`)) return;
    setBusy(l.id);
    try {
      await api.delete(`/dashboard/admin/wallet/lump-transfers/${l.id}/`);
      await reload();
    } finally {
      setBusy("");
    }
  };

  const unv = data.unverified;

  const remove = async (p: DevPayment) => {
    if (!window.confirm(`Remove the record of ${rwfLabel(p.amount)} given on ${day(p.paid_on)}?`)) return;
    setBusy(p.id);
    try {
      await api.delete(`/dashboard/admin/wallet/developer-payments/${p.id}/`);
      await reload();
    } finally {
      setBusy("");
    }
  };

  return (
    <Page
      title="Wallet"
      subtitle="Money Weflexfy has sent to Ozone's MoMo after its fee, and what Ozone owes the developer."
      actions={
        <Button
          onClick={() =>
            downloadCsv("wallet-payouts.csv", ["When", "Reference", "For", "Organiser", "Paid with", "Customer paid", "To wallet", "Status"],
              data.payouts.map((p) => [when(p.date), p.ref, p.title, p.client, methodLabel[p.method] ?? p.method, p.paid, p.to_wallet, STATE[p.state].label]))
          }
        >
          Download payouts
        </Button>
      }
    >
      <StatGrid min={220}>
        <Stat
          dark
          label="Received on your MoMo"
          value={rwf(data.received.with_lumps)}
          unit="RWF"
          note={Number(unv.arrived) > 0
            ? `${data.received.payments} payouts confirmed + ${rwfLabel(unv.arrived)} sent without a payout list`
            : `${data.received.payments} payouts confirmed by Weflexfy`}
        />
        <Stat
          label="Missing: Weflexfy says sent, not on MoMo"
          value={rwf(unv.missing)}
          unit="RWF"
          tone="red"
          note={`Weflexfy says ${rwfLabel(unv.amount)} sent for ${unv.payments} payouts; ${rwfLabel(unv.arrived)} arrived`}
        />
        <Stat label="On the way" value={rwf(data.on_the_way.amount)} unit="RWF" tone="amber" note={`${data.on_the_way.payments} payouts not confirmed yet`} />
        <Stat label="Failed at Weflexfy" value={rwf(data.failed.amount)} unit="RWF" tone="red" note={`${data.failed.payments} payouts — ask Weflexfy to resend`} />
      </StatGrid>

      {(unv.payments > 0 || unv.lumps.length > 0) && (
        <Card
          title="Money from Weflexfy without a payout list"
          actions={<Button small onClick={() => { setFormError(""); setAddingLump(true); }}>+ Record money received</Button>}
        >
          <p className="m-0 text-xs text-[#5B6472]">
            Weflexfy reported {unv.payments} payouts as sent ({rwfLabel(unv.amount)}) that were not seen one by one on your MoMo.
            Record here any amount that did arrive for them. Once you know which payouts it covers, they can be confirmed one by one and this record removed.
          </p>
          {unv.lumps.length > 0 ? (
            <Table head={["Received on", "Amount", "Reference", "Note", "Recorded by", ""]} minWidth={640}>
              {unv.lumps.map((l) => (
                <tr key={l.id}>
                  <Td first>{day(l.received_on)}</Td>
                  <Td className="font-semibold tabular-nums">{rwfLabel(l.amount)}</Td>
                  <Td className="font-mono text-xs">{l.reference || "—"}</Td>
                  <Td>{l.note || "—"}</Td>
                  <Td className="text-xs text-[#5B6472]">{l.recorded_by || "—"}</Td>
                  <Td last className="text-right"><Button small kind="ghost" busy={busy === l.id} onClick={() => removeLump(l)}>Remove</Button></Td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty>No money recorded for these payouts yet.</Empty>
          )}
        </Card>
      )}

      <Card
        title="Developer's share"
        actions={<Button kind="primary" small onClick={() => { setFormError(""); setAdding(true); }}>+ Record payment to developer</Button>}
      >
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <Mini label="Developer's share so far" value={rwfLabel(dev.owed)} />
          <Mini label="Already given" value={rwfLabel(dev.paid)} green />
          <Mini label="Still to give (all earned)" value={rwfLabel(dev.to_pay)} />
          <Mini label="Can give now (from money on MoMo)" value={rwfLabel(dev.payable_now)} strong={Number(dev.payable_now) > 0} />
        </div>
        <p className="m-0 text-xs text-[#5B6472]">
          The developer&apos;s share is inside the money that reaches your MoMo.           The developer&apos;s share is inside the money that reaches your MoMo. Record each time you hand it over so both sides can see it.quot;Can give now          The developer&apos;s share is inside the money that reaches your MoMo. Record each time you hand it over so both sides can see it.quot; counts only money already on your MoMo; the rest waits for Weflexfy. Record each time you hand it over so both sides can see it.
        </p>
        {dev.payments.length > 0 ? (
          <Table head={["Given on", "Amount", "Reference", "Note", "Recorded by", ""]} minWidth={640}>
            {dev.payments.map((p) => (
              <tr key={p.id}>
                <Td first>{day(p.paid_on)}</Td>
                <Td className="font-semibold tabular-nums">{rwfLabel(p.amount)}</Td>
                <Td className="font-mono text-xs">{p.reference || "—"}</Td>
                <Td>{p.note || "—"}</Td>
                <Td className="text-xs text-[#5B6472]">{p.recorded_by || "—"}</Td>
                <Td last className="text-right"><Button small kind="ghost" busy={busy === p.id} onClick={() => remove(p)}>Remove</Button></Td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty>No payments to the developer recorded yet.</Empty>
        )}
      </Card>

      {data.by_day.length > 0 && (
        <Card title="Received per day (last 30 days)">
          {data.by_day.map((d) => (
            <div key={d.date} className="grid items-center gap-3 text-sm" style={{ gridTemplateColumns: "90px minmax(0,1fr) 110px" }}>
              <span className="text-[#5B6472]">{day(d.date)}</span>
              <Bar pct={(Number(d.amount) / maxDay) * 100} color="#0B6B43" height={10} />
              <span className="text-right font-semibold tabular-nums">{rwfLabel(d.amount)}</span>
            </div>
          ))}
        </Card>
      )}

      <Card
        padded={false}
        title="Payouts"
        actions={
          <div role="group" aria-label="Show" className="inline-flex p-1 rounded-[10px] bg-[#F4F5F7] gap-1">
            {([["", "All"], ["received", "Received"], ["unverified", "Not seen on MoMo"], ["on_the_way", "On the way"], ["failed", "Failed"]] as const).map(([k, label]) => (
              <button key={k || "all"} type="button" onClick={() => setShow(k)} className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold ${show === k ? "bg-white text-[#08283B]" : "text-[#4B5563]"}`}>{label}</button>
            ))}
          </div>
        }
      >
        <Table head={["When", "For", "Paid with", "Customer paid", "To your MoMo", "Status"]} minWidth={780} empty={rows.length === 0 && <Empty>Nothing here.</Empty>}>
          {rows.map((p) => (
            <tr key={p.ref}>
              <Td first className="text-[#5B6472] whitespace-nowrap">{when(p.date)}</Td>
              <Td><b>{p.title}</b><br /><span className="text-xs text-[#5B6472]">{p.client} · <span className="font-mono">{p.ref}</span></span></Td>
              <Td><Badge>{methodLabel[p.method] ?? p.method}</Badge></Td>
              <Td className="text-right tabular-nums">{rwf(p.paid)}</Td>
              <Td className="text-right font-semibold tabular-nums">{rwf(p.to_wallet)}</Td>
              <Td last><Badge tone={STATE[p.state].tone}>{STATE[p.state].label}</Badge></Td>
            </tr>
          ))}
        </Table>
        <p className="m-0 px-[22px] pb-3 text-xs text-[#5B6472]">The {data.payouts.length} most recent payouts. The totals above count every payout.</p>
      </Card>

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Record a payment to the developer"
        footer={
          <>
            <Button onClick={() => setAdding(false)}>Cancel</Button>
            <Button kind="primary" busy={busy === "save"} disabled={!form.amount} onClick={save}>Save</Button>
          </>
        }
      >
        <p className="m-0 text-[13px] text-[#5B6472]">Still to give: <b>{rwfLabel(dev.to_pay)}</b></p>
        <Field label="Amount given (RWF)">
          <input type="number" inputMode="decimal" min={1} className={inputClass} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        </Field>
        <Field label="Given on">
          <input type="date" className={inputClass} value={form.paid_on} onChange={(e) => setForm({ ...form, paid_on: e.target.value })} />
        </Field>
        <Field label="Reference (optional)" hint="e.g. the MoMo transaction ID">
          <input className={inputClass} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
        </Field>
        <Field label="Note (optional)">
          <input className={inputClass} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        </Field>
        {formError && <ErrorNote>{formError}</ErrorNote>}
      </Modal>

      <Modal
        open={addingLump}
        onClose={() => setAddingLump(false)}
        title="Record money received from Weflexfy"
        footer={
          <>
            <Button onClick={() => setAddingLump(false)}>Cancel</Button>
            <Button kind="primary" busy={busy === "lump"} disabled={!lumpForm.amount} onClick={saveLump}>Save</Button>
          </>
        }
      >
        <p className="m-0 text-[13px] text-[#5B6472]">Missing so far: <b>{rwfLabel(unv.missing)}</b></p>
        <Field label="Amount that arrived on your MoMo (RWF)">
          <input type="number" inputMode="decimal" min={1} className={inputClass} value={lumpForm.amount} onChange={(e) => setLumpForm({ ...lumpForm, amount: e.target.value })} />
        </Field>
        <Field label="Received on">
          <input type="date" className={inputClass} value={lumpForm.received_on} onChange={(e) => setLumpForm({ ...lumpForm, received_on: e.target.value })} />
        </Field>
        <Field label="Reference (optional)" hint="e.g. the MoMo transaction ID">
          <input className={inputClass} value={lumpForm.reference} onChange={(e) => setLumpForm({ ...lumpForm, reference: e.target.value })} />
        </Field>
        <Field label="Note (optional)">
          <input className={inputClass} value={lumpForm.note} onChange={(e) => setLumpForm({ ...lumpForm, note: e.target.value })} />
        </Field>
        {formError && <ErrorNote>{formError}</ErrorNote>}
      </Modal>
    </Page>
  );
}

function Mini({ label, value, green, strong }: { label: string; value: string; green?: boolean; strong?: boolean }) {
  return (
    <div className={`px-3.5 py-3 rounded-xl ${strong ? "bg-[#08283B] text-white" : "bg-[#F7F8FA]"}`}>
      <div className={`text-xs ${strong ? "text-[#C9D4DC]" : "text-[#5B6472]"}`}>{label}</div>
      <div className={`font-bold text-[17px] mt-0.5 tabular-nums ${green ? "text-[#0B6B43]" : strong ? "text-[#6EE7B7]" : ""}`}>{value}</div>
    </div>
  );
}
