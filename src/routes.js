import Dashboard from "layouts/dashboard";
import Tables from "layouts/tables";
import Billing from "layouts/billing";
import Notifications from "layouts/notifications";
import Profile from "layouts/profile";
import PatientSearch from "layouts/patient-search";
import ManageJurisdictions from "layouts/jurisdictions";
import ListUsers from "layouts/list-users";
import SignIn from "layouts/authentication/sign-in";
import ResetPassword from "layouts/authentication/reset-password";
import SignUp from "layouts/authentication/sign-up";
import RequestPromotion from "layouts/request-promotion";

import Icon from "@mui/material/Icon";

const allRoutes = [
  {
    type: "collapse",
    name: "لوحة التحكم",
    key: "dashboard",
    icon: <Icon fontSize="small">dashboard</Icon>,
    route: "/dashboard",
    component: <Dashboard />,
    roles: ["Admin"],
  },
  {
    type: "collapse",
    name: "قوائم المستخدمين",
    key: "list-users",
    icon: <Icon fontSize="small">groups</Icon>,
    route: "/list-users",
    component: <ListUsers />,
    roles: ["Admin"],
  },
  {
    type: "collapse",
    name: "طلبات التسجيل",
    key: "show-requests",
    icon: <Icon fontSize="small">playlist_add_check</Icon>,
    route: "/show-requests",
    component: <Tables />,
    roles: ["Admin"],
  },
  {
    type: "collapse",
    name: "الاختصاصات والعمليات",
    key: "jurisdictions",
    icon: <Icon fontSize="small">biotech</Icon>,
    route: "/jurisdictions",
    component: <ManageJurisdictions />,
    roles: ["Admin"],
  },
  {
    type: "collapse",
    name: "إعدادات الدفع",
    key: "billing",
    icon: <Icon fontSize="small">receipt_long</Icon>,
    route: "/billing",
    component: <Billing />,
    roles: ["Admin"],
  },

  {
    type: "collapse",
    name: "بحث عن مريض",
    key: "patient-search",
    icon: <Icon fontSize="small">person_search</Icon>,
    route: "/patient-search",
    component: <PatientSearch />,
    roles: ["RadioLogyLab", "Analysis_laboratory"], // يمكن الوصول إليه من كلا النوعين
  },
  {
    type: "collapse",
    name: "الحساب الشخصي",
    key: "profile",
    icon: <Icon fontSize="small">account_circle</Icon>,
    route: "/profile",
    component: <Profile />,
    roles: ["RadioLogyLab", "Analysis_laboratory"],
  },
  {
    type: "collapse",
    name: "طلب ترقية",
    key: "request-promotion",
    icon: <Icon fontSize="small">payment</Icon>,
    route: "/request-promotion",
    component: <RequestPromotion />,
    roles: ["RadioLogyLab", "Analysis_laboratory"], // الأدوار التي يمكنها طلب ترقية
  },

  {
    type: "collapse",
    name: "إشعاراتي",
    key: "notifications",
    icon: <Icon fontSize="small">notifications</Icon>,
    route: "/notifications",
    component: <Notifications />,
    roles: ["Admin", "Doctor", "RadioLogyLab", "Analysis_laboratory", "User"],
  },

  {
    key: "sign-in",
    route: "/authentication/sign-in",
    component: <SignIn />,
    roles: [],
  },
  {
    key: "sign-up",
    route: "/authentication/sign-up",
    component: <SignUp />,
    roles: [],
  },
  {
    key: "reset-password",
    route: "/authentication/reset-password",
    component: <ResetPassword />,
    roles: [],
  },
];

export default allRoutes;
