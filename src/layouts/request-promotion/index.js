import { useState } from "react";
import axios from "axios";
import storeModule from "store/index";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import Chip from "@mui/material/Chip";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function FileChip({ file, onDelete }) {
  return (
    <Chip
      label={file.name}
      onDelete={onDelete}
      variant="outlined"
      color="info"
      sx={{ mr: 1, mb: 1 }}
    />
  );
}
FileChip.propTypes = {
  file: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
};

function RequestPromotion() {
  const [promotion, setPromotion] = useState("");
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    color: "error",
    title: "خطأ",
    content: "",
  });

  const store = storeModule.store;

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const handleFileChange = (e) => {
    if (e.target.files) {
      setProofs((prevProofs) => [...prevProofs, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (fileToRemove) => {
    setProofs((prevProofs) => prevProofs.filter((file) => file !== fileToRemove));
  };

  const filesToBase64 = (files) => {
    return Promise.all(
      files.map((file) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });
      })
    );
  };

  const handleSubmit = async () => {
    if (!promotion || proofs.length === 0) {
      setSnackbar({
        open: true,
        content: "يرجى اختيار نوع الترقية وإرفاق إثبات دفع واحد على الأقل.",
      });
      return;
    }
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setSnackbar({
          open: true,
          color: "error",
          title: "خطأ",
          content: "الرجاء تسجيل الدخول أولاً",
        });
        return;
      }

      const base64Proofs = await filesToBase64(proofs);
      const currentUrl = window.location.href;
      const response = await axios.post(
        `${store.API_URL}/improve/requestPromotiondash`,
        {
          promotion: promotion,
          proofs: base64Proofs,
          myurl: currentUrl,
        },
        {
          headers: {
            "x-jwt": token,
            "Content-Type": "application/json",
          },
        }
      );
      if (response.data && response.data.approval_url) {
        // إعادة توجيه المستخدم إلى صفحة PayPal
        window.location.href = response.data.approval_url;
      } else {
        throw new Error("لم يتم استلام رابط الدفع من الخادم.");
      }
    } catch (err) {
      console.error("فشل في إرسال الطلب:", err);
      const errorMessage = err.response?.data?.message || "فشل في إنشاء طلب الدفع.";
      setSnackbar({ open: true, color: "error", title: "خطأ", content: errorMessage });
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container justifyContent="center">
          <Grid item xs={12} md={8} lg={6}>
            <Card>
              <MDBox
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
                mx={2}
                mt={-3}
                p={3}
                mb={1}
                textAlign="center"
              >
                <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
                  طلب ترقية اشتراك
                </MDTypography>
              </MDBox>
              <MDBox p={3} component="form" role="form">
                <FormControl component="fieldset" sx={{ mb: 3, width: "100%" }}>
                  <FormLabel component="legend">اختر نوع الترقية</FormLabel>
                  <RadioGroup
                    row
                    aria-label="promotion"
                    name="promotion-radio-group"
                    value={promotion}
                    onChange={(e) => setPromotion(e.target.value)}
                  >
                    <FormControlLabel
                      value="Analysis_laboratory"
                      control={<Radio />}
                      label="مختبر تحاليل"
                    />
                    <FormControlLabel value="RadioLogyLab" control={<Radio />} label="مركز أشعة" />
                  </RadioGroup>
                </FormControl>

                <MDBox mb={2}>
                  <FormLabel component="legend">إرفاق إثباتات الدفع</FormLabel>
                  <MDButton
                    variant="outlined"
                    color="info"
                    component="label"
                    fullWidth
                    sx={{ mt: 1 }}
                  >
                    <Icon>attach_file</Icon> اختر الملفات
                    <input type="file" hidden multiple onChange={handleFileChange} />
                  </MDButton>
                </MDBox>

                {proofs.length > 0 && (
                  <MDBox mb={2} p={1} sx={{ border: "1px solid #ddd", borderRadius: "8px" }}>
                    {proofs.map((file, index) => (
                      <FileChip key={index} file={file} onDelete={() => removeFile(file)} />
                    ))}
                  </MDBox>
                )}

                <MDBox mt={4} mb={1}>
                  <MDButton
                    variant="gradient"
                    color="info"
                    fullWidth
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      "إرسال الطلب والمتابعة للدفع"
                    )}
                  </MDButton>
                </MDBox>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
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

export default RequestPromotion;
