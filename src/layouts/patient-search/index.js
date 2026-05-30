import { useState, useEffect, useMemo, useCallback } from "react";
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
import DataTable from "examples/Tables/DataTable";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 450,
  bgcolor: "background.paper",
  border: "none",
  borderRadius: "0.75rem",
  boxShadow: 24,
  p: 4,
};

function DetailItem({ label, value }) {
  return (
    <MDBox display="flex" justifyContent="space-between" py={1} pr={1}>
      <MDTypography variant="caption" fontWeight="bold" color="text">
        {label}:
      </MDTypography>
      <MDTypography variant="caption" sx={{ textAlign: "right" }}>
        {value || "-"}
      </MDTypography>
    </MDBox>
  );
}
DetailItem.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

function PatientSearch() {
  const [view, setView] = useState("search");
  const [searchQuery, setSearchQuery] = useState({ firstName: "", lastName: "" });
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientReports, setPatientReports] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [addModal, setAddModal] = useState({
    open: false,
    newReport: { description: "", resultSummary: "" },
    file: null,
  });
  const [editModal, setEditModal] = useState({ open: false, report: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, reportId: null });
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", title: "", content: "" });
  const store = storeModule.store;

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const fetchPatients = useCallback(
    async (query) => {
      if (!query.firstName && !query.lastName) {
        setSearchResults([]);
        setLoadingSearch(false);
        return;
      }
      setLoadingSearch(true);
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${store.API_URL}/Radiologylab/searchPatientProfile`, {
          headers: { "x-jwt": token },
          params: { firstName: query.firstName, lastName: query.lastName },
        });
        setSearchResults(response.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setSnackbar({
            open: true,
            color: "error",
            title: "خطأ",
            content: "لا يوجد مريض مطابق للاسم",
          });
        }
        setSearchResults([]);
      } finally {
        setLoadingSearch(false);
      }
    },
    [store.API_URL]
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchPatients(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery, fetchPatients]);

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setView("details");
  };

  const handleGoBack = () => {
    setView("search");
    setSelectedPatient(null);
    setPatientReports([]);
    setSearchQuery({ firstName: "", lastName: "" });
  };

  const handleFetchReports = async () => {
    setLoadingReports(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${store.API_URL}/Radiologylab/reports/${selectedPatient._id}`,
        { headers: { "x-jwt": token } }
      );
      setPatientReports(response.data);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setSnackbar({
          open: true,
          color: "warning",
          title: "تنبيه",
          content: "لا توجد تقارير لهذا المريض.",
        });
      }
      setPatientReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleAddReport = async () => {
    if (!addModal.file) {
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "يرجى إرفاق ملف التقرير." });
      return;
    }
    setLoadingAction(true);
    const dataToSend = new FormData();
    dataToSend.append("reportFile", addModal.file);
    dataToSend.append("description", addModal.newReport.description);
    dataToSend.append("resultSummary", addModal.newReport.resultSummary);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${store.API_URL}/Radiologylab/addReport/${selectedPatient._id}`,
        dataToSend,
        {
          headers: { "x-jwt": token, "Content-Type": "multipart/form-data" },
        }
      );
      setSnackbar({
        open: true,
        color: "success",
        title: "نجاح",
        content: "تمت إضافة التقرير بنجاح.",
      });
      await handleFetchReports();
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل إضافة التقرير." });
    } finally {
      setLoadingAction(false);
      setAddModal({ open: false, newReport: { description: "", resultSummary: "" }, file: null });
    }
  };

  const handleUpdateReport = async () => {
    setLoadingAction(true);
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${store.API_URL}/Radiologylab/updateReport/${editModal.report._id}`,
        {
          description: editModal.report.description,
          resultSummary: editModal.report.resultSummary,
        },
        { headers: { "x-jwt": token } }
      );
      setPatientReports((prev) =>
        prev.map((r) => (r._id === editModal.report._id ? editModal.report : r))
      );
      setSnackbar({ open: true, color: "success", title: "نجاح", content: "تم تحديث التقرير." });
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل تحديث التقرير." });
    } finally {
      setLoadingAction(false);
      setEditModal({ open: false, report: null });
    }
  };

  const handleDeleteReport = async () => {
    setLoadingAction(true);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${store.API_URL}/Radiologylab/deleteReport/${deleteModal.reportId}`, {
        headers: { "x-jwt": token },
      });
      setPatientReports((prev) => prev.filter((r) => r._id !== deleteModal.reportId));
      setSnackbar({ open: true, color: "success", title: "نجاح", content: "تم حذف التقرير." });
    } catch (err) {
      void err;
      setSnackbar({ open: true, color: "error", title: "خطأ", content: "فشل حذف التقرير." });
    } finally {
      setLoadingAction(false);
      setDeleteModal({ open: false, reportId: null });
    }
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const { columns, rows } = useMemo(() => {
    const tableColumns = [
      { Header: "الاسم الكامل", accessor: "name", width: "40%", align: "left" },
      { Header: "رقم الهاتف", accessor: "phone", align: "center" },
      { Header: "الجنس", accessor: "gender", align: "center" },
      { Header: "تاريخ الميلاد", accessor: "birthday", align: "center" },
    ];
    const tableRows = searchResults.map((patient) => ({
      onClick: () => handlePatientSelect(patient),
      name: (
        <MDTypography variant="button" fontWeight="medium">
          {`${patient.First_Name} ${patient.Last_Name}`}
        </MDTypography>
      ),
      phone: (
        <MDTypography variant="caption" color="text">
          {patient.phone}
        </MDTypography>
      ),
      gender: (
        <MDTypography variant="caption" color="text">
          {patient.gender === "male" ? "ذكر" : "أنثى"}
        </MDTypography>
      ),
      birthday: (
        <MDTypography variant="caption" color="text">
          {formatDate(patient.dateBirthday)}
        </MDTypography>
      ),
    }));
    return { columns: tableColumns, rows: tableRows };
  }, [searchResults]);

  const renderSearchView = () => (
    <>
      <Grid item xs={12}>
        <Card>
          <MDBox p={2}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <MDInput
                  label="الاسم الأول"
                  fullWidth
                  value={searchQuery.firstName}
                  onChange={(e) => setSearchQuery({ ...searchQuery, firstName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <MDInput
                  label="الاسم الأخير"
                  fullWidth
                  value={searchQuery.lastName}
                  onChange={(e) => setSearchQuery({ ...searchQuery, lastName: e.target.value })}
                />
              </Grid>
            </Grid>
          </MDBox>
        </Card>
      </Grid>
      <Grid item xs={12}>
        <Card>
          <MDBox>
            {loadingSearch ? (
              <MDBox p={3} textAlign="center">
                <CircularProgress color="info" />
              </MDBox>
            ) : rows.length > 0 ? (
              <DataTable
                table={{ columns, rows }}
                isSorted={false}
                entriesPerPage={{ defaultValue: 5 }}
                showTotalEntries
                canSearch={false}
                rowProps={(row) => ({
                  onClick: row.original.onClick,
                  style: { cursor: "pointer" },
                })}
              />
            ) : (
              <MDBox p={3} textAlign="center">
                <MDTypography variant="h6" color="text" fontWeight="regular">
                  ابحث عن المريض باستخدام الاسم الأول أو الأخير
                </MDTypography>
              </MDBox>
            )}
          </MDBox>
        </Card>
      </Grid>
    </>
  );

  const renderDetailView = () => (
    <Grid item xs={12}>
      <Card>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={2}>
          <MDTypography variant="h5">
            {`ملف المريض: ${selectedPatient.First_Name} ${selectedPatient.Last_Name}`}
          </MDTypography>
          <IconButton onClick={handleGoBack} title="العودة للبحث">
            <Icon>arrow_back</Icon>
          </IconButton>
        </MDBox>
        <MDBox p={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <DetailItem label="رقم الهاتف" value={selectedPatient.phone} />
              <DetailItem
                label="الجنس"
                value={selectedPatient.gender === "male" ? "ذكر" : "أنثى"}
              />
              <DetailItem label="تاريخ الميلاد" value={formatDate(selectedPatient.dateBirthday)} />
              <DetailItem label="رقم التأمين" value={selectedPatient.insuranceNumber} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailItem
                label="الموقع"
                value={`${selectedPatient.location.region}, ${selectedPatient.location.subRegion}`}
              />
              <DetailItem label="فصيلة الدم" value={selectedPatient.bloodType} />
              <DetailItem
                label="الطول"
                value={selectedPatient.height ? `${selectedPatient.height} سم` : null}
              />
              <DetailItem
                label="الوزن"
                value={selectedPatient.weight ? `${selectedPatient.weight} كغ` : null}
              />
              <DetailItem label="الحالة الاجتماعية" value={selectedPatient.maritalStatus} />
            </Grid>
          </Grid>
          <MDBox mt={3} display="flex" justifyContent="center" gap={2} flexWrap="wrap">
            <MDButton variant="gradient" color="info" onClick={handleFetchReports}>
              عرض التقارير
            </MDButton>
            <MDButton
              variant="gradient"
              color="dark"
              onClick={() => setAddModal({ ...addModal, open: true })}
            >
              إضافة تقرير جديد
            </MDButton>
          </MDBox>
          {loadingReports ? (
            <MDBox p={3} textAlign="center">
              <CircularProgress color="info" />
            </MDBox>
          ) : (
            patientReports.length > 0 && (
              <MDBox mt={4}>
                <MDTypography variant="h6" mb={2}>
                  التقارير
                </MDTypography>
                {patientReports.map((report) => (
                  <Card key={report._id} sx={{ mb: 2, p: 2 }}>
                    <MDBox>
                      <DetailItem label="تاريخ التقرير" value={formatDate(report.date)} />
                      <DetailItem label="الوصف" value={report.description} />
                      <DetailItem label="ملخص النتيجة" value={report.resultSummary} />
                      <MDBox mt={2} display="flex" gap={1} flexWrap="wrap">
                        <MDButton
                          variant="outlined"
                          color="info"
                          size="small"
                          onClick={() =>
                            window.open(`${store.IMAGE_URL}/${report.file[0]}`, "_blank")
                          }
                        >
                          <Icon>visibility</Icon> عرض الملف
                        </MDButton>
                        <MDButton
                          variant="outlined"
                          color="secondary"
                          size="small"
                          onClick={() => setEditModal({ open: true, report })}
                        >
                          <Icon>edit</Icon> تعديل
                        </MDButton>
                        <MDButton
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => setDeleteModal({ open: true, reportId: report._id })}
                        >
                          <Icon>delete</Icon> حذف
                        </MDButton>
                      </MDBox>
                    </MDBox>
                  </Card>
                ))}
              </MDBox>
            )
          )}
        </MDBox>
      </Card>
    </Grid>
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          {view === "search" ? renderSearchView() : renderDetailView()}
        </Grid>
      </MDBox>
      <Footer />

      <Modal
        open={addModal.open}
        onClose={() =>
          setAddModal({
            open: false,
            newReport: { description: "", resultSummary: "" },
            file: null,
          })
        }
      >
        <Box sx={modalStyle}>
          <MDTypography variant="h5" mb={2}>
            إضافة تقرير جديد
          </MDTypography>
          <MDBox
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              handleAddReport();
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <MDInput
                  label="الوصف"
                  fullWidth
                  multiline
                  rows={4}
                  value={addModal.newReport.description}
                  onChange={(e) =>
                    setAddModal((prev) => ({
                      ...prev,
                      newReport: { ...prev.newReport, description: e.target.value },
                    }))
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <MDInput
                  label="ملخص النتيجة"
                  fullWidth
                  multiline
                  rows={4}
                  value={addModal.newReport.resultSummary}
                  onChange={(e) =>
                    setAddModal((prev) => ({
                      ...prev,
                      newReport: { ...prev.newReport, resultSummary: e.target.value },
                    }))
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <MDButton variant="outlined" color="info" component="label" fullWidth>
                  <Icon>attach_file</Icon> إرفاق ملف
                  <input
                    type="file"
                    hidden
                    accept="image/*,application/pdf"
                    onChange={(e) => setAddModal((prev) => ({ ...prev, file: e.target.files[0] }))}
                  />
                </MDButton>
                {addModal.file && (
                  <MDTypography variant="caption" mt={1}>
                    {addModal.file.name}
                  </MDTypography>
                )}
              </Grid>
            </Grid>
            <MDBox mt={3} display="flex" justifyContent="flex-end" gap={1}>
              <MDButton
                color="secondary"
                onClick={() =>
                  setAddModal({
                    open: false,
                    newReport: { description: "", resultSummary: "" },
                    file: null,
                  })
                }
              >
                إلغاء
              </MDButton>
              <MDButton variant="gradient" color="info" type="submit" disabled={loadingAction}>
                {loadingAction ? <CircularProgress size={20} color="inherit" /> : "إضافة التقرير"}
              </MDButton>
            </MDBox>
          </MDBox>
        </Box>
      </Modal>

      <Modal open={editModal.open} onClose={() => setEditModal({ open: false, report: null })}>
        <Box sx={modalStyle}>
          <MDTypography variant="h5" mb={2}>
            تعديل التقرير
          </MDTypography>
          <MDBox
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              handleUpdateReport();
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <MDInput
                  label="الوصف"
                  fullWidth
                  multiline
                  rows={4}
                  value={editModal.report?.description || ""}
                  onChange={(e) =>
                    setEditModal((prev) => ({
                      ...prev,
                      report: { ...prev.report, description: e.target.value },
                    }))
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <MDInput
                  label="ملخص النتيجة"
                  fullWidth
                  multiline
                  rows={4}
                  value={editModal.report?.resultSummary || ""}
                  onChange={(e) =>
                    setEditModal((prev) => ({
                      ...prev,
                      report: { ...prev.report, resultSummary: e.target.value },
                    }))
                  }
                />
              </Grid>
            </Grid>
            <MDBox mt={3} display="flex" justifyContent="flex-end" gap={1}>
              <MDButton
                color="secondary"
                onClick={() => setEditModal({ open: false, report: null })}
              >
                إلغاء
              </MDButton>
              <MDButton variant="gradient" color="info" type="submit" disabled={loadingAction}>
                {loadingAction ? <CircularProgress size={20} color="inherit" /> : "حفظ التغييرات"}
              </MDButton>
            </MDBox>
          </MDBox>
        </Box>
      </Modal>

      <Modal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, reportId: null })}
      >
        <Box sx={modalStyle}>
          <MDTypography variant="h5" mb={2}>
            تأكيد الحذف
          </MDTypography>
          <MDTypography variant="body2" color="text">
            هل أنت متأكد من رغبتك في حذف هذا التقرير؟ لا يمكن التراجع عن هذا الإجراء.
          </MDTypography>
          <MDBox mt={3} display="flex" justifyContent="flex-end" gap={1}>
            <MDButton
              color="secondary"
              onClick={() => setDeleteModal({ open: false, reportId: null })}
            >
              إلغاء
            </MDButton>
            <MDButton
              variant="gradient"
              color="error"
              onClick={handleDeleteReport}
              disabled={loadingAction}
            >
              {loadingAction ? <CircularProgress size={20} color="inherit" /> : "حذف"}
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

export default PatientSearch;
