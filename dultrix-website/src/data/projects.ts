export type Project = {
  name: string;
  kind: string;
  text: string;
  features: string[];
  mock: "store" | "school" | "chat";
};

export const projects: Project[] = [
  {
    name: "E-commerce platform",
    kind: "Web platform",
    text: "An online store with product catalogue, search, cart and card payments, plus an admin panel where staff manage orders and stock.",
    features: ["Catalogue & search", "Online payments", "Order management"],
    mock: "store",
  },
  {
    name: "School management system",
    kind: "Enterprise software",
    text: "Attendance, grades, timetables and fee tracking in one place, with separate views for administrators, teachers and parents.",
    features: ["Role-based access", "Timetables", "Parent portal"],
    mock: "school",
  },
  {
    name: "AI chat application",
    kind: "Automation & AI",
    text: "A chat assistant that answers questions from a company's own documents, so staff and customers get answers without waiting for a reply.",
    features: ["Document search", "Chat interface", "Admin analytics"],
    mock: "chat",
  },
];
