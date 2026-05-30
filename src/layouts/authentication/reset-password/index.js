import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import storeModule from "store/index";

import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

import CoverLayout from "layouts/authentication/components/CoverLayout";
import bgImage from "assets/images/img.jpg";

function ResetPassword() {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", title: "", content: "" });
  const store = storeModule.store;
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    } else {
      // إذا تم الوصول للصفحة مباشرة، أعد التوجيه لصفحة تسجيل الدخول
      navigate("/sign-in");
    }
  }, [location, navigate]);

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const handleResetPassword = async () => {
    if (!code || !password) {
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "يرجى ملء جميع الحقول." });
      return;
    }
    setLoading(true);

    try {
      await axios.put(`${store.API_URL}/Auth/registerwithcode`, {
        email,
        code: Number(code),
        password,
      });

      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.",
      });

      setTimeout(() => {
        navigate("/sign-in");
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "فشل استرداد الحساب. تأكد من صحة الكود.";
      setSnackbar({ open: true, color: "error", title: "خطأ", content: errorMessage });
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
            إعادة تعيين كلمة المرور
          </MDTypography>
          <MDTypography display="block" variant="button" color="white" my={1}>
            تم إرسال كود مكون من 6 أرقام إلى بريدك الإلكتروني
          </MDTypography>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          <MDBox component="form" role="form">
            <MDBox mb={2}>
              <MDInput type="email" label="البريد الإلكتروني" fullWidth value={email} disabled />
            </MDBox>
            <MDBox mb={2}>
              <MDInput
                type="text"
                label="كود الاسترداد"
                fullWidth
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </MDBox>
            <MDBox mb={2}>
              <MDInput
                type="password"
                label="كلمة المرور الجديدة"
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
                onClick={handleResetPassword}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : "تأكيد واسترداد"}
              </MDButton>
            </MDBox>
          </MDBox>
        </MDBox>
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
    </CoverLayout>
  );
}

export default ResetPassword;
