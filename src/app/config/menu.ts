// config/menu.ts
import React from "react";
import {
  GridIcon,
  ListIcon,
  TableIcon,
  ChatIcon,
  GroupIcon,
  BoxIcon,
  InfoIcon,
  DocsIcon,
} from "../../icons";
import { RoleCode } from "./roleHome";

export type MenuItem = {
  key: string;
  name: string;
  icon?: React.ReactNode;
  path?: string;
  permissions?: string[];
  section: "main" | "support" | "others";
  new?: boolean | undefined;
  subItems?: SubMenuItem[];
  roles?: RoleCode[];
};
export type SubMenuItem = {
  key: string;
  name: string;
  path: string;
  new?: boolean | undefined;
  permissions?: string[];
  roles?: RoleCode[];
};

export const MENU_CONFIG: MenuItem[] = [
  {
    key: "dashboardAdmin",
    icon: React.createElement(GridIcon),
    name: "Хяналтын самбар",
    section: "main",
    path: "/dashboardAdmin",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN"],
  },
  {
    key: "dashboardHelpdesk",
    icon: React.createElement(GridIcon),
    name: "Хяналтын самбар",
    section: "main",
    path: "/dashboardHelpdesk",
    //permissions: ["dashboard.read"],
    roles: ["HELPDESK"],
  },
  {
    key: "dashboardXakAdmin",
    icon: React.createElement(GridIcon),
    name: "Хяналтын самбар",
    section: "main",
    path: "/dashboardXakAdmin",
    //permissions: ["dashboard.read"],
    roles: ["SUPERUSER"],
  },
  {
    key: "dashboardUser",
    icon: React.createElement(GridIcon),
    name: "Хяналтын самбар",
    section: "main",
    path: "/dashboardUser",
    //permissions: ["dashboard.read"],
    roles: ["USER"],
  },
  {
    key: "xakorg",
    icon: React.createElement(ListIcon),
    name: "Байгууллагын бүртгэл",
    section: "main",
    path: "/xakorg",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK"],
  },
  {
    key: "xakorgcontract",
    icon: React.createElement(DocsIcon),
    name: "Байгууллагын гэрээ бүртгэл",
    section: "main",
    path: "/xakorg_contract",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK"],
  },
  {
    key: "user",
    icon: React.createElement(GroupIcon),
    name: "Хэрэглэгч бүртгэл",
    section: "main",
    path: "/user",
    //permissions: ["dashboard.read"],
    roles: ["SUPERUSER"],
  },
  {
    key: "userAdmin",
    icon: React.createElement(GroupIcon),
    name: "Хэрэглэгч бүртгэл",
    section: "main",
    path: "/userAdmin",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK"],
  },
  {
    key: "invoices_new",
    icon: React.createElement(TableIcon),
    name: "Төлбөр",
    section: "main",
    path: "/invoices_new",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK"],
  },
  {
    key: "payment",
    icon: React.createElement(TableIcon),
    name: "Төлбөр",
    section: "main",
    roles: ["SUPERUSER"],
    subItems: [
      { key: "wallet", name: "Данс", path: "/wallet" },
      { key: "invoice_xak", name: "Нэхэмжлэх", path: "/invoices_new" },
    ],
  },
  {
    key: "audit",
    icon: React.createElement(BoxIcon),
    name: "Аудит",
    section: "main",
    path: "/audit",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK"],
  },
  {
    key: "auditUser",
    icon: React.createElement(BoxIcon),
    name: "Аудит",
    section: "main",
    path: "/audit",
    //permissions: ["dashboard.read"],
    roles: ["SUPERUSER", "USER"],
    subItems: [
      { key: "audit_add", name: "Аудит үүсгэх", path: "/auditadd" },
      { key: "audit_xak", name: "Аудит жагсаалт", path: "/audit" },
    ],
  },
  {
    key: "notifications",
    icon: React.createElement(InfoIcon),
    name: "Мэдэгдэл",
    section: "main",
    path: "/notifications-admin",
    roles: ["ADMIN", "HELPDESK"],
  },

  {
    key: "helpdesk",
    icon: React.createElement(ChatIcon),
    name: "Тусламж",
    section: "main",
    path: "/helpdesk",
    //permissions: ["dashboard.read"],
    roles: ["ADMIN", "HELPDESK", "SUPERUSER", "USER"],
  },
];
