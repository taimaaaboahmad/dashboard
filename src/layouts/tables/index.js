import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress"; // <<< تعديل: استيراد مؤشر التحميل
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";

import authorsTableData from "layouts/tables/data/authorsTableData";

function Tables() {
  const { columns, rows, modal, loading, requests } = authorsTableData();

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  الطلبات المدفوعة
                </MDTypography>
              </MDBox>
              <MDBox pt={3}>
                {loading ? (
                  <MDBox p={3} display="flex" justifyContent="center">
                    <CircularProgress color="info" />
                  </MDBox>
                ) : requests.length > 0 ? (
                  <DataTable
                    table={{ columns, rows }}
                    isSorted={false}
                    entriesPerPage={false}
                    showTotalEntries={false}
                    noEndBorder
                    rowProps={(row) => ({
                      onClick: row.original.onClick,
                      style: { cursor: row.original.onClick ? "pointer" : "default" },
                    })}
                  />
                ) : (
                  <MDBox p={3} textAlign="center">
                    <MDTypography variant="body2">لا توجد طلبات لعرضها حاليًا.</MDTypography>
                  </MDBox>
                )}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {modal}

      <Footer />
    </DashboardLayout>
  );
}

export default Tables;
