import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import storeModule from "store/index";

import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";
import MDSnackbar from "components/MDSnackbar";

import Header from "layouts/list-users/components/Header";

function UsersList() {
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "error",
    title: "خطأ",
    content: "",
  });

  const store = storeModule.store;

  const tabs = [
    { label: "الأطباء", icon: "medication", value: "Doctor" },
    { label: "مختبرات التحاليل", icon: "science", value: "Analysis_laboratory" },
    { label: "مراكز الأشعة", icon: "biotech", value: "RadioLogyLab" },
    { label: "المستخدمون", icon: "person", value: "User" },
  ];

  const handleSetTabValue = (event, newValue) => {
    setTabValue(newValue);
  };

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setUsers([]);
      const selectedRole = tabs[tabValue].value;

      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${store.API_URL}/Admin/searchUsers`, {
          headers: { "x-jwt": token },
          params: { role: selectedRole },
        });
        setUsers(response.data);
      } catch (error) {
        console.error("فشل في جلب المستخدمين:", error);
        setSnackbar({ open: true, content: "فشل في جلب قائمة المستخدمين." });
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [tabValue]);

  const { columns, rows } = useMemo(() => {
    const tableColumns = [
      { Header: "البريد الإلكتروني", accessor: "email", width: "70%", align: "left" },
      { Header: "الصلاحية", accessor: "role", align: "center" },
    ];
    const tableRows = users.map((user) => ({
      email: (
        <MDTypography variant="button" fontWeight="medium">
          {user.email}
        </MDTypography>
      ),
      role: (
        <MDTypography variant="caption" color="text">
          {user.role}
        </MDTypography>
      ),
    }));
    return { columns: tableColumns, rows: tableRows };
  }, [users]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox mb={2} />
      <Header tabs={tabs} tabValue={tabValue} onTabChange={handleSetTabValue}>
        <MDBox mt={5} mb={3}>
          <Grid container spacing={1}>
            <Grid item xs={12}>
              <Card>
                <MDBox p={2}>
                  <MDTypography variant="h6" fontWeight="medium">
                    قائمة {tabs[tabValue].label}
                  </MDTypography>
                </MDBox>
                {loading ? (
                  <MDBox p={3} display="flex" justifyContent="center">
                    <CircularProgress color="info" />
                  </MDBox>
                ) : (
                  <DataTable
                    table={{ columns, rows }}
                    isSorted={false}
                    entriesPerPage={{ defaultValue: 10 }}
                    showTotalEntries
                  />
                )}
              </Card>
            </Grid>
          </Grid>
        </MDBox>
      </Header>
      <Footer />
      <MDSnackbar
        color={snackbar.color}
        icon="warning"
        title={snackbar.title}
        content={snackbar.content}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </DashboardLayout>
  );
}

export default UsersList;
