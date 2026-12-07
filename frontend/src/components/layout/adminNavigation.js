import { FolderTree, Home, LayoutDashboard, MessageSquareQuote, Plus, Users } from "lucide-react";

export const ADMIN_NAV = [
  { label: "Visão geral", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Imóveis", to: "/admin/imoveis", icon: Home, end: true },
  { label: "Cadastrar imóvel", to: "/admin/imoveis/novo", icon: Plus },
  { label: "Contatos", to: "/admin/contatos", icon: Users },
  { label: "Categorias", to: "/admin/categorias", icon: FolderTree },
  { label: "Depoimentos", to: "/admin/depoimentos", icon: MessageSquareQuote },
];
