import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import storeModule from "store/index";

import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

import BasicLayout from "layouts/authentication/components/BasicLayout";
import bgImage from "assets/images/img.jpg";

function BasicSignIn() {
  const [view, setView] = useState("login"); // 'login' or 'forgot'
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

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${store.API_URL}/Auth/login`, {
        email,
        password,
      });
      const data = response.data;
      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تم تسجيل الدخول بنجاح.",
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("userID", data.user._id);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "فشل تسجيل الدخول. تأكد من بياناتك.";
      setSnackbar({ open: true, color: "error", title: "خطأ", content: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async () => {
    if (!email) {
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "يرجى إدخال البريد الإلكتروني.",
      });
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${store.API_URL}/Auth/sendcode`, { email });
      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تم إرسال كود الاسترداد إلى بريدك.",
      });
      setTimeout(() => {
        navigate("/reset-password", { state: { email } });
      }, 1500);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "فشل إرسال الكود. تأكد من البريد الإلكتروني.";
      setSnackbar({ open: true, color: "error", title: "خطأ", content: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const renderLoginView = () => (
    <>
      <MDBox pt={4} pb={3} px={3}>
        <MDBox component="form" role="form">
          <MDBox mb={2}>
            <MDInput
              type="email"
              label="البريد الإلكتروني"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </MDBox>
          <MDBox mb={2}>
            <MDInput
              type="password"
              label="كلمة المرور"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </MDBox>
          <MDBox display="flex" alignItems="center" ml={-1}>
            <MDTypography
              variant="button"
              fontWeight="regular"
              color="text"
              onClick={() => setView("forgot")}
              sx={{ cursor: "pointer", userSelect: "none", ml: -1, p: 1 }}
            >
               هل نسيت كلمة المرور؟
            </MDTypography>
          </MDBox>
          <MDBox mt={4} mb={1}>
            <MDButton
              variant="gradient"
              onClick={handleLogin}
              color="info"
              fullWidth
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "تسجيل الدخول"}
            </MDButton>
          </MDBox>
          <MDBox mt={3} mb={1} textAlign="center">
            <MDTypography variant="button" color="text">
              <MDTypography
                component={Link}
                to="/sign-up"
                variant="button"
                color="info"
                fontWeight="medium"
                textGradient
              >
                إنشاء حساب جديد
              </MDTypography>
              ليس لديك حساب؟ 
            </MDTypography>
          </MDBox>
        </MDBox>
      </MDBox>
    </>
  );

  const renderForgotView = () => (
    <>
      <MDBox pt={4} pb={3} px={3}>
        <MDBox component="form" role="form">
          <MDBox mb={3}>
            <MDInput
              type="email"
              label="البريد الإلكتروني"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </MDBox>
          <MDBox mt={4} mb={1}>
            <MDButton
              variant="gradient"
              onClick={handleSendCode}
              color="info"
              fullWidth
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "إرسال كود الاسترداد"}
            </MDButton>
          </MDBox>
          <MDBox mt={3} mb={1} textAlign="center">
            <MDTypography
              variant="button"
              color="text"
              onClick={() => setView("login")}
              sx={{ cursor: "pointer" }}
            >
              العودة إلى تسجيل الدخول
            </MDTypography>
          </MDBox>
        </MDBox>
      </MDBox>
    </>
  );

  return (
    <BasicLayout image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          coloredShadow="info"
          mx={2}
          mt={-3}
          p={2}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            {view === "login" ? "تسجيل الدخول" : "استرداد الحساب"}
          </MDTypography>
        </MDBox>
        {view === "login" ? renderLoginView() : renderForgotView()}
      </Card>
      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title={snackbar.title}
        content={snackbar.content}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </BasicLayout>
  );
}

export default BasicSignIn;
