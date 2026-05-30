/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/
import { useState, useEffect, useRef } from "react";
import storeModule from "store/index";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DataTable from "examples/Tables/DataTable";
import MDSnackbar from "components/MDSnackbar";

function Projects({ onInitialDataFetched }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "error",
    title: "خطأ",
    content: "",
  });

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const initialFetchDone = useRef(false);

  const store = storeModule.store;
  const navigate = useNavigate();

  const years = [
    currentYear.toString(),
    (currentYear - 1).toString(),
    (currentYear - 2).toString(),
  ];
  const months = [
    { label: "يناير", value: 1 },
    { label: "فبراير", value: 2 },
    { label: "مارس", value: 3 },
    { label: "أبريل", value: 4 },
    { label: "مايو", value: 5 },
    { label: "يونيو", value: 6 },
    { label: "يوليو", value: 7 },
    { label: "أغسطس", value: 8 },
    { label: "سبتمبر", value: 9 },
    { label: "أكتوبر", value: 10 },
    { label: "نوفمبر", value: 11 },
    { label: "ديسمبر", value: 12 },
  ];

  const columns = [
    { Header: "البريد الإلكتروني", accessor: "email", width: "55%", align: "left" },
    { Header: "العدد", accessor: "count", width: "10%", align: "center" },
    { Header: "الصلاحيات", accessor: "role", align: "center" },
  ];

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/sign-in");
        return;
      }

      if (selectedYear && selectedMonth) {
        try {
          const response = await axios.get(
            `${store.API_URL}/Admin/subscribers/${selectedYear}/${selectedMonth}`,
            {
              headers: { "x-jwt": token },
            }
          );

          if (!initialFetchDone.current) {
            onInitialDataFetched(response.data.length);
            initialFetchDone.current = true;
          }

          const formattedRows = response.data.map((item) => ({
            email: (
              <MDTypography variant="caption" color="text" fontWeight="medium">
                {item.email}
              </MDTypography>
            ),
            count: (
              <MDTypography variant="caption" color="text" fontWeight="medium">
                {item.count}
              </MDTypography>
            ),
            role: (
              <MDTypography variant="caption" color="text" fontWeight="large">
                {item.role}
              </MDTypography>
            ),
          }));
          setRows(formattedRows);
        } catch (err) {
          void err;
          setSnackbar({
            open: true,
            color: "error",
            title: "خطأ",
            content: "فشل في جلب بيانات المشتركين للشهر المحدد.",
          });
          setRows([]);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [selectedYear, selectedMonth]);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            المشتركون
          </MDTypography>
        </MDBox>
        <MDBox display="flex" alignItems="center" gap={2}>
          <FormControl sx={{ minWidth: 120 }} size="small">
            <InputLabel id="year-select-label">السنة</InputLabel>
            <Select
              labelId="year-select-label"
              id="year-select"
              value={selectedYear}
              label="السنة"
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {years.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 120 }} size="small">
            <InputLabel id="month-select-label">الشهر</InputLabel>
            <Select
              labelId="month-select-label"
              id="month-select"
              value={selectedMonth}
              label="الشهر"
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {months.map((month) => (
                <MenuItem key={month.value} value={month.value}>
                  {month.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </MDBox>
      </MDBox>
      <MDBox>
        {loading ? (
          <MDBox p={3} display="flex" justifyContent="center">
            <CircularProgress color="info" />
          </MDBox>
        ) : (
          <DataTable
            table={{ columns, rows }}
            showTotalEntries={false}
            isSorted={false}
            noEndBorder
            entriesPerPage={false}
          />
        )}
      </MDBox>
      <MDSnackbar
        color={snackbar.color}
        icon="warning"
        title={snackbar.title}
        content={snackbar.content}
        dateTime="الآن"
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </Card>
  );
}

Projects.propTypes = {
  onInitialDataFetched: PropTypes.func.isRequired,
};

export default Projects;
