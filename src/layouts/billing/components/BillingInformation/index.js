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
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import CircularProgress from "@mui/material/CircularProgress";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "none",
  borderRadius: "0.75rem",
  boxShadow: 24,
  p: 4,
};

function BillingInformation() {
  const [prices, setPrices] = useState({
    Analysis_laboratory_Subscription: "",
    Doctor_Subscription: "",
    RadiologyLab_Subscription: "",
  });
  const [loading, setLoading] = useState(true);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", content: "" });
  const store = storeModule.store;

  useEffect(() => {
    const fetchCurrentPrices = async () => {
      try {
        const token = localStorage.getItem("token");
        const clientId = localStorage.getItem("client_id");
        const clientSecret = localStorage.getItem("client_secret");

        if (!token || !clientId || !clientSecret) {
          throw new Error("لم يتم العثور على البيانات المطلوبة في التخزين.");
        }

        const response = await axios.put(
          `${store.API_URL}/Admin/updateInfo`,
          { client_id: clientId, client_secret: clientSecret },
          { headers: { "x-jwt": token } }
        );

        setPrices({
          Analysis_laboratory_Subscription: response.data.Analysis_laboratory_Subscription || "",
          Doctor_Subscription: response.data.Doctor_Subscription || "",
          RadiologyLab_Subscription: response.data.RadiologyLab_Subscription || "",
        });
      } catch (error) {
        console.error("فشل في جلب الأسعار الحالية:", error);
        setSnackbar({ open: true, color: "error", content: "فشل في تحميل الأسعار الحالية." });
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentPrices();
  }, []);

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    if (/^\d*\.?\d*$/.test(value)) {
      setPrices({
        ...prices,
        [name]: value,
      });
    }
  };

  const handleOpenConfirmModal = () => setOpenConfirmModal(true);
  const handleCloseConfirmModal = () => setOpenConfirmModal(false);
  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const confirmUpdate = async () => {
    handleCloseConfirmModal();

    try {
      const token = localStorage.getItem("token");
      const clientId = localStorage.getItem("client_id");
      const clientSecret = localStorage.getItem("client_secret");

      if (!token || !clientId || !clientSecret) {
        throw new Error("لم يتم العثور على البيانات المطلوبة في التخزين.");
      }

      const dataToSend = {
        client_id: clientId,
        client_secret: clientSecret,
        Analysis_laboratory_Subscription: Number(prices.Analysis_laboratory_Subscription),
        Doctor_Subscription: Number(prices.Doctor_Subscription),
        RadiologyLab_Subscription: Number(prices.RadiologyLab_Subscription),
      };

      await axios.post(`${store.API_URL}/Admin/addinformation`, dataToSend, {
        headers: { "x-jwt": token },
      });

      setSnackbar({ open: true, color: "success", content: "تم تحديث الأسعار بنجاح!" });
    } catch (error) {
      void error;
      setSnackbar({ open: true, color: "error", content: "فشل في تحديث الأسعار." });
    }
  };

  return (
    <>
      <Card id="update-prices">
        <MDBox pt={2} px={2} display="flex" justifyContent="space-between" alignItems="center">
          <MDTypography variant="h6" fontWeight="medium">
            تحديث أسعار الاشتراكات
          </MDTypography>
          <MDButton variant="gradient" color="dark" onClick={handleOpenConfirmModal}>
            تحديث الأسعار
          </MDButton>
        </MDBox>
        <MDBox p={2}>
          {loading ? (
            <MDBox display="flex" justifyContent="center" my={5}>
              <CircularProgress color="info" />
            </MDBox>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <MDInput
                  type="text"
                  label="سعر اشتراك مختبر التحاليل"
                  name="Analysis_laboratory_Subscription"
                  value={prices.Analysis_laboratory_Subscription}
                  onChange={handlePriceChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <MDInput
                  type="text"
                  label="سعر اشتراك الطبيب"
                  name="Doctor_Subscription"
                  value={prices.Doctor_Subscription}
                  onChange={handlePriceChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <MDInput
                  type="text"
                  label="سعر اشتراك مختبر الأشعة"
                  name="RadiologyLab_Subscription"
                  value={prices.RadiologyLab_Subscription}
                  onChange={handlePriceChange}
                  fullWidth
                />
              </Grid>
            </Grid>
          )}
        </MDBox>
      </Card>

      <Modal open={openConfirmModal} onClose={handleCloseConfirmModal}>
        <Box sx={modalStyle}>
          <MDTypography variant="h5" fontWeight="medium">
            تأكيد التحديث
          </MDTypography>
          <MDTypography variant="body2" color="text" mt={2} mb={3}>
            هل أنت متأكد من رغبتك في تحديث أسعار الاشتراكات؟ لا يمكن التراجع عن هذا الإجراء.
          </MDTypography>
          <MDBox display="flex" justifyContent="flex-end" gap={2}>
            <MDButton variant="gradient" color="secondary" onClick={handleCloseConfirmModal}>
              إلغاء
            </MDButton>
            <MDButton variant="gradient" color="info" onClick={confirmUpdate}>
              تأكيد
            </MDButton>
          </MDBox>
        </Box>
      </Modal>

      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title={snackbar.color === "success" ? "نجاح" : "خطأ"}
        content={snackbar.content}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </>
  );
}

export default BillingInformation;
