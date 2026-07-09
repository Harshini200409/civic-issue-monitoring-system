import { createBrowserRouter } from "react-router";
import Root from "./pages/Root";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CitizenDashboard from "./pages/CitizenDashboard";
import ReportIssue from "./pages/ReportIssue";
import TrackIssues from "./pages/TrackIssues";
import IssueDetails from "./pages/IssueDetails";
import Community from "./pages/Community";
import AdminDashboard from "./pages/AdminDashboard";
import ManageIssues from "./pages/ManageIssues";
import Analytics from "./pages/Analytics";
import Departments from "./pages/Departments";
import DepartmentDashboard from "./pages/DepartmentDashboard";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Landing },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "citizen", Component: CitizenDashboard },
      { path: "report", Component: ReportIssue },
      { path: "track", Component: TrackIssues },
      { path: "issue/:id", Component: IssueDetails },
      { path: "community", Component: Community },
      { path: "admin", Component: AdminDashboard },
      { path: "admin/manage", Component: ManageIssues },
      { path: "admin/analytics", Component: Analytics },
      { path: "admin/departments", Component: Departments },
      { path: "department", Component: DepartmentDashboard },
      { path: "*", Component: NotFound },
    ],
  },
]);