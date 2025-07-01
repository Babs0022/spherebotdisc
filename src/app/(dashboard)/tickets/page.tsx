
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle } from "lucide-react";

export default function TicketsPage() {
  return (
    <>
      <PageHeader
        title="Support Tickets"
        description="Manage user-submitted support tickets."
      >
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Ticket
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>All Tickets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p>Support ticket data will be displayed here once connected to your bot.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
