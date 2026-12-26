import Badge from "@/components/smoothui/badge";
import type { PipelineSource } from "@/lib/pipeline/types";

const LABEL: Record<PipelineSource, string> = {
  sheet: "Live sheet",
  fixture: "Fixture data",
  disconnected: "Not connected",
  error: "Sheet error",
};

export const SourceBadge = ({ source }: { source: PipelineSource }) => (
  <Badge
    className="bg-card font-medium text-muted-foreground"
    size="sm"
    variant="outline"
  >
    {LABEL[source]}
  </Badge>
);
