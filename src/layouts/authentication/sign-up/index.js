import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import storeModule from "store/index";

import Card from "@mui/material/Card";
import { Select, MenuItem, InputLabel, FormControl, CircularProgress } from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

import CoverLayout from "layouts/authentication/components/CoverLayout";
import bgImage from "assets/images/img.jpg";

function Cover() {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "info",
    title: "",
    content: "",
  });
  const store = storeModule.store;
  const navigate = useNavigate();

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const register = async () => {
    if (!role || !email || !password) {
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "يرجى ملء جميع الحقول المطلوبة.",
      });
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`${store.API_URL}/Auth/register`, {
        role,
        email,
        password,
      });

      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تم تسجيل الحساب بنجاح. سيتم توجيهك الآن.",
      });

      const data = response.data;
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.newUser.role);
      localStorage.setItem("userID", data.newUser._id);
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "حدث خطأ غير متوقع";
      setSnackbar({
        open: true,
        color: "error",
        title: "فشل التسجيل",
        content: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };
  return (
    <CoverLayout image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          coloredShadow="success"
          mx={2}
          mt={-3}
          p={3}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            إنشاء حساب جديد
          </MDTypography>
          <MDTypography display="block" variant="button" color="white" my={1}>
            أدخل بياناتك للتسجيل في النظام
          </MDTypography>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          <MDBox component="form" role="form">
            <MDBox mb={2}>
              <FormControl fullWidth variant="standard">
                <InputLabel id="role-select-label">الصلاحية</InputLabel>
                <Select
                  labelId="role-select-label"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  label="الصلاحية"
                >
                  <MenuItem value="" disabled>
                    <em>اختر صلاحية المستخدم</em>
                  </MenuItem>
                  <MenuItem value="RadioLogyLab">مركز تصوير و أشعة</MenuItem>
                  <MenuItem value="Analysis_laboratory">مختبر تحاليل طبية</MenuItem>
                </Select>
              </FormControl>
            </MDBox>
            <MDBox mb={2}>
              <MDInput
                type="email"
                label="البريد الإلكتروني"
                variant="standard"
                fullWidth
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </MDBox>
            <MDBox mb={2}>
              <MDInput
                type="password"
                label="كلمة المرور"
                variant="standard"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </MDBox>
            <MDBox mt={4} mb={1}>
              <MDButton
                variant="gradient"
                color="info"
                fullWidth
                onClick={register}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : "إنشاء الحساب"}
              </MDButton>
            </MDBox>
            <MDBox mt={3} mb={1} textAlign="center">
              <MDTypography variant="button" color="text">
                <MDTypography
                  component={Link}
                  to="/sign-in"
                  variant="button"
                  color="info"
                  fontWeight="medium"
                  textGradient
                >
                  تسجيل الدخول
                </MDTypography>
                هل لديك حساب بالفعل؟ 
              </MDTypography>
            </MDBox>
          </MDBox>
        </MDBox>
      </Card>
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
    </CoverLayout>
  );
}

export default Cover;
