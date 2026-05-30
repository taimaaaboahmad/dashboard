import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import storeModule from "store/index";

import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import CircularProgress from "@mui/material/CircularProgress";
import Icon from "@mui/material/Icon";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import MDAvatar from "components/MDAvatar";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function AddRadiologyLab() {
  const [formData, setFormData] = useState({
    name: "",
    latitudes: "",
    longitude: "",
    about_location: "",
    radiology_types: "",
    first_day: "Sunday",
    last_day: "Thursday",
    start_working: "08:00",
    end_working: "17:00",
    region: "",
    subRegion: "",
  });
  const [phoneNumber, setPhoneNumber] = useState("");
  const [photoBase64, setPhotoBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", title: "", content: "" });

  const store = storeModule.store;
  const navigate = useNavigate();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitudes: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
          }));
        },
        (error) => {
          console.error("خطأ في الحصول على الموقع الجغرافي:", error);
        }
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        setPhotoBase64(reader.result);
      };
      reader.onerror = (error) => {
        console.error("خطأ في قراءة الملف:", error);
        setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل في معالجة الصورة." });
      };
    }
  };

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!photoBase64) {
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "يرجى اختيار صورة للمختبر.",
      });
      return;
    }
    setLoading(true);

    const typesArray = formData.radiology_types
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item);

    const dataToSend = {
      name: formData.name,
      latitudes: parseFloat(formData.latitudes),
      longitude: parseFloat(formData.longitude),
      about_location: formData.about_location,
      first_day: formData.first_day,
      last_day: formData.last_day,
      start_working: formData.start_working,
      end_working: formData.end_working,
      phone_number: phoneNumber,
      region: formData.region,
      subRegion: formData.subRegion,
      radiology_types: typesArray,
      photo: photoBase64,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("لم يتم العثور على رمز المصادقة.");

      await axios.post(`${store.API_URL}/RadiologyLab/addRadiologyLab`, dataToSend, {
        headers: {
          "x-jwt": token,
          "Content-Type": "application/json",
        },
      });

      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تم حفظ بيانات المختبر بنجاح.",
      });
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      const errorMessage = `فشل في حفظ البيانات: ${err.response.data.message}.`;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container justifyContent="center">
          <Grid item xs={12} lg={10}>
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
                  إضافة بيانات المخبر الخاص بي
                </MDTypography>
              </MDBox>
              <MDBox pt={4} pb={3} px={3}>
                <MDBox component="form" role="form" onSubmit={handleSubmit}>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <MDBox
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        flexDirection="column"
                        gap={1}
                      >
                        <label htmlFor="photo-upload" style={{ cursor: "pointer" }}>
                          <MDAvatar src={imagePreview} alt="صورة المختبر" size="xxl" shadow="md">
                            {!imagePreview && <Icon fontSize="large">add_a_photo</Icon>}
                          </MDAvatar>
                        </label>
                        <input
                          id="photo-upload"
                          type="file"
                          hidden
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                        <MDTypography variant="button" color="text">
                          صورة المختبر
                        </MDTypography>
                      </MDBox>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="name"
                        label="اسم المختبر"
                        value={formData.name}
                        onChange={handleInputChange}
                        fullWidth
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDBox className="phone-input-container">
                        <PhoneInput
                          country={"sy"}
                          value={phoneNumber}
                          onChange={setPhoneNumber}
                          inputStyle={{ width: "100%", height: "44px" }}
                        />
                      </MDBox>
                    </Grid>
                    <Grid item xs={12}>
                      <MDInput
                        name="about_location"
                        label="وصف الموقع"
                        value={formData.about_location}
                        onChange={handleInputChange}
                        fullWidth
                        multiline
                        rows={3}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="latitudes"
                        label="خط العرض (Latitude)"
                        type="number"
                        inputProps={{ step: "any" }}
                        value={formData.latitudes}
                        onChange={handleInputChange}
                        fullWidth
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="longitude"
                        label="خط الطول (Longitude)"
                        type="number"
                        inputProps={{ step: "any" }}
                        value={formData.longitude}
                        onChange={handleInputChange}
                        fullWidth
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="region"
                        label="المنطقة (المحافظة)"
                        value={formData.region}
                        onChange={handleInputChange}
                        fullWidth
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="subRegion"
                        label="المنطقة الفرعية (الحي)"
                        value={formData.subRegion}
                        onChange={handleInputChange}
                        fullWidth
                        required
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <MDInput
                        name="radiology_types"
                        label="أنواع الأشعة (افصل بينها بفاصلة ,)"
                        value={formData.radiology_types}
                        onChange={handleInputChange}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel id="first-day-label">أول يوم عمل</InputLabel>
                        <Select
                          labelId="first-day-label"
                          name="first_day"
                          value={formData.first_day}
                          label="أول يوم عمل"
                          onChange={handleInputChange}
                          sx={{ height: 48 }}
                        >
                          {daysOfWeek.map((day) => (
                            <MenuItem key={day} value={day}>
                              {day}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel id="last-day-label">آخر يوم عمل</InputLabel>
                        <Select
                          labelId="last-day-label"
                          name="last_day"
                          value={formData.last_day}
                          label="آخر يوم عمل"
                          onChange={handleInputChange}
                          sx={{ height: 48 }}
                        >
                          {daysOfWeek.map((day) => (
                            <MenuItem key={day} value={day}>
                              {day}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="start_working"
                        label="وقت بدء العمل"
                        type="time"
                        value={formData.start_working}
                        onChange={handleInputChange}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <MDInput
                        name="end_working"
                        label="وقت انتهاء العمل"
                        type="time"
                        value={formData.end_working}
                        onChange={handleInputChange}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                  <MDBox mt={4} mb={1}>
                    <MDButton
                      variant="gradient"
                      color="info"
                      type="submit"
                      fullWidth
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} color="inherit" /> : "حفظ"}
                    </MDButton>
                  </MDBox>
                </MDBox>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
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
    </DashboardLayout>
  );
}

export default AddRadiologyLab;
