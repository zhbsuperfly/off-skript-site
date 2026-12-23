"use client";

import Badge from "@/components/smoothui/badge";
import Dialog from "@/components/smoothui/dialog";
import type { DropdownMenuItemConfig } from "@/components/smoothui/dropdown-menu";
import DropdownMenu from "@/components/smoothui/dropdown-menu";
import Empty from "@/components/smoothui/empty";
import Field, { FieldLabel } from "@/components/smoothui/field";
import Input from "@/components/smoothui/input";
import Select from "@/components/smoothui/select";
import SmoothButton from "@/components/smoothui/smooth-button";
import {
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsRoot,
  TabsTab,
} from "@/components/smoothui/tabs";
import { toast } from "@/components/smoothui/toast";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  MoreHorizontal,
  Plus,
  Search,
  SearchX,
  Sparkles,
  XCircle,
} from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import {
  Card,
  Count,
  SampleBadge,
  ScreenBody,
  ScreenHeader,
} from "./dashboard-ui";
import {
  type Channel,
  CHANNEL_LABEL,
  DEALS,
  type Deal,
  dealValue,
  dueLabel,
  fmtDay,
  fmtUsd,
  IS_SAMPLE,
  isOpen,
  STAGE_LABEL,
  STAGES,
  type Stage,
  TIER_LABEL,
  TODAY,
  type Vertical,
  VERTICAL_LABEL,
} from "./pipeline-data";

type Tab = "open" | Stage;

const TABS: { label: string; value: Tab }[] = [
  { label: "All open", value: "open" },
  ...STAGES.filter((stage) => stage !== "won").map((stage) => ({
    label: STAGE_LABEL[stage],
    value: stage as Tab,
  })),
  { label: "Won", value: "won" },
  { label: "Lost", value: "lost" },
];

const VERTICAL_FILTERS = [
  { label: "All verticals", value: "all" },
  { label: "Drinks", value: "drinks" },
  { label: "Skincare", value: "skincare" },
];

const CHANNEL_OPTIONS = (Object.keys(CHANNEL_LABEL) as Channel[]).map(
  (channel) => ({ label: CHANNEL_LABEL[channel], value: channel }),
);

/** Stage pills: later stages read stronger. */
const STAGE_TONE: Record<Stage, string> = {
  call: "border-chart-1/40 text-foreground",
  contacted: "text-muted-foreground",
  lost: "text-muted-foreground line-through",
  proposal: "border-chart-1/60 bg-chart-1/10 text-foreground",
  prospect: "text-muted-foreground",
  replied: "text-foreground",
  won: "border-transparent bg-chart-1 text-white",
};

const StageBadge = ({ stage }: { stage: Stage }) => (
  <Badge
    className={cn("bg-card font-medium", STAGE_TONE[stage])}
    variant="outline"
  >
    {STAGE_LABEL[stage]}
  </Badge>
);

const nextStage = (stage: Stage): Stage | null => {
  if (stage === "lost" || stage === "won") {
    return null;
  }
  return STAGES[STAGES.indexOf(stage) + 1] ?? null;
};

export const PipelineScreen = () => {
  const [deals, setDeals] = useState<Deal[]>(DEALS);
  const [tab, setTab] = useState<Tab>("open");
  const [query, setQuery] = useState("");
  const [vertical, setVertical] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<Tab, number>();
    map.set("open", deals.filter(isOpen).length);
    for (const deal of deals) {
      map.set(deal.stage, (map.get(deal.stage) ?? 0) + 1);
    }
    return map;
  }, [deals]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return deals
      .filter((deal) => (tab === "open" ? isOpen(deal) : deal.stage === tab))
      .filter((deal) => vertical === "all" || deal.vertical === vertical)
      .filter(
        (deal) =>
          !needle ||
          [deal.brand, deal.contact, deal.role, deal.nextStep]
            .join(" ")
            .toLowerCase()
            .includes(needle),
      )
      .sort((a, b) => {
        // Soonest next step first; deals with none sink.
        if (!a.nextDate) return 1;
        if (!b.nextDate) return -1;
        return a.nextDate.localeCompare(b.nextDate);
      });
  }, [deals, query, tab, vertical]);

  const rowValue = rows
    .filter((deal) => deal.stage !== "lost")
    .reduce((sum, deal) => sum + dealValue(deal), 0);

  const update = (id: string, patch: Partial<Deal>) =>
    setDeals((current) =>
      current.map((deal) => (deal.id === id ? { ...deal, ...patch } : deal)),
    );

  const advance = (deal: Deal) => {
    const next = nextStage(deal.stage);
    if (!next) return;
    update(deal.id, { lastTouch: TODAY, stage: next });
    toast.success(`Moved to ${STAGE_LABEL[next]}`, {
      description: `${deal.brand}. Saved in this tab only.`,
    });
  };

  const markLost = (deal: Deal) => {
    if (!isOpen(deal)) return;
    update(deal.id, {
      lostAt: deal.stage as (typeof STAGES)[number],
      nextDate: "",
      nextStep: "",
      stage: "lost",
    });
    toast(`${deal.brand} marked lost`, {
      description: "Saved in this tab only.",
    });
  };

  const rowActions = (deal: Deal): DropdownMenuItemConfig[] => {
    const next = nextStage(deal.stage);
    return [
      {
        disabled: !next,
        icon: <ArrowRight aria-hidden="true" size={14} />,
        key: "advance",
        label: next ? `Move to ${STAGE_LABEL[next]}` : "No next stage",
        onSelect: () => advance(deal),
      },
      {
        disabled: deal.care || deal.stage === "lost",
        icon: <Sparkles aria-hidden="true" size={14} />,
        key: "care",
        label: "Add Care retainer",
        onSelect: () => {
          update(deal.id, { care: true });
          toast.success("Care added", { description: deal.brand });
        },
      },
      { key: "sep", label: "", separator: true },
      {
        disabled: !isOpen(deal),
        icon: <XCircle aria-hidden="true" size={14} />,
        key: "lost",
        label: "Mark lost",
        onSelect: () => markLost(deal),
        variant: "destructive",
      },
    ];
  };

  const addLead = (deal: Deal) => {
    setDeals((current) => [deal, ...current]);
    setIsAddOpen(false);
    setTab("prospect");
    toast.success("Lead added", {
      description: `${deal.brand} is in Prospect. Saved in this tab only.`,
    });
  };

  return (
    <ScreenBody>
      <ScreenHeader
        actions={
          <SmoothButton
            onClick={() => setIsAddOpen(true)}
            type="button"
            variant="candy"
          >
            <Plus aria-hidden="true" size={15} />
            Add lead
          </SmoothButton>
        }
        description="Every lead, where it stands and what happens next."
        title={
          <span className="flex flex-wrap items-center gap-3">
            Pipeline
            {IS_SAMPLE ? <SampleBadge /> : null}
          </span>
        }
      >
        <TabsRoot
          onValueChange={(value) => {
            if (typeof value === "string") setTab(value as Tab);
          }}
          value={tab}
        >
          <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
            <TabsList variant="underline">
              {TABS.map((item) => (
                <TabsTab key={item.value} value={item.value}>
                  {item.label}
                  <span className="ml-1.5 text-muted-foreground tabular-nums">
                    {counts.get(item.value) ?? 0}
                  </span>
                </TabsTab>
              ))}
              <TabsIndicator />
            </TabsList>
          </div>
          <TabsPanel className="p-0" value={tab} />
        </TabsRoot>
      </ScreenHeader>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 max-w-sm flex-1 basis-40">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            size={14}
          />
          <Input
            aria-label="Search leads"
            className="pl-8"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search brand, contact or next step"
            type="search"
            value={query}
          />
        </div>
        <div className="ml-auto w-40 shrink-0">
          <Select
            aria-label="Filter by vertical"
            onValueChange={setVertical}
            options={VERTICAL_FILTERS}
            value={vertical}
          />
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-2 px-5 py-4">
          <h2 className="font-semibold text-lg">
            {TABS.find((item) => item.value === tab)?.label}
          </h2>
          <Count>
            {rows.length} {rows.length === 1 ? "lead" : "leads"}
          </Count>
          {tab !== "lost" ? (
            <span className="ml-auto text-muted-foreground text-sm tabular-nums">
              {fmtUsd(rowValue)} in sprints
            </span>
          ) : null}
        </div>

        {rows.length === 0 ? (
          <Empty
            action={
              <SmoothButton
                onClick={() => {
                  setQuery("");
                  setVertical("all");
                }}
                type="button"
                variant="outline"
              >
                Clear filters
              </SmoothButton>
            }
            className="py-16"
            description="Try another name, or widen the vertical filter."
            icon={<SearchX aria-hidden="true" />}
            title="No leads here"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-sm">
              <caption className="sr-only">
                Leads, soonest next step first
              </caption>
              <thead className="bg-muted/50 text-left text-muted-foreground text-xs">
                <tr className="border-border border-y">
                  <th className="py-2.5 pl-5 font-medium" scope="col">
                    Brand
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Stage
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Sprint
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Channel
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Last touch
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Next step
                  </th>
                  <th className="w-12 py-2.5 pr-4" scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((deal) => {
                  const due = dueLabel(deal.nextDate);
                  return (
                    <tr
                      className="state-transition hover:bg-muted/50"
                      key={deal.id}
                    >
                      <td className="py-4 pl-5">
                        <p className="truncate font-medium">{deal.brand}</p>
                        <p className="truncate text-muted-foreground">
                          {deal.contact}, {deal.role} ·{" "}
                          {VERTICAL_LABEL[deal.vertical]}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <StageBadge stage={deal.stage} />
                        {deal.stage === "lost" && deal.lostAt ? (
                          <p className="mt-1 text-muted-foreground text-xs">
                            at {STAGE_LABEL[deal.lostAt]}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-4">
                        <p className="tabular-nums">{TIER_LABEL[deal.tier]}</p>
                        {deal.care ? (
                          <p className="text-muted-foreground">+ Care</p>
                        ) : null}
                      </td>
                      <td className="px-3 py-4 text-muted-foreground">
                        {CHANNEL_LABEL[deal.channel]}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-muted-foreground">
                        {fmtDay(deal.lastTouch)}
                      </td>
                      <td className="px-3 py-4">
                        {deal.nextStep ? (
                          <>
                            <p className="truncate">{deal.nextStep}</p>
                            <p
                              className={cn(
                                "text-muted-foreground",
                                due === "Overdue" &&
                                  "font-medium text-destructive-ink",
                                due === "Today" && "font-medium text-foreground",
                              )}
                            >
                              {due}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-4 pr-5 text-right">
                        <DropdownMenu align="end" items={rowActions(deal)}>
                          <SmoothButton
                            aria-label={`Actions for ${deal.brand}`}
                            className="text-muted-foreground"
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <MoreHorizontal aria-hidden="true" size={16} />
                          </SmoothButton>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AddLeadDialog
        onAdd={addLead}
        onOpenChange={setIsAddOpen}
        open={isAddOpen}
      />
    </ScreenBody>
  );
};

/* -------------------------------------------------------------------------- */

const AddLeadDialog = ({
  onAdd,
  onOpenChange,
  open,
}: {
  onAdd: (deal: Deal) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) => {
  const [vertical, setVertical] = useState<Vertical>("drinks");
  const [channel, setChannel] = useState<Channel>("email");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onAdd({
      brand: String(data.get("brand") ?? "").trim(),
      care: false,
      channel,
      contact: String(data.get("contact") ?? "").trim(),
      id: `new-${Date.now()}`,
      lastTouch: "",
      nextDate: TODAY,
      nextStep: "First touch",
      owner: "Zach",
      role: String(data.get("role") ?? "").trim() || "Founder",
      stage: "prospect",
      tier: "standard",
      vertical,
    });
    event.currentTarget.reset();
  };

  return (
    <Dialog
      description="It lands in Prospect with a first touch due today. Not saved anywhere yet: this is the local template."
      footer={
        <>
          <SmoothButton
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            Cancel
          </SmoothButton>
          <SmoothButton form="add-lead" type="submit" variant="candy">
            Add lead
          </SmoothButton>
        </>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="Add lead"
    >
      <form className="grid gap-4" id="add-lead" onSubmit={submit}>
        <Field name="brand">
          <FieldLabel>Brand</FieldLabel>
          <Input autoComplete="organization" name="brand" required />
        </Field>
        <Field name="contact">
          <FieldLabel>Contact</FieldLabel>
          <Input autoComplete="name" name="contact" required />
        </Field>
        <Field name="role">
          <FieldLabel>Role</FieldLabel>
          <Input name="role" placeholder="Founder" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-1.5">
            <span className="font-medium text-sm" id="add-lead-vertical">
              Vertical
            </span>
            <Select
              aria-labelledby="add-lead-vertical"
              onValueChange={(value) => setVertical(value as Vertical)}
              options={VERTICAL_FILTERS.slice(1)}
              value={vertical}
            />
          </div>
          <div className="grid gap-1.5">
            <span className="font-medium text-sm" id="add-lead-channel">
              Channel
            </span>
            <Select
              aria-labelledby="add-lead-channel"
              onValueChange={(value) => setChannel(value as Channel)}
              options={CHANNEL_OPTIONS}
              value={channel}
            />
          </div>
        </div>
      </form>
    </Dialog>
  );
};

export default PipelineScreen;
