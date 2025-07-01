
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlusCircle, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const tickets = [
  {
    id: "TICK-001",
    user: "pixel_pioneer",
    subject: "Cannot connect to voice chat",
    status: "Open",
    date: "2024-07-21",
  },
  {
    id: "TICK-002",
    user: "cosmic_dreamer",
    subject: "Question about server rules",
    status: "In Progress",
    date: "2024-07-21",
  },
  {
    id: "TICK-003",
    user: "bug_basher",
    subject: "Bot command not working",
    status: "Closed",
    date: "2024-07-20",
  },
  {
    id: "TICK-004",
    user: "font_fanatic",
    subject: "Feature request: Dark mode",
    status: "Open",
    date: "2024-07-19",
  },
  {
    id: "TICK-005",
    user: "nova_rider",
    subject: "Help with role assignment",
    status: "Closed",
    date: "2024-07-18",
  },
];

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case "open":
      return <Badge className="bg-green-500 hover:bg-green-600">Open</Badge>;
    case "in progress":
      return <Badge className="bg-blue-500 hover:bg-blue-600">In Progress</Badge>;
    case "closed":
      return <Badge variant="secondary">Closed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">{ticket.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://placehold.co/100x100.png?text=${ticket.user[0]}`}
                          alt={ticket.user}
                        />
                        <AvatarFallback>{ticket.user[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span>@{ticket.user}</span>
                    </div>
                  </TableCell>
                  <TableCell>{ticket.subject}</TableCell>
                  <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                  <TableCell>{ticket.date}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Close Ticket</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
