import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import storeModule from "store/index";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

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

function InfoCard({ title, onClick, large = false }) {
  return (
    <Grid item xs={12} sm={6} md={large ? 6 : 4} lg={large ? 4 : 3}>
      <Card
        onClick={onClick}
        sx={{ height: "100%", cursor: "pointer", "&:hover": { boxShadow: 6 } }}
      >
        <MDBox p={3} textAlign="center">
          <MDTypography variant={large ? "h5" : "h6"} textTransform="capitalize">
            {title}
          </MDTypography>
        </MDBox>
      </Card>
    </Grid>
  );
}
InfoCard.propTypes = {
  title: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  large: PropTypes.bool,
};

function AddCard({ onClick, large = false }) {
  return (
    <Grid item xs={12} sm={6} md={large ? 6 : 4} lg={large ? 4 : 3}>
      <Card
        onClick={onClick}
        sx={{
          height: "100%",
          cursor: "pointer",
          border: (theme) => `2px dashed ${theme.palette.divider}`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          "&:hover": { borderColor: "info.main", bgcolor: "action.hover" },
        }}
      >
        <MDBox textAlign="center">
          <Icon fontSize="large" color="info">
            add
          </Icon>
        </MDBox>
      </Card>
    </Grid>
  );
}
AddCard.propTypes = {
  onClick: PropTypes.func.isRequired,
  large: PropTypes.bool,
};

function ManageJurisdictions() {
  const [view, setView] = useState("main");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [mainJurisdictions, setMainJurisdictions] = useState([]);
  const [subJurisdictions, setSubJurisdictions] = useState([]);
  const [operations, setOperations] = useState([]);

  const [selectedMain, setSelectedMain] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [newItemName, setNewItemName] = useState("");
  const [newMainData, setNewMainData] = useState({ general: "", sub: "" });
  const [modal, setModal] = useState({ type: null, open: false });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", title: "", content: "" });

  const store = storeModule.store;

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const fetchMain = useCallback(async () => {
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
      const response = await axios.get(`${store.API_URL}/Admin/main-jurisdictions`, {
        headers: { "x-jwt": token },
      });
      setMainJurisdictions(response.data);
    } catch (err) {
      void err;
      setSnackbar({
        open: true,
        color: "error",
        title: "خطأ",
        content: "فشل الوصول إلى الاختصاصات الرئيسية",
      });
    } finally {
      setLoading(false);
    }
  }, [store.API_URL]);

  const fetchSub = useCallback(
    async (mainName) => {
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
        const response = await axios.get(`${store.API_URL}/Admin/sub-jurisdictions/${mainName}`, {
          headers: { "x-jwt": token },
        });
        setSubJurisdictions(response.data);
      } catch (err) {
        void err;
        setSnackbar({
          open: true,
          color: "error",
          title: "خطأ",
          content: "فشل الوصول إلى الاختصاصات الفرعية",
        });
      } finally {
        setLoading(false);
      }
    },
    [store.API_URL]
  );

  const fetchOps = async (subId) => {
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
      const response = await axios.get(`${store.API_URL}/Admin/getallProcedure/${subId}`, {
        headers: { "x-jwt": token },
      });
      setOperations(response.data);
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل الوصول إلى العمليات" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      const search = async () => {
        if (!searchQuery) {
          if (view === "main") fetchMain();
          if (view === "sub") fetchSub(selectedMain);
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
          const body =
            view === "main"
              ? { main: searchQuery, sub: "" }
              : { main: selectedMain, sub: searchQuery };

          const response = await axios.get(`${store.API_URL}/Admin/jurisdiction`, {
            headers: { "x-jwt": token },
            params: body,
          });

          if (view === "main") {
            const uniqueMains = [...new Set(response.data.map((item) => item.mainJurisdiction))];
            setMainJurisdictions(uniqueMains);
          } else {
            const subs = response.data.map((item) => ({
              _id: item._id,
              name: item.subJurisdictions[0],
            }));
            setSubJurisdictions(subs);
          }
        } catch (err) {
          if (err.response?.status === 404) {
            if (view === "main") setMainJurisdictions([]);
            else setSubJurisdictions([]);
          } else {
            setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل البحث" });
          }
        } finally {
          setLoading(false);
        }
      };
      search();
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery, view, selectedMain, fetchMain, fetchSub, store.API_URL]);

  const handleBack = () => {
    setSearchQuery("");
    if (view === "operations") {
      setView("sub");
      setOperations([]);
    } else if (view === "sub") {
      setView("main");
      setSubJurisdictions([]);
    }
  };

  const handleMainClick = (name) => {
    setSearchQuery("");
    setSelectedMain(name);
    setView("sub");
    fetchSub(name);
  };

  const handleSubClick = (subItem) => {
    setSelectedSub(subItem);
    setView("operations");
    fetchOps(subItem._id);
  };

  const handleNewMainDataChange = (e) => {
    const { name, value } = e.target;
    setNewMainData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async () => {
    if (modal.type === "main" && (!newMainData.general || !newMainData.sub)) {
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "يرجى ملء كلا الحقلين." });
      return;
    }
    setActionLoading(true);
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
      let body;
      if (modal.type === "main") {
        body = { general: newMainData.general, subs: [newMainData.sub] };
      } else if (modal.type === "sub") {
        body = { general: selectedMain, subs: [newItemName] };
      } else if (modal.type === "operation") {
        body = { procedures: [newItemName] };
      }

      const url =
        modal.type === "operation"
          ? `${store.API_URL}/Admin/allowed-procedure/${selectedSub._id}`
          : `${store.API_URL}/Admin/addJurisdiction`;

      await axios.post(url, body, { headers: { "x-jwt": token } });
      setSnackbar({ open: true, color: "success", title: "نجاح", content: "تمت الإضافة بنجاح" });

      if (modal.type === "main") fetchMain();
      else if (modal.type === "sub") fetchSub(selectedMain);
      else if (modal.type === "operation") fetchOps(selectedSub._id);
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشلت عملية الإضافة" });
    } finally {
      setActionLoading(false);
      setModal({ type: null, open: false });
      setNewItemName("");
      setNewMainData({ general: "", sub: "" });
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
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
      await axios.delete(`${store.API_URL}/Admin/allowed-procedures/${deleteModal.id}`, {
        headers: { "x-jwt": token },
      });
      setOperations((prev) => prev.filter((op) => op._id !== deleteModal.id));
      setSnackbar({ open: true, color: "success", title: "نجاح", content: "تم الحذف بنجاح" });
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشلت عملية الحذف" });
    } finally {
      setActionLoading(false);
      setDeleteModal({ open: false, id: null });
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <MDBox p={3} textAlign="center">
          <CircularProgress color="info" />
        </MDBox>
      );
    }
    if (view === "main") {
      return (
        <Grid container spacing={3} p={2}>
          {mainJurisdictions.map((name) => (
            <InfoCard key={name} title={name} onClick={() => handleMainClick(name)} large />
          ))}
          <AddCard onClick={() => setModal({ type: "main", open: true })} large />
        </Grid>
      );
    }
    if (view === "sub") {
      return (
        <Grid container spacing={3} p={2}>
          {subJurisdictions.map((sub) => (
            <InfoCard
              key={sub._id}
              title={sub.subJurisdictions[0]}
              onClick={() => handleSubClick(sub)}
            />
          ))}
          <AddCard onClick={() => setModal({ type: "sub", open: true })} />
        </Grid>
      );
    }
    if (view === "operations") {
      return (
        <MDBox p={2}>
          {operations.length > 0 ? (
            operations.map((op) => (
              <Card key={op._id} sx={{ mb: 2 }}>
                <MDBox p={2} display="flex" justifyContent="space-between" alignItems="center">
                  <MDTypography variant="body2">{op.procedures}</MDTypography>
                  <IconButton
                    color="error"
                    onClick={() => setDeleteModal({ open: true, id: op._id })}
                  >
                    <Icon>delete</Icon>
                  </IconButton>
                </MDBox>
              </Card>
            ))
          ) : (
            <MDBox p={3} textAlign="center">
              <MDTypography>لا توجد عمليات متاحة</MDTypography>
            </MDBox>
          )}
        </MDBox>
      );
    }
    return null;
  };

  const getTitle = () => {
    if (view === "main") return "الاختصاصات الرئيسية";
    if (view === "sub") return `الاختصاصات الفرعية لـ ${selectedMain}`;
    if (view === "operations") return `العمليات المتاحة في ${selectedSub.subJurisdictions[0]}`;
    return "";
  };

  const getAddButton = () => {
    if (view === "operations") {
      return (
        <MDButton
          variant="gradient"
          color="dark"
          onClick={() => setModal({ type: "operation", open: true })}
        >
          <Icon>add</Icon> إضافة عملية
        </MDButton>
      );
    }
    return null;
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Card>
          <MDBox
            p={2}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <MDBox display="flex" alignItems="center">
              {view !== "main" && (
                <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                  <Icon>arrow_back</Icon>
                </IconButton>
              )}
              <MDTypography variant="h6">{getTitle()}</MDTypography>
            </MDBox>

            {(view === "main" || view === "sub") && (
              <MDBox sx={{ minWidth: "250px" }}>
                <MDInput
                  label={view === "main" ? "ابحث عن اختصاص رئيسي..." : "ابحث عن اختصاص فرعي..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  fullWidth
                />
              </MDBox>
            )}

            {getAddButton()}
          </MDBox>
          {renderContent()}
        </Card>
      </MDBox>
      <Footer />

      <Modal open={modal.open} onClose={() => setModal({ type: null, open: false })}>
        <Box sx={modalStyle}>
          <MDTypography variant="h5" mb={2}>
            إضافة عنصر جديد
          </MDTypography>
          {modal.type === "main" ? (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <MDInput
                  autoFocus
                  name="general"
                  label="اسم الاختصاص الرئيسي"
                  fullWidth
                  value={newMainData.general}
                  onChange={handleNewMainDataChange}
                />
              </Grid>
              <Grid item xs={12}>
                <MDInput
                  name="sub"
                  label="اسم أول اختصاص فرعي"
                  fullWidth
                  value={newMainData.sub}
                  onChange={handleNewMainDataChange}
                />
              </Grid>
            </Grid>
          ) : (
            <MDInput
              autoFocus
              label="الاسم"
              fullWidth
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
            />
          )}
          <MDBox mt={3} display="flex" justifyContent="flex-end" gap={1}>
            <MDButton color="secondary" onClick={() => setModal({ type: null, open: false })}>
              إلغاء
            </MDButton>
            <MDButton variant="gradient" color="info" onClick={handleAdd} disabled={actionLoading}>
              {actionLoading ? <CircularProgress size={20} color="inherit" /> : "إضافة"}
            </MDButton>
          </MDBox>
        </Box>
      </Modal>

      <Modal open={deleteModal.open} onClose={() => setDeleteModal({ open: false, id: null })}>
        <Box sx={modalStyle}>
          <MDTypography variant="h5" mb={2}>
            تأكيد الحذف
          </MDTypography>
          <MDTypography variant="body2" color="text">
            هل أنت متأكد من رغبتك في حذف هذا العنصر؟
          </MDTypography>
          <MDBox mt={3} display="flex" justifyContent="flex-end" gap={1}>
            <MDButton color="secondary" onClick={() => setDeleteModal({ open: false, id: null })}>
              إلغاء
            </MDButton>
            <MDButton
              variant="gradient"
              color="error"
              onClick={handleDelete}
              disabled={actionLoading}
            >
              {actionLoading ? <CircularProgress size={20} color="inherit" /> : "حذف"}
            </MDButton>
          </MDBox>
        </Box>
      </Modal>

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

export default ManageJurisdictions;
