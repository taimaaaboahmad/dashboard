import { useState, useEffect } from "react";
import storeModule from "store/index";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Grid from "@mui/material/Grid";
import Autocomplete from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import MDSnackbar from "components/MDSnackbar";

import reportsLineChartData from "layouts/dashboard/data/reportsLineChartData";

import Projects from "layouts/dashboard/components/Projects";

function Dashboard() {
  const { sales } = reportsLineChartData;
  const store = storeModule.store;
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    monthlyUsers: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isRevenueLoading, setIsRevenueLoading] = useState(false);

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString());

  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "info",
    title: "",
    content: "",
  });

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const years = [
    currentYear.toString(),
    (currentYear - 1).toString(),
    (currentYear - 2).toString(),
  ];
  const months = [
    { label: "يناير", value: "1" },
    { label: "فبراير", value: "2" },
    { label: "مارس", value: "3" },
    { label: "أبريل", value: "4" },
    { label: "مايو", value: "5" },
    { label: "يونيو", value: "6" },
    { label: "يوليو", value: "7" },
    { label: "أغسطس", value: "8" },
    { label: "سبتمبر", value: "9" },
    { label: "أكتوبر", value: "10" },
    { label: "نوفمبر", value: "11" },
    { label: "ديسمبر", value: "12" },
  ];

  const handleMonthlySubscribersUpdate = (count) => {
    setStats((prev) => ({ ...prev, monthlyUsers: count }));
  };

  const fetchInitialData = async (token) => {
    try {
      const usersResponse = await axios.get(`${store.API_URL}/Admin/counts`, {
        headers: { "x-jwt": token },
      });
      setStats((prev) => ({
        ...prev,
        totalUsers: usersResponse.data.totalUsers || 0,
        totalDoctors: usersResponse.data.totalDoctors || 0,
        totalLabs: usersResponse.data.totalLabs || 0,
        totalRadiologyCenters: usersResponse.data.totalRadiologyCenters || 0,
      }));
    } catch (err) {
      console.error("فشل في جلب بيانات المستخدمين:", err);
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "فشل في جلب إحصائيات المستخدمين.",
      });
    }
  };

  const fetchRevenueData = async (token, year, month) => {
    setIsRevenueLoading(true);
    try {
      const revenueResponse = await axios.get(
        `${store.API_URL}/Admin/totalPrice/${year}/${month}`,
        {
          headers: { "x-jwt": token },
        }
      );
      setStats((prev) => ({ ...prev, revenue: revenueResponse.data.totalPrice || 0 }));
    } catch (err) {
      console.error("فشل في جلب الإيرادات:", err);
      setStats((prev) => ({ ...prev, revenue: 0 }));
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "فشل في جلب إيرادات الشهر المحدد.",
      });
    } finally {
      setIsRevenueLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem("token");
    if (token) {
      Promise.all([
        fetchInitialData(token),
        fetchRevenueData(token, selectedYear, selectedMonth),
      ]).finally(() => {
        setLoading(false);
      });
    } else {
      navigate("/sign-in");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchRevenueData(token, selectedYear, selectedMonth);
    }
  }, [selectedYear, selectedMonth]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3}>
          {/* بطاقة إجمالي الأطباء */}
          <Grid item xs={12} md={6} lg={4}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="success"
                icon="medication" // أيقونة مناسبة للأطباء
                title="إجمالي الأطباء"
                count={
                  loading ? <CircularProgress size={24} color="inherit" /> : stats.totalDoctors
                }
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "جميع الأطباء المسجلين",
                }}
              />
            </MDBox>
          </Grid>

          {/* بطاقة إجمالي مختبرات التحاليل */}
          <Grid item xs={12} md={6} lg={4}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="warning"
                icon="science" // أيقونة مناسبة لمختبرات التحاليل
                title="مختبرات التحاليل"
                count={loading ? <CircularProgress size={24} color="inherit" /> : stats.totalLabs}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "جميع مختبرات التحاليل",
                }}
              />
            </MDBox>
          </Grid>

          {/* بطاقة إجمالي مراكز الأشعة */}
          <Grid item xs={12} md={6} lg={4}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="secondary"
                icon="biotech" // أيقونة مناسبة لمراكز الأشعة
                title="مراكز الأشعة"
                count={
                  loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    stats.totalRadiologyCenters
                  )
                }
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "جميع مراكز الأشعة",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>
        <Grid container spacing={3} mt={1}>
          <Grid item xs={12} md={12} lg={6}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="dark"
                icon="paid"
                title="الإيرادات"
                count={isRevenueLoading ? "..." : `$${stats.revenue}`}
                percentage={{
                  color: "secondary",
                  label: (
                    <MDBox display="flex" alignItems="center" gap={2}>
                      <Autocomplete
                        disableClearable
                        options={years}
                        value={selectedYear}
                        onChange={(event, newValue) => {
                          setSelectedYear(newValue);
                        }}
                        size="small"
                        sx={{ width: 120 }}
                        renderInput={(params) => <MDInput {...params} label="السنة" />}
                      />
                      <Autocomplete
                        disableClearable
                        options={months}
                        getOptionLabel={(option) => option.label}
                        value={months.find((m) => m.value === selectedMonth)}
                        onChange={(event, newValue) => {
                          setSelectedMonth(newValue.value);
                        }}
                        size="small"
                        sx={{ width: 150 }}
                        renderInput={(params) => <MDInput {...params} label="الشهر" />}
                      />
                    </MDBox>
                  ),
                }}
              />
              {isRevenueLoading && (
                <MDBox mt={1}>
                  <CircularProgress size={24} color="inherit" />
                </MDBox>
              )}
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                icon="person_add"
                title="مستخدمو الشهر"
                count={
                  loading ? <CircularProgress size={24} color="inherit" /> : stats.monthlyUsers
                }
                percentage={{
                  color: "success",
                  amount: "",
                  label: "المستخدمون خلال هذا الشهر",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="primary"
                icon="group"
                title="إجمالي المستخدمين"
                count={loading ? <CircularProgress size={24} color="inherit" /> : stats.totalUsers}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "كافة المستخدمين في النظام",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>
        <MDBox mt={5}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={8}>
              <Projects onInitialDataFetched={handleMonthlySubscribersUpdate} />
            </Grid>
            <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="success"
                  title="المبيعات الشهرية"
                  description="الاشتراكات خلال العام السابق"
                  date="تم التحديث الآن"
                  chart={sales}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
      </MDBox>
      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title={snackbar.title}
        content={snackbar.content}
        dateTime="الآن"
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
