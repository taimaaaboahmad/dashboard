/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useState, useEffect } from "react";
import axios from "axios";
import storeModule from "store/index";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDInput from "components/MDInput";
import MDSnackbar from "components/MDSnackbar";

function PaymentMethod() {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const store = storeModule.store;
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "info",
    icon: "notifications",
    title: "",
    content: "",
  });

  useEffect(() => {
    const storedClientId = localStorage.getItem("client_id") || "";
    const storedClientSecret = localStorage.getItem("client_secret") || "";
    setClientId(storedClientId);
    setClientSecret(storedClientSecret);
  }, []);

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const handleUpdate = async () => {
    localStorage.setItem("client_id", clientId);
    localStorage.setItem("client_secret", clientSecret);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("لم يتم العثور على رمز المصادقة.");
      }

      await axios.put(
        `${store.API_URL}/Admin/updateInfo`,
        {
          client_id: clientId,
          client_secret: clientSecret,
        },
        {
          headers: { "x-jwt": token },
        }
      );
      setSnackbar({
        open: true,
        color: "success",
        icon: "check",
        title: "نجاح",
        content: "تم تحديث بيانات PayPal بنجاح!",
      });

      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error("فشل في تحديث البيانات:", error);
      setSnackbar({
        open: true,
        color: "error",
        icon: "warning",
        title: "خطأ",
        content: error.message || "فشل في تحديث البيانات. يرجى المحاولة مرة أخرى.",
      });
    }
  };
  return (
    <Card id="paypal-settings">
      <MDBox pt={2} px={2} display="flex" justifyContent="space-between" alignItems="center">
        <MDTypography variant="h6" fontWeight="medium">
          إعدادات PayPal
        </MDTypography>
        <MDButton variant="gradient" color="dark" onClick={handleUpdate}>
          <Icon sx={{ fontWeight: "bold" }}>update</Icon>
           تحديث البيانات
        </MDButton>
      </MDBox>
      <MDBox p={2}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <MDInput
              type="text"
              label="معرف العميل (Client ID)"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <MDInput
              type="password"
              label="المفتاح السري للعميل (Client Secret)"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              fullWidth
            />
          </Grid>
        </Grid>
      </MDBox>
      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.icon}
        title={snackbar.title}
        content={snackbar.content}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </Card>
  );
}

export default PaymentMethod;
